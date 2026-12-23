// ============================================================================
// CEOSVG PORTAL INFRASTRUCTURE, MAINTENANCE, ALT-CLASSROOMS & TAMIL BLOCKS (v11.15)
// ============================================================================


// --- [Extracted Script Block #82] ---
// === CEOSVG v11.15: Govt High/HSS Schools Alternate Arrangement Classrooms Form & Admin 11-Col Direct D1 Engine ===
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
    // v11.30: Always render the full Alternate Classrooms form permanently inline inside #schAltClassroomCardV1098 (2. பள்ளி சுய விவரம்) — no popup modal!
    const host = document.getElementById(explicitHostId || "schAltClassroomCardV1098") || document.getElementById("schAltClassroomCardV1098");
    if (!host) return;
    const s = schObj || (typeof activeSchoolSession !== "undefined" ? activeSchoolSession : null);
    if (!s || !s.uNo || String(s.mgmt1 || "").trim().toUpperCase() !== "1G") {
      host.innerHTML = "";
      return;
    }
    const uNo = String(s.uNo).trim();
    const saved = getSavedAltFormForUNo(uNo);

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
        // v11.15 Two-Way Sync: reflect School edits back into Infrastructure Needs (availableClassrooms & classrooms)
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
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" onclick="window.openAdminAltClsPendingBulkEmailModalV1130()" style="font-weight:900;background:linear-gradient(135deg,#dc2626,#b91c1c);border:none;color:#fff;box-shadow:0 2px 8px rgba(220,38,38,0.28);">📧 நிலுவைப் பள்ளிகளுக்கு Bulk Email (${allRows.length - subCnt})</button>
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

  // [v11.47] Managed by event-driven initCeosvgD1HydrationCoordinatorV1147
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
            const rawW = String(row[foundMap.waterIdx] == null ? "" : row[foundMap.waterIdx]).trim();
            const lowW = rawW.toLowerCase();
            rec.fields.drinkingWater = parseWaterValue1111(rawW);
            rec.fields.waterBorewell = 0;
            rec.fields.waterRo = 0;
            rec.fields.waterOthers = 0;
            if (rec.fields.drinkingWater.includes("தேவை")) {
              tots.water++;
              const numW = cleanNum1107(rawW) || 1;
              if (lowW.includes("bore")) rec.fields.waterBorewell = numW;
              else if (lowW.includes("r.o") || lowW.includes("r. o") || /\bro\b/i.test(lowW) || lowW.startsWith("ro")) rec.fields.waterRo = numW;
              else rec.fields.waterOthers = numW;
            }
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
      waterBorewell: 0,
      waterRo: 0,
      waterOthers: 0,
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

// --- [Extracted Script Block #87 & #88 — Upgraded to v11.15: 6 Categories (Major/Minor/Total) + 3-Part Drinking Water] ---
(function() {
  window._maintDirtyUNosV1112 = new Set();
  window._admMaintUploadRowsV1112 = [];

  const MAINT_CATS_V1115 = [
    { key: "classroom", label: "வகுப்பறை", color: "#1e3a8a", bg: "#eff6ff" },
    { key: "boysToilet", label: "கழிப்பறை (ஆண்கள்)", color: "#166534", bg: "#f0fdf4" },
    { key: "girlsToilet", label: "கழிப்பறை (பெண்கள்)", color: "#6b21a8", bg: "#fdf4ff" },
    { key: "cwsnToilet", label: "CWSN கழிப்பறை", color: "#9a3412", bg: "#fff7ed" },
    { key: "sciLabHs", label: "ஆய்வகம் (உ.நி)", color: "#0369a1", bg: "#f0f9ff" },
    { key: "sciLabHss", label: "ஆய்வகம் (மே.நி)", color: "#0f766e", bg: "#f0fdfa" },
    { key: "compoundWall", label: "சுற்றுச்சுவர்", color: "#b45309", bg: "#fffbeb" },
    { key: "electricity", label: "மின்சார பராமரிப்பு", color: "#be123c", bg: "#fff1f2" }
  ];

  function escM(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function cleanNumM(v) {
    if (v == null || v === "") return 0;
    const s = String(v).trim();
    if (!s || s === "-" || /^nil$/i.test(s) || /^no/i.test(s)) return 0;
    const m = s.match(/\d+/);
    return m ? Math.max(0, parseInt(m[0], 10) || 0) : 0;
  }

  function getGovtSchoolsM() {
    if (typeof getGovtInfraSchoolsV1106 === "function") return getGovtInfraSchoolsV1106();
    return (Array.isArray(masterSchools) ? masterSchools : []).filter(s => String(s && s.mgmt1 || "").trim().toUpperCase() === "1G");
  }

  function buildMaintRecV1115(s) {
    const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(s.uNo) : (schoolExtraDataStore[String(s.uNo)] || {});
    const m = (ext && ext.maintenanceNeeds && typeof ext.maintenanceNeeds === "object") ? ext.maintenanceNeeds : {};

    const classroomMajor = Number(m.classroomMajor || 0);
    const classroomMinor = Number(m.classroomMinor || 0);
    const classroomTotal = classroomMajor + classroomMinor;

    const boysToiletMajor = Number(m.boysToiletMajor || 0);
    const boysToiletMinor = Number(m.boysToiletMinor || 0);
    const boysToiletTotal = boysToiletMajor + boysToiletMinor;

    const girlsToiletMajor = Number(m.girlsToiletMajor || 0);
    const girlsToiletMinor = Number(m.girlsToiletMinor || 0);
    const girlsToiletTotal = girlsToiletMajor + girlsToiletMinor;

    const cwsnToiletMajor = Number(m.cwsnToiletMajor || 0);
    const cwsnToiletMinor = Number(m.cwsnToiletMinor || 0);
    const cwsnToiletTotal = cwsnToiletMajor + cwsnToiletMinor;

    const sciLabHsMajor = Number(m.sciLabHsMajor || 0);
    const sciLabHsMinor = Number(m.sciLabHsMinor || 0);
    const sciLabHsTotal = sciLabHsMajor + sciLabHsMinor;

    const sciLabHssMajor = Number(m.sciLabHssMajor || 0);
    const sciLabHssMinor = Number(m.sciLabHssMinor || 0);
    const sciLabHssTotal = sciLabHssMajor + sciLabHssMinor;

    const compoundWallMajor = Number(m.compoundWallMajor || 0);
    const compoundWallMinor = Number(m.compoundWallMinor || 0);
    const compoundWallTotal = compoundWallMajor + compoundWallMinor;

    const electricityMajor = Number(m.electricityMajor || 0);
    const electricityMinor = Number(m.electricityMinor || 0);
    const electricityTotal = electricityMajor + electricityMinor;

    const waterBorewell = Number(m.waterBorewell || 0);
    const waterRo = Number(m.waterRo || 0);
    const waterOthers = Number(m.waterOthers || 0);
    const waterTotal = waterBorewell + waterRo + waterOthers;

    const estimatedCost = Number(m.estimatedCost || 0);
    const remarks = String(m.remarks || "").trim();

    const hasMaint = classroomTotal > 0 || boysToiletTotal > 0 || girlsToiletTotal > 0 || cwsnToiletTotal > 0 ||
      sciLabHsTotal > 0 || sciLabHssTotal > 0 || compoundWallTotal > 0 || electricityTotal > 0 || waterTotal > 0 || estimatedCost > 0 || Boolean(remarks);

    return {
      uNo: String(s.uNo || ""),
      udiseNo: String(s.udiseNo || ""),
      nameTa: String(s.nameTa || s.nameEn || ""),
      nameEn: String(s.nameEn || ""),
      block: String(s.block || ""),
      assembly: String(s.assembly || ""),
      level: String(s.level || "HS"),
      hmName: (ext && ext.ebs2026 && ext.ebs2026.f1 && (ext.ebs2026.f1.hmName || ext.ebs2026.f1.hmNameTa))
        ? String(ext.ebs2026.f1.hmName || ext.ebs2026.f1.hmNameTa).trim()
        : String(s.hmName || s.hmTa || "").trim(),
      mobile: (ext && ext.ebs2026 && ext.ebs2026.f1 && ext.ebs2026.f1.hmMobile)
        ? String(ext.ebs2026.f1.hmMobile).trim()
        : String(s.mobile || "").trim(),
      classroomMajor, classroomMinor, classroomTotal,
      boysToiletMajor, boysToiletMinor, boysToiletTotal,
      girlsToiletMajor, girlsToiletMinor, girlsToiletTotal,
      cwsnToiletMajor, cwsnToiletMinor, cwsnToiletTotal,
      sciLabHsMajor, sciLabHsMinor, sciLabHsTotal,
      sciLabHssMajor, sciLabHssMinor, sciLabHssTotal,
      compoundWallMajor, compoundWallMinor, compoundWallTotal,
      electricityMajor, electricityMinor, electricityTotal,
      waterBorewell, waterRo, waterOthers, waterTotal,
      estimatedCost, remarks, hasMaint
    };
  }

  window.updateSchMaintTotalsV1115 = function() {
    const pairs = [
      ["maintClassroomMajor", "maintClassroomMinor", "maintClassroomTotal"],
      ["maintBoysToiletMajor", "maintBoysToiletMinor", "maintBoysToiletTotal"],
      ["maintGirlsToiletMajor", "maintGirlsToiletMinor", "maintGirlsToiletTotal"],
      ["maintCwsnToiletMajor", "maintCwsnToiletMinor", "maintCwsnToiletTotal"],
      ["maintSciLabHsMajor", "maintSciLabHsMinor", "maintSciLabHsTotal"],
      ["maintSciLabHssMajor", "maintSciLabHssMinor", "maintSciLabHssTotal"],
      ["maintCompoundWallMajor", "maintCompoundWallMinor", "maintCompoundWallTotal"],
      ["maintElectricityMajor", "maintElectricityMinor", "maintElectricityTotal"]
    ];
    pairs.forEach(([majId, minId, totId]) => {
      const maj = Math.max(0, Number(document.getElementById(majId)?.value || 0));
      const min = Math.max(0, Number(document.getElementById(minId)?.value || 0));
      const tEl = document.getElementById(totId);
      if (tEl) tEl.textContent = String(maj + min);
    });
  };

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
    if (isMaint) window.renderAdminMaintenanceDashboardV1112();
    else if (typeof renderAdminInfraNeedsDashboard === "function") renderAdminInfraNeedsDashboard();
  };

  function populateMaintBlockDropdown() {
    const sel = document.getElementById("maintFilterBlockV1112");
    if (!sel) return;
    const cur = sel.value;
    const blocks = Array.from(new Set(getGovtSchoolsM().map(s => s.block).filter(Boolean))).sort();
    sel.innerHTML = `<option value="">அனைத்து 12 ஒன்றியங்கள் (All 12 Blocks)</option>` +
      blocks.map(b => `<option value="${escM(b)}">${escM(typeof window.formatBlockBilingualV1104 === "function" ? window.formatBlockBilingualV1104(b) : b)}</option>`).join("");
    if (blocks.includes(cur)) sel.value = cur;
    const asmSel = document.getElementById("maintFilterAssemblyV1138");
    if (asmSel) {
      const curA = asmSel.value;
      const asms = Array.from(new Set(getGovtSchoolsM().map(s => s.assembly).filter(Boolean))).sort();
      asmSel.innerHTML = `<option value="">அனைத்து 4 தொகுதிகள் (All Assemblies)</option>` +
        asms.map(a => `<option value="${escM(a)}">${escM(a)}</option>`).join("");
      if (asms.includes(curA)) asmSel.value = curA;
    }
  }

  window.resetAdminMaintFiltersV1112 = function() {
    const b = document.getElementById("maintFilterBlockV1112");
    const a = document.getElementById("maintFilterAssemblyV1138");
    if (a) a.value = "";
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

  function getFilteredMaintRows(allRecs) {
    const fBlock = (document.getElementById("maintFilterBlockV1112")?.value || "").trim();
    const fAsm = (document.getElementById("maintFilterAssemblyV1138")?.value || "").trim();
    const fLevel = (document.getElementById("maintFilterLevelV1112")?.value || "").trim();
    const fType = (document.getElementById("maintFilterTypeV1112")?.value || "ALL").trim();
    const fQ = (document.getElementById("maintFilterSearchV1112")?.value || "").trim().toLowerCase();

    return allRecs.filter(r => {
      if (fBlock && r.block !== fBlock) return false;
      if (fAsm && r.assembly !== fAsm) return false;
      if (fLevel && r.level !== fLevel) return false;
      if (fType === "NEED_ONLY" && !r.hasMaint) return false;
      if (fType === "CLASS_REPAIR" && r.classroomTotal <= 0) return false;
      if (fType === "BOYS_TOILET" && r.boysToiletTotal <= 0) return false;
      if (fType === "GIRLS_TOILET" && r.girlsToiletTotal <= 0) return false;
      if (fType === "CWSN_TOILET" && r.cwsnToiletTotal <= 0) return false;
      if (fType === "LAB_HS" && r.sciLabHsTotal <= 0) return false;
      if (fType === "LAB_HSS" && r.sciLabHssTotal <= 0) return false;
      if (fType === "WATER_REPAIR" && r.waterTotal <= 0) return false;
      if (fQ) {
        const hay = `${r.uNo} ${r.udiseNo} ${r.nameTa} ${r.nameEn} ${r.block} ${r.remarks}`.toLowerCase();
        if (!hay.includes(fQ)) return false;
      }
      return true;
    });
  }

  window.renderAdminMaintenanceDashboardV1112 = function() {
    populateMaintBlockDropdown();
    const fAsmM = (document.getElementById("maintFilterAssemblyV1138")?.value || "").trim();
    const allRecsRaw = getGovtSchoolsM().map(buildMaintRecV1115);
    const allRecs = fAsmM ? allRecsRaw.filter(r => r.assembly === fAsmM) : allRecsRaw;
    const totalSch = allRecs.length;

    let needSch = 0, clsTot = 0, clsSch = 0, toilTot = 0, toilSch = 0, labTot = 0, cwsnTot = 0;
    let wBore = 0, wRo = 0, wOth = 0, totCost = 0;

    allRecs.forEach(r => {
      if (r.hasMaint) needSch++;
      if (r.classroomTotal > 0) { clsTot += r.classroomTotal; clsSch++; }
      const tSum = r.boysToiletTotal + r.girlsToiletTotal + r.cwsnToiletTotal;
      if (tSum > 0) { toilTot += tSum; toilSch++; }
      cwsnTot += r.cwsnToiletTotal;
      labTot += (r.sciLabHsTotal + r.sciLabHssTotal);
      wBore += r.waterBorewell; wRo += r.waterRo; wOth += r.waterOthers;
      totCost += r.estimatedCost;
    });

    const setT = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
    setT("maintStatSchoolsV1112", `${needSch} / ${totalSch}`);
    setT("maintStatClassRepairV1112", clsTot.toLocaleString("en-IN"));
    setT("maintStatClassRepairSubV1112", `${clsSch} பள்ளிகளில் (Major+Minor)`);
    setT("maintStatToiletRepairV1112", toilTot.toLocaleString("en-IN"));
    setT("maintStatToiletRepairSubV1112", `ஆண்/பெண்/CWSN (${cwsnTot}) • ${toilSch} பள்ளிகள்`);
    setT("maintStatElecDoorV1112", `${labTot.toLocaleString("en-IN")} ஆய்வகம்`);
    setT("maintStatWaterWallPaintV1112", `${wBore} / ${wRo} / ${wOth}`);
    setT("maintStatEstCostV1112", `₹${totCost.toLocaleString("en-IN")}`);

    const filtered = getFilteredMaintRows(allRecs);
    setT("admMaintFilteredCountV1112", `(பொருந்திய பள்ளிகள்: ${filtered.length})`);

    const tbody = document.getElementById("admMaintDetailedTbodyV1112");
    const tfoot = document.getElementById("admMaintDetailedTfootV1112");
    if (!tbody) return;

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="33" style="text-align:center; padding:24px; color:#64748b; font-weight:800;">தேர்ந்தெடுக்கப்பட்ட வடிகட்டியில் பள்ளிகள் எதுவும் இல்லை.</td></tr>`;
      if (tfoot) tfoot.innerHTML = "";
      return;
    }

    const dirtySet = window._maintDirtyUNosV1112 || new Set();
    const numSt = "width:46px; padding:3px 2px; text-align:center; border:1px solid #cbd5e1; border-radius:5px; font-weight:800; font-size:0.80rem; background:#fff;";

    const fTots = {
      classroomMajor: 0, classroomMinor: 0, classroomTotal: 0,
      boysToiletMajor: 0, boysToiletMinor: 0, boysToiletTotal: 0,
      girlsToiletMajor: 0, girlsToiletMinor: 0, girlsToiletTotal: 0,
      cwsnToiletMajor: 0, cwsnToiletMinor: 0, cwsnToiletTotal: 0,
      sciLabHsMajor: 0, sciLabHsMinor: 0, sciLabHsTotal: 0,
      sciLabHssMajor: 0, sciLabHssMinor: 0, sciLabHssTotal: 0,
      compoundWallMajor: 0, compoundWallMinor: 0, compoundWallTotal: 0,
      electricityMajor: 0, electricityMinor: 0, electricityTotal: 0,
      waterBorewell: 0, waterRo: 0, waterOthers: 0, estimatedCost: 0
    };

    tbody.innerHTML = filtered.map((r, idx) => {
      Object.keys(fTots).forEach(k => { fTots[k] += (r[k] || 0); });
      const isDirty = dirtySet.has(r.uNo);
      const blkTa = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block;

      const catCells = MAINT_CATS_V1115.map((cat, ci) => {
        const majF = cat.key + "Major";
        const minF = cat.key + "Minor";
        const totF = cat.key + "Total";
        return `
          <td style="text-align:center; border-left:2px solid #e2e8f0;">
            <input type="number" min="0" class="maint-xl-inp" data-col="${ci*2}" data-cat="${cat.key}" data-field="${majF}" data-uno="${escM(r.uNo)}" value="${r[majF]}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} color:${cat.color};">
          </td>
          <td style="text-align:center;">
            <input type="number" min="0" class="maint-xl-inp" data-col="${ci*2+1}" data-cat="${cat.key}" data-field="${minF}" data-uno="${escM(r.uNo)}" value="${r[minF]}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} color:${cat.color};">
          </td>
          <td class="maint-tot-${cat.key}" style="text-align:center; font-weight:900; color:${cat.color}; background:${cat.bg}; font-size:0.84rem;">${r[totF]}</td>`;
      }).join("");

      return `
        <tr class="maint-xl-row" data-uno="${escM(r.uNo)}" style="${isDirty ? 'background:#fefce8;' : ''}">
          <td style="text-align:center; font-weight:700;">${idx + 1}</td>
          <td><strong style="color:#1d4ed8; font-size:0.84rem;">${escM(r.uNo)}</strong><br><small style="color:#64748b; font-size:0.69rem;">${escM(r.udiseNo)}</small></td>
          <td><div style="font-weight:800; color:#0f294a; font-size:0.80rem; line-height:1.2;">${escM(r.nameTa)}</div><div style="font-size:0.69rem; color:#6d28d9; font-weight:700;">${escM(blkTa)} • ${escM(r.level)}</div></td>
          ${catCells}
          <td style="text-align:center; border-left:2px solid #bae6fd;">
            <input type="number" min="0" class="maint-xl-inp" data-col="16" data-field="waterBorewell" data-uno="${escM(r.uNo)}" value="${r.waterBorewell}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} color:#0e7490;">
          </td>
          <td style="text-align:center;">
            <input type="number" min="0" class="maint-xl-inp" data-col="17" data-field="waterRo" data-uno="${escM(r.uNo)}" value="${r.waterRo}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} color:#0284c7;">
          </td>
          <td style="text-align:center;">
            <input type="number" min="0" class="maint-xl-inp" data-col="18" data-field="waterOthers" data-uno="${escM(r.uNo)}" value="${r.waterOthers}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} color:#0369a1;">
          </td>
          <td style="text-align:center;">
            <input type="number" min="0" step="500" class="maint-xl-inp" data-col="19" data-field="estimatedCost" data-uno="${escM(r.uNo)}" value="${r.estimatedCost}" onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="${numSt} width:72px; color:#5b21b6;">
          </td>
          <td>
            <input type="text" class="maint-xl-inp" data-col="20" data-field="remarks" data-uno="${escM(r.uNo)}" value="${escM(r.remarks)}" placeholder="குறிப்பு..." onchange="window.onMaintCellEditV1112(this)" onkeydown="window.onMaintKeyNavV1112(event,this)" style="width:130px; padding:4px 5px; border:1px solid #cbd5e1; border-radius:5px; font-size:0.76rem; font-weight:700;">
          </td>
          <td style="text-align:center; white-space:nowrap;">
            <button type="button" class="btn btn-success btn-sm" onclick="window.saveSingleMaintRowV1112('${escM(r.uNo)}', this)" style="padding:3px 7px; font-size:0.72rem; font-weight:900; background:${isDirty ? '#16a34a' : '#6d28d9'}; border:none;">💾 Save</button>
          </td>
        </tr>`;
    }).join("");

    if (tfoot) {
      const catFoot = MAINT_CATS_V1115.map(cat => `
        <td style="text-align:center; border-left:2px solid #f59e0b;">${fTots[cat.key + "Major"]}</td>
        <td style="text-align:center;">${fTots[cat.key + "Minor"]}</td>
        <td style="text-align:center; color:${cat.color};">${fTots[cat.key + "Total"]}</td>`).join("");
      tfoot.innerHTML = `
        <tr>
          <td colspan="3" style="text-align:right; font-weight:900; color:#78350f;">மொத்தம் (${filtered.length} பள்ளிகள்):</td>
          ${catFoot}
          <td style="text-align:center; color:#0e7490; border-left:2px solid #f59e0b;">${fTots.waterBorewell}</td>
          <td style="text-align:center; color:#0284c7;">${fTots.waterRo}</td>
          <td style="text-align:center; color:#0369a1;">${fTots.waterOthers}</td>
          <td style="text-align:center; color:#4c1d95;">₹${fTots.estimatedCost.toLocaleString("en-IN")}</td>
          <td colspan="2"></td>
        </tr>`;
    }
    window.updateMaintDirtyBannerV1112();
  };

  window.onMaintCellEditV1112 = function(el) {
    if (!el) return;
    const uNo = String(el.getAttribute("data-uno") || "").trim();
    const field = String(el.getAttribute("data-field") || "").trim();
    const cat = String(el.getAttribute("data-cat") || "").trim();
    if (!uNo || !field) return;

    const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] = schoolExtraDataStore[uNo] || {});
    if (!ext.maintenanceNeeds || typeof ext.maintenanceNeeds !== "object") ext.maintenanceNeeds = {};

    if (field === "remarks") {
      ext.maintenanceNeeds.remarks = String(el.value || "").trim();
    } else {
      const n = Math.max(0, parseInt(el.value, 10) || 0);
      el.value = n;
      ext.maintenanceNeeds[field] = n;
    }
    ext.maintenanceNeeds.updatedAt = new Date().toLocaleString("en-IN");

    // Live update row Total cell if Major/Minor edited
    const tr = el.closest("tr");
    if (tr && cat) {
      const totCell = tr.querySelector(".maint-tot-" + cat);
      if (totCell) {
        const sum = Number(ext.maintenanceNeeds[cat + "Major"] || 0) + Number(ext.maintenanceNeeds[cat + "Minor"] || 0);
        totCell.textContent = String(sum);
      }
    }

    window._maintDirtyUNosV1112.add(uNo);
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

  async function syncMaintRowToD1(uNo) {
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
    const ok = await syncMaintRowToD1(cleanUNo);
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
    for (let i = 0; i < uNos.length; i += 10) {
      const chunk = uNos.slice(i, i + 10);
      await Promise.all(chunk.map(async (uNo) => {
        if (await syncMaintRowToD1(uNo)) {
          okCnt++;
          window._maintDirtyUNosV1112.delete(uNo);
        }
      }));
      if (btn) btn.textContent = `⏳ சேமிக்கப்படுகிறது (${Math.min(i + 10, uNos.length)}/${uNos.length})...`;
    }
    if (btn) btn.disabled = false;
    window.updateMaintDirtyBannerV1112();
    window.renderAdminMaintenanceDashboardV1112();
    if (typeof showToast === "function") {
      showToast(`✅ ${okCnt} / ${uNos.length} பள்ளிகளின் பராமரிப்புத் தேவைகள் D1-இல் சேமிக்கப்பட்டன!`, okCnt === uNos.length ? "#15803d" : "#d97706");
    }
  };

  window.exportDistrictMaintNeedsCsvV1112 = function() {
    const allRecs = getGovtSchoolsM().map(buildMaintRecV1115);
    const rows = getFilteredMaintRows(allRecs);
    const dateStr = new Date().toISOString().split("T")[0];
    if (!rows.length) {
      if (typeof showToast === "function") showToast("⚠️ தற்போதைய வடிகட்டலில் பொருந்தும் பள்ளிகள் எதுவும் இல்லை!", "#f59e0b");
      return;
    }
    let csv = "\uFEFFவ.எண்,U.NO,UDISE_NO,ஒன்றியம்,சட்டமன்றத் தொகுதி (Assembly),பள்ளியின் பெயர்,நிலை,தலைமையாசிரியர் (EBS HM Name),கைபேசி (Mobile),வகுப்பறை Major,வகுப்பறை Minor,வகுப்பறை Total,ஆண் கழிப்பறை Major,ஆண் கழிப்பறை Minor,ஆண் கழிப்பறை Total,பெண் கழிப்பறை Major,பெண் கழிப்பறை Minor,பெண் கழிப்பறை Total,CWSN Major,CWSN Minor,CWSN Total,ஆய்வகம் உ.நி Major,ஆய்வகம் உ.நி Minor,ஆய்வகம் உ.நி Total,ஆய்வகம் மே.நி Major,ஆய்வகம் மே.நி Minor,ஆய்வகம் மே.நி Total,சுற்றுச்சுவர் Major,சுற்றுச்சுவர் Minor,சுற்றுச்சுவர் Total,மின்சார பராமரிப்பு Major,மின்சார பராமரிப்பு Minor,மின்சார பராமரிப்பு Total,குடிநீர் Borewell,குடிநீர் RO,குடிநீர் Others,மதிப்பீடு (₹),குறிப்புரை\n";
    rows.forEach((r, idx) => {
      const esc = (v) => String(v || "").replace(/"/g, '""');
      const blkTa = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block;
      csv += `${idx + 1},"${esc(r.uNo)}","${esc(r.udiseNo)}","${esc(blkTa)}","${esc(r.assembly)}","${esc(r.nameTa)}","${esc(r.level)}","${esc(r.hmName)}","${esc(r.mobile)}",${r.classroomMajor},${r.classroomMinor},${r.classroomTotal},${r.boysToiletMajor},${r.boysToiletMinor},${r.boysToiletTotal},${r.girlsToiletMajor},${r.girlsToiletMinor},${r.girlsToiletTotal},${r.cwsnToiletMajor},${r.cwsnToiletMinor},${r.cwsnToiletTotal},${r.sciLabHsMajor},${r.sciLabHsMinor},${r.sciLabHsTotal},${r.sciLabHssMajor},${r.sciLabHssMinor},${r.sciLabHssTotal},${r.compoundWallMajor},${r.compoundWallMinor},${r.compoundWallTotal},${r.electricityMajor},${r.electricityMinor},${r.electricityTotal},${r.waterBorewell},${r.waterRo},${r.waterOthers},${r.estimatedCost},"${esc(r.remarks)}"\n`;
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
    const allRecs = getGovtSchoolsM().map(buildMaintRecV1115).filter(r => r.hasMaint);
    const area = document.getElementById("printReportArea");
    if (!area) return;
    const rowsHtml = allRecs.map((r, i) => {
      const blkTa = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block;
      return `<tr>
        <td style="text-align:center;">${i + 1}</td>
        <td><strong>${escM(r.uNo)}</strong><br><small>${escM(r.udiseNo)}</small></td>
        <td><strong>${escM(r.nameTa)}</strong><br><small>${escM(blkTa)}</small></td>
        <td style="text-align:center;">${r.classroomMajor}/${r.classroomMinor}/<b>${r.classroomTotal}</b></td>
        <td style="text-align:center;">${r.boysToiletMajor}/${r.boysToiletMinor}/<b>${r.boysToiletTotal}</b></td>
        <td style="text-align:center;">${r.girlsToiletMajor}/${r.girlsToiletMinor}/<b>${r.girlsToiletTotal}</b></td>
        <td style="text-align:center;">${r.cwsnToiletMajor}/${r.cwsnToiletMinor}/<b>${r.cwsnToiletTotal}</b></td>
        <td style="text-align:center;">${r.sciLabHsMajor}/${r.sciLabHsMinor}/<b>${r.sciLabHsTotal}</b></td>
        <td style="text-align:center;">${r.sciLabHssMajor}/${r.sciLabHssMinor}/<b>${r.sciLabHssTotal}</b></td>
        <td style="text-align:center;">${r.compoundWallMajor}/${r.compoundWallMinor}/<b>${r.compoundWallTotal}</b></td>
        <td style="text-align:center;">${r.electricityMajor}/${r.electricityMinor}/<b>${r.electricityTotal}</b></td>
        <td style="text-align:center;">${r.waterBorewell}/${r.waterRo}/${r.waterOthers}</td>
        <td style="text-align:right;">₹${r.estimatedCost.toLocaleString("en-IN")}</td>
      </tr>`;
    }).join("");
    area.innerHTML = `
      <div style="padding:12px; font-family:'Mukta Malar', sans-serif; color:#000;">
        <div style="text-align:center; border-bottom:2px solid #000; padding-bottom:6px; margin-bottom:10px;">
          <h2 style="margin:0;">பள்ளிக்கல்வித்துறை – முதன்மைக் கல்வி அலுவலகம், சிவகங்கை</h2>
          <h3 style="margin:4px 0;">🛠️ அரசுப் பள்ளிகள் (1G) பராமரிப்புத் தேவைகள் (Major / Minor / Total &amp; குடிநீர்)</h3>
          <div style="font-size:0.82rem;">நாள்: ${new Date().toLocaleDateString("en-IN")} | பராமரிப்புத் தேவை உள்ள பள்ளிகள்: <strong>${allRecs.length}</strong></div>
        </div>
        <table border="1" cellpadding="4" style="width:100%; border-collapse:collapse; font-size:0.72rem;">
          <thead>
            <tr style="background:#e2e8f0;">
              <th>வ.எண்</th><th>U.NO/UDISE</th><th>பள்ளி &amp; ஒன்றியம்</th>
              <th>வகுப்பறை (Maj/Min/Tot)</th><th>ஆண் கழிப்பறை</th><th>பெண் கழிப்பறை</th><th>CWSN கழிப்பறை</th>
              <th>ஆய்வகம் உ.நி</th><th>ஆய்வகம் மே.நி</th><th>சுற்றுச்சுவர்</th><th>மின்சார பராமரிப்பு</th><th>குடிநீர் (BW/RO/Oth)</th><th>மதிப்பீடு (₹)</th>
            </tr>
          </thead>
          <tbody>${rowsHtml || '<tr><td colspan="13" style="text-align:center;padding:14px;">பராமரிப்புத் தேவைப் பதிவுகள் இல்லை</td></tr>'}</tbody>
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
      <div style="background:#fff;width:100%;max-width:860px;max-height:90vh;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,0.38);display:flex;flex-direction:column;overflow:hidden;border:2px solid #7c3aed;">
        <div style="background:linear-gradient(135deg,#4c1d95 0%,#6d28d9 55%,#7c3aed 100%);color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div style="font-size:1.02rem;font-weight:900;">📤 பராமரிப்புத் தேவைகள் Excel பதிவேற்றம் (Major/Minor + Borewell/RO/Others)</div>
          <button type="button" onclick="document.getElementById('admMaintExcelModalV1112').remove()" style="background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.35);color:#fff;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>
        <div style="padding:16px 18px;overflow-y:auto;flex:1;">
          <div style="background:#f5f3ff;border:2px dashed #8b5cf6;border-radius:12px;padding:16px;text-align:center;margin-bottom:12px;">
            <div style="font-size:0.88rem;font-weight:900;color:#4c1d95;margin-bottom:8px;">📂 Excel (.xlsx / .xls / .csv) கோப்பைத் தேர்ந்தெடுக்கவும் (UDISE / Un.No)</div>
            <input type="file" accept=".xlsx,.xls,.csv" onchange="window.handleAdminMaintExcelSelectV1112(event)" style="display:inline-block;padding:8px 12px;background:#fff;border:1.5px solid #7c3aed;border-radius:8px;font-weight:800;cursor:pointer;">
          </div>
          <div id="admMaintExcelPreviewV1112" style="text-align:center;padding:16px;color:#64748b;font-weight:700;font-size:0.84rem;">கோப்பைத் தேர்ந்தெடுத்தவுடன் முன்னோட்டம் இங்கே தோன்றும்.</div>
        </div>
        <div style="padding:12px 18px;background:#f8fafc;border-top:1.5px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;">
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
        const norm = (c) => String(c || "").replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
        let det = null, mat = null;
        for (const sn of wb.SheetNames) {
          const m = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: "" });
          for (let r = 0; r < Math.min(m.length, 15); r++) {
            const row = (m[r] || []).map(norm);
            const udiseIdx = row.findIndex(c => c.includes("udise"));
            const unoIdx = row.findIndex(c => c === "un. no" || c === "un.no" || c === "u.no" || c.includes("u.no") || c.includes("un. no"));
            if (udiseIdx !== -1 || unoIdx !== -1) {
              const findCol = (preds) => row.findIndex(c => preds.every(p => c.includes(p)));
              const cols = {
                classroomMajor: findCol(["வகுப்பறை", "major"]) !== -1 ? findCol(["வகுப்பறை", "major"]) : findCol(["class", "major"]),
                classroomMinor: findCol(["வகுப்பறை", "minor"]) !== -1 ? findCol(["வகுப்பறை", "minor"]) : findCol(["class", "minor"]),
                boysToiletMajor: findCol(["ஆண்", "major"]) !== -1 ? findCol(["ஆண்", "major"]) : findCol(["boys", "major"]),
                boysToiletMinor: findCol(["ஆண்", "minor"]) !== -1 ? findCol(["ஆண்", "minor"]) : findCol(["boys", "minor"]),
                girlsToiletMajor: findCol(["பெண்", "major"]) !== -1 ? findCol(["பெண்", "major"]) : findCol(["girls", "major"]),
                girlsToiletMinor: findCol(["பெண்", "minor"]) !== -1 ? findCol(["பெண்", "minor"]) : findCol(["girls", "minor"]),
                cwsnToiletMajor: findCol(["cwsn", "major"]),
                cwsnToiletMinor: findCol(["cwsn", "minor"]),
                sciLabHsMajor: findCol(["உ.நி", "major"]) !== -1 ? findCol(["உ.நி", "major"]) : findCol(["hs lab", "major"]),
                sciLabHsMinor: findCol(["உ.நி", "minor"]) !== -1 ? findCol(["உ.நி", "minor"]) : findCol(["hs lab", "minor"]),
                sciLabHssMajor: findCol(["மே.நி", "major"]) !== -1 ? findCol(["மே.நி", "major"]) : findCol(["hss lab", "major"]),
                sciLabHssMinor: findCol(["மே.நி", "minor"]) !== -1 ? findCol(["மே.நி", "minor"]) : findCol(["hss lab", "minor"]),
                compoundWallMajor: findCol(["சுற்றுச்சுவர்", "major"]) !== -1 ? findCol(["சுற்றுச்சுவர்", "major"]) : findCol(["compound", "major"]),
                compoundWallMinor: findCol(["சுற்றுச்சுவர்", "minor"]) !== -1 ? findCol(["சுற்றுச்சுவர்", "minor"]) : findCol(["compound", "minor"]),
                electricityMajor: findCol(["மின்சார", "major"]) !== -1 ? findCol(["மின்சார", "major"]) : findCol(["electric", "major"]),
                electricityMinor: findCol(["மின்சார", "minor"]) !== -1 ? findCol(["மின்சார", "minor"]) : findCol(["electric", "minor"]),
                waterBorewell: row.findIndex(c => c.includes("borewell")),
                waterRo: row.findIndex(c => c === "ro" || c.includes("குடிநீர் ro") || c.includes("ro")),
                waterOthers: row.findIndex(c => c.includes("others")),
                estimatedCost: row.findIndex(c => c.includes("மதிப்பீடு") || c.includes("cost")),
                remarks: row.findIndex(c => c.includes("குறிப்பு") || c.includes("remark"))
              };
              if (Object.values(cols).some(x => x !== -1)) {
                det = { headerRowIdx: r, udiseIdx, unoIdx, cols };
                mat = m;
                break;
              }
            }
          }
          if (det) break;
        }
        if (!det) {
          prev.innerHTML = `<div style="color:#dc2626;font-weight:800;">⚠️ UDISE / Un.No மற்றும் Major/Minor/Borewell/RO நெடுவரிசைகள் கண்டறியப்படவில்லை.</div>`;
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
          Object.entries(det.cols).forEach(([k, idx]) => {
            if (idx === -1) return;
            f[k] = (k === "remarks") ? String(row[idx] || "").trim() : cleanNumM(row[idx]);
          });
          matched.push({ uNo: String(sch.uNo), fields: f });
        }
        window._admMaintUploadRowsV1112 = matched;
        prev.innerHTML = `<div style="background:#f0fdf4;border:1.5px solid #86efac;color:#14532d;padding:14px;border-radius:10px;font-weight:900;">✅ ${matched.length} அரசுப் பள்ளிகளின் பராமரிப்புத் தேவைகள் கண்டறியப்பட்டன — சேமிக்க 'Save & Sync D1' அழுத்தவும்.</div>`;
        if (saveBtn) { saveBtn.disabled = matched.length === 0; saveBtn.textContent = `💾 Save & Sync D1 (${matched.length} பள்ளிகள்)`; }
        if (prog) prog.textContent = `${matched.length} பள்ளிகள் சேமிக்கத் தயார்`;
      } catch (err) {
        prev.innerHTML = `<div style="color:#dc2626;font-weight:800;">⚠️ பிழை: ${escM(err && err.message || err)}</div>`;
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
      await Promise.all(chunk.map(async (r) => { if (await syncMaintRowToD1(r.uNo)) okCnt++; }));
      if (prog) prog.textContent = `⏳ ${Math.min(i + 10, rows.length)} / ${rows.length} பள்ளிகள் D1-இல் சேமிக்கப்படுகின்றன...`;
    }
    window.renderAdminMaintenanceDashboardV1112();
    if (btn) { btn.disabled = false; btn.textContent = `✅ நிறைவடைந்தது (${okCnt}/${rows.length})`; }
    if (prog) prog.innerHTML = `<span style="color:#15803d;">✅ ${okCnt}/${rows.length} பள்ளிகள் D1-இல் சேமிக்கப்பட்டன!</span>`;
    if (typeof showToast === "function") showToast(`✅ ${okCnt} பள்ளிகளின் பராமரிப்புத் தேவைகள் D1-இல் சேமிக்கப்பட்டன!`, "#15803d");
  };

  // School Portal Maintenance Needs Save (v11.15)
  window.saveSchoolMaintenanceNeedsV1113 = async function(event) {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    if (typeof activeSchoolSession === "undefined" || !activeSchoolSession || !activeSchoolSession.uNo) return;
    const uNo = String(activeSchoolSession.uNo).trim();
    const btn = document.getElementById("schSaveMaintBtnV1113");
    const badge = document.getElementById("schMaintSyncBadgeV1113");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ D1-இல் சேமிக்கப்படுகிறது..."; }

    const gN = (id) => Math.max(0, Number(document.getElementById(id)?.value || 0));
    const newMaint = {
      classroomMajor: gN("maintClassroomMajor"),
      classroomMinor: gN("maintClassroomMinor"),
      boysToiletMajor: gN("maintBoysToiletMajor"),
      boysToiletMinor: gN("maintBoysToiletMinor"),
      girlsToiletMajor: gN("maintGirlsToiletMajor"),
      girlsToiletMinor: gN("maintGirlsToiletMinor"),
      cwsnToiletMajor: gN("maintCwsnToiletMajor"),
      cwsnToiletMinor: gN("maintCwsnToiletMinor"),
      sciLabHsMajor: gN("maintSciLabHsMajor"),
      sciLabHsMinor: gN("maintSciLabHsMinor"),
      sciLabHssMajor: gN("maintSciLabHssMajor"),
      sciLabHssMinor: gN("maintSciLabHssMinor"),
      compoundWallMajor: gN("maintCompoundWallMajor"),
      compoundWallMinor: gN("maintCompoundWallMinor"),
      electricityMajor: gN("maintElectricityMajor"),
      electricityMinor: gN("maintElectricityMinor"),
      waterBorewell: gN("maintWaterBorewell"),
      waterRo: gN("maintWaterRo"),
      waterOthers: gN("maintWaterOthers"),
      estimatedCost: gN("maintEstimatedCost"),
      remarks: (document.getElementById("maintRemarks")?.value || "").trim(),
      updatedAt: new Date().toLocaleString("en-IN")
    };
    const extra = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] = schoolExtraDataStore[uNo] || {});
    extra.maintenanceNeeds = newMaint;
    window._activeSyncTargetUNo = uNo;
    if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);

    const d1Ok = await syncMaintRowToD1(uNo);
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
      showToast(d1Ok ? "✅ பள்ளியின் பராமரிப்புத் தேவைகள் Cloudflare D1-இல் சேமிக்கப்பட்டன!" : "⚠️ உள்ளூரில் சேமிக்கப்பட்டது.", d1Ok ? "#15803d" : "#d97706");
    }
  };
})();

// ============================================================================
// v11.22: 1-CLICK LIVE CLOUDFLARE D1 REFRESH FOR INFRA & MAINTENANCE NEEDS
// ============================================================================
(function() {
  window.refreshInfraAndMaintFromD1V1117 = async function(btnEl) {
    const btns = [
      document.getElementById("admInfraRefreshD1BtnV1117"),
      document.getElementById("admMaintRefreshD1BtnV1117")
    ].filter(Boolean);
    if (btnEl && !btns.includes(btnEl)) btns.push(btnEl);

    btns.forEach(b => { b.disabled = true; b.textContent = "⏳ D1 Sync..."; });

    let updatedSchools = 0;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const res = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra"), { method: "GET", cache: "no-store" });
        if (res && res.ok) {
          const allCloud = await res.json().catch(() => null);
          if (allCloud && typeof allCloud === "object" && typeof schoolExtraDataStore === "object") {
            Object.keys(allCloud).forEach(uNo => {
              const remoteEx = allCloud[uNo];
              if (!remoteEx || typeof remoteEx !== "object") return;
              const localEx = schoolExtraDataStore[uNo] || {};
              schoolExtraDataStore[uNo] = Object.assign({}, localEx, remoteEx);
              updatedSchools++;
            });
            if (typeof safeSetStorage === "function") {
              safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
            }
          }
        }
      }
    } catch (e) {}

    btns.forEach(b => { b.disabled = false; b.textContent = "🔄 Refresh D1"; });

    if (typeof renderAdminInfraNeedsDashboard === "function") {
      try { renderAdminInfraNeedsDashboard(); } catch (e) {}
    }
    if (typeof window.renderAdminMaintenanceDashboardV1112 === "function") {
      try { window.renderAdminMaintenanceDashboardV1112(); } catch (e) {}
    }

    if (typeof showToast === "function") {
      showToast(
        updatedSchools > 0
          ? `✅ ${updatedSchools} பள்ளிகளின் அடிப்படை & பராமரிப்புத் தேவைகள் Cloudflare D1-இலிருந்து புதுப்பிக்கப்பட்டன!`
          : "⚠️ Cloudflare D1-இலிருந்து புதிய தரவு ஏதும் கிடைக்கவில்லை (இணைய இணைப்பைச் சரிபார்க்கவும்).",
        updatedSchools > 0 ? "#15803d" : "#d97706"
      );
    }
  };
})();

// ============================================================================
// v11.22: 10th SSLC DCS PDF (TEXT + AUTO-OCR) & EXCEL UPLOAD + SCHOOL LINKING
// ============================================================================
(function() {
  const DCS10_CLOUD_PATH = "ceosvg_live/stores/CEOSVG_DCS_10TH_MAPPING_V1";
  window._ceosvgDcs10LiveDataV1119 = null;
  window._ceosvgDcs10ParsedDraftV1119 = null;

  function escD(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function normNameD(s) {
    return String(s || "").toUpperCase().replace(/[^A-Z0-9]+/g, " ").replace(/\b(GOVT|GOVERNMENT|HR|HIGHER|SEC|SECONDARY|SCHOOL|HIGH|MATRIC|MATRICULATION|HSS|HS|SIVAGANGAI|DIST|DISTRICT)\b/g, "").replace(/\s+/g, " ").trim();
  }

  function loadExtScriptOnceV1119(src, globalCheckFn) {
    return new Promise((resolve, reject) => {
      if (globalCheckFn()) return resolve();
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        const iv = setInterval(() => {
          if (globalCheckFn()) { clearInterval(iv); resolve(); }
        }, 150);
        setTimeout(() => { clearInterval(iv); if (globalCheckFn()) resolve(); else reject(new Error("Script load timeout: " + src)); }, 20000);
        return;
      }
      const sc = document.createElement("script");
      sc.src = src;
      sc.onload = () => resolve();
      sc.onerror = () => reject(new Error("Failed to load " + src));
      document.head.appendChild(sc);
    });
  }

  function buildSchoolLookupsV1119() {
    const byDge = {}, byUNo = {}, byCentre10 = {}, all = Array.isArray(masterSchools) ? masterSchools : [];
    all.forEach(s => {
      if (!s) return;
      const dge = String(s.dgeNo || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (dge) byDge[dge] = s;
      if (s.uNo != null) byUNo[String(s.uNo).trim()] = s;
      const c10 = String(s.centre10 || "").trim();
      if (c10 && c10 !== "-") byCentre10[c10] = s;
    });
    return { byDge, byUNo, byCentre10, all };
  }

  function fixOcrDgeCodeV1119(raw) {
    let s = String(raw || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    // Typical DGE code: 208 + 4 letters (DVKI/SVGI/TPRS) + 4 digits
    if (s.length === 11) {
      const p1 = s.slice(0, 3).replace(/O/g, "0").replace(/[IL]/g, "1");
      const p2 = s.slice(3, 7).replace(/0/g, "O").replace(/1/g, "I");
      const p3 = s.slice(7, 11).replace(/O/g, "0").replace(/[IL]/g, "1").replace(/S/g, "5").replace(/B/g, "8");
      return p1 + p2 + p3;
    }
    return s;
  }

  function parseDcsTextToCentresV1119(fullText) {
    const lines = String(fullText || "").split(/\r?\n/).map(l => l.replace(/\s+/g, " ").trim()).filter(Boolean);
    const centres = [];
    let cur = null;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      // Match: Centre Code : 208001 Centre Name : GOVERNMENT HR SEC SCHOOL ANUMANTHAKUDI
      const mC = line.match(/Centre\s*Code\s*[:;\-]?\s*([0-9OIl]{6})\s*Centre\s*Name\s*[:;\-]?\s*(.+)/i);
      if (mC) {
        const code = mC[1].replace(/O/gi, "0").replace(/[Il]/g, "1");
        const name = mC[2].trim();
        cur = { centreCode: code, centreName: name, schools: [] };
        centres.push(cur);
        continue;
      }

      // Match school row containing DGE School Code (e.g. 208DVKI0001, 208SVGI0001, 208TPRS0001)
      const mDge = line.match(/\b(208[A-Z0-9]{4}[0-9OIlSB]{4})\b/i);
      if (mDge && cur) {
        const dgeCode = fixOcrDgeCodeV1119(mDge[1]);
        const after = line.slice(mDge.index + mDge[0].length).trim();
        // Extract trailing COUNT (last integer on the line, or check next line if wrapped)
        let count = 0;
        let schName = after;
        const mEnd = after.match(/^(.*?)\s+\d+\s+\d+\s+(\d+)\s*$/);
        if (mEnd) {
          schName = mEnd[1].trim();
          count = parseInt(mEnd[2], 10) || 0;
        } else {
          const mLastNum = after.match(/(\d+)\s*$/);
          if (mLastNum) {
            count = parseInt(mLastNum[1], 10) || 0;
            schName = after.replace(/(\s+0\s+0)?\s+\d+\s*$/, "").trim();
          }
        }
        if (!cur.schools.some(x => x.dgeCode === dgeCode)) {
          cur.schools.push({ dgeCode, schoolName: schName, count });
        }
      }
    }
    return centres;
  }

  function enrichCentresWithPortalSchoolsV1119(rawCentres) {
    const lk = buildSchoolLookupsV1119();
    let totalAttached = 0, matchedAttached = 0, totalCandidates = 0;
    const unmatchedList = [];

    const enriched = rawCentres.map(c => {
      const hostSch = lk.byCentre10[c.centreCode] || lk.all.find(s => normNameD(s.nameEn) && normNameD(s.nameEn) === normNameD(c.centreName)) || null;
      let cenCand = 0;
      const schools = (c.schools || []).map(sr => {
        totalAttached++;
        cenCand += Number(sr.count || 0);
        totalCandidates += Number(sr.count || 0);
        let mSch = lk.byDge[sr.dgeCode] || null;
        if (!mSch && sr.schoolName) {
          const nn = normNameD(sr.schoolName);
          if (nn.length >= 5) {
            mSch = lk.all.find(s => normNameD(s.nameEn) === nn) || null;
          }
        }
        if (mSch) matchedAttached++;
        else unmatchedList.push({ dgeCode: sr.dgeCode, name: sr.schoolName, centreCode: c.centreCode });

        return {
          dgeCode: sr.dgeCode,
          schoolName: sr.schoolName,
          count: Number(sr.count || 0),
          uNo: mSch ? String(mSch.uNo) : "",
          udiseNo: mSch ? String(mSch.udiseNo || "") : "",
          nameTa: mSch ? String(mSch.nameTa || mSch.nameEn || sr.schoolName) : sr.schoolName,
          block: mSch ? String(mSch.block || "") : "",
          mgmt1: mSch ? String(mSch.mgmt1 || "") : "",
          matched: Boolean(mSch)
        };
      });

      return {
        centreCode: c.centreCode,
        centreName: c.centreName,
        hostUNo: hostSch ? String(hostSch.uNo) : (schools[0] && schools[0].uNo ? schools[0].uNo : ""),
        hostNameTa: hostSch ? String(hostSch.nameTa || hostSch.nameEn || c.centreName) : c.centreName,
        block: hostSch ? String(hostSch.block || "") : (schools[0] && schools[0].block ? schools[0].block : ""),
        totalCandidates: cenCand,
        schools
      };
    });

    return {
      centres: enriched,
      stats: {
        totalCentres: enriched.length,
        totalAttached,
        matchedAttached,
        unmatchedCount: unmatchedList.length,
        totalCandidates,
        unmatchedList
      }
    };
  }

  window.openAdmin10thDcsUploadModalV1119 = function() {
    const old = document.getElementById("admDcs10ModalV1119");
    if (old) old.remove();
    window._ceosvgDcs10ParsedDraftV1119 = null;

    const modal = document.createElement("div");
    modal.id = "admDcs10ModalV1119";
    modal.style.cssText = "position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,0.74);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;";
    modal.innerHTML = `
      <div style="background:#fff;width:100%;max-width:1020px;max-height:92vh;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,0.4);display:flex;flex-direction:column;overflow:hidden;border:2px solid #ea580c;">
        <div style="background:linear-gradient(135deg,#9a3412 0%,#c2410c 55%,#ea580c 100%);color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:1.05rem;font-weight:900;">📄 10-ஆம் வகுப்பு DCS கோப்பு பதிவேற்றம் (Exam Centres &amp; Attached Schools Linker)</div>
            <div style="font-size:0.76rem;opacity:0.93;margin-top:2px;">DGE SSLC DCS PDF (Text அல்லது Scanned PDF — Auto-OCR ஆதரவுடன்) அல்லது Excel/CSV கோப்பைப் பதிவேற்றி தேர்வு மையம் &amp; இணைப்புப் பள்ளிகளை இணைக்கவும்.</div>
          </div>
          <button type="button" onclick="document.getElementById('admDcs10ModalV1119').remove()" style="background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.35);color:#fff;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>

        <div style="padding:16px 18px;overflow-y:auto;flex:1;">
          <div style="background:#fff7ed;border:2px dashed #fb923c;border-radius:12px;padding:16px;text-align:center;margin-bottom:12px;">
            <div style="font-size:0.92rem;font-weight:900;color:#9a3412;margin-bottom:6px;">📂 10th SSLC DCS PDF (எ.கா: SIVAGANGAI.pdf) அல்லது Excel (.xlsx / .csv) கோப்பைத் தேர்ந்தெடுக்கவும்</div>
            <div style="font-size:0.74rem;color:#c2410c;margin-bottom:10px;">Scanned PDF எனில் உலாவியிலேயே தானாக OCR இயங்கி அனைத்துப் பக்கங்களிலிருந்தும் Centre Code (208xxx), DGE School Code &amp; மாணவர் எண்ணிக்கை பிரித்தெடுக்கப்படும்.</div>
            <input type="file" id="admDcs10FileInputV1119" accept=".pdf,.xlsx,.xls,.csv" onchange="window.handleAdmin10thDcsFileSelectV1119(event)" style="display:inline-block;padding:8px 12px;background:#fff;border:1.5px solid #ea580c;border-radius:8px;font-weight:800;cursor:pointer;max-width:100%;">
          </div>
          <div id="admDcs10ParseStatusV1119" style="display:none;background:#eff6ff;border:1.5px solid #93c5fd;color:#1e40af;border-radius:8px;padding:10px 14px;font-weight:800;font-size:0.84rem;margin-bottom:12px;"></div>
          <div id="admDcs10PreviewAreaV1119" style="text-align:center;padding:20px;color:#64748b;font-weight:700;font-size:0.84rem;">
            கோப்பைத் தேர்ந்தெடுத்தவுடன் கண்டறியப்பட்ட தேர்வு மையங்கள் &amp; இணைப்புப் பள்ளிகளின் முன்னோட்டம் இங்கே தோன்றும்.
          </div>
        </div>

        <div style="padding:12px 18px;background:#f8fafc;border-top:1.5px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div id="admDcs10FooterProgV1119" style="font-size:0.82rem;font-weight:800;color:#9a3412;">தயார் நிலை</div>
          <div style="display:flex;gap:8px;align-items:center;">
            <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admDcs10ModalV1119').remove()" style="font-weight:800;">✕ Close</button>
            <button type="button" id="admDcs10SaveBtnV1119" class="btn btn-success btn-sm" disabled onclick="window.applyAdmin10thDcsMappingV1119()" style="font-weight:900;background:#15803d;border-color:#166534;padding:8px 18px;font-size:0.88rem;">💾 Save &amp; Link to Schools (D1 Sync)</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modal);
  };

  function renderDcs10DraftPreviewV1119(enrichedResult) {
    const prev = document.getElementById("admDcs10PreviewAreaV1119");
    const saveBtn = document.getElementById("admDcs10SaveBtnV1119");
    const foot = document.getElementById("admDcs10FooterProgV1119");
    if (!prev) return;
    const { centres, stats } = enrichedResult;
    window._ceosvgDcs10ParsedDraftV1119 = enrichedResult;

    if (!centres.length) {
      prev.innerHTML = `<div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:12px;border-radius:8px;font-weight:800;">⚠️ தேர்வு மைய விவரங்கள் எதுவும் கோப்பில் கண்டறியப்படவில்லை.</div>`;
      if (saveBtn) saveBtn.disabled = true;
      return;
    }

    const rowsHtml = centres.map((c, idx) => `
      <tr style="border-bottom:1px solid #e2e8f0;">
        <td style="padding:6px 8px;text-align:center;font-weight:800;">${idx + 1}</td>
        <td style="padding:6px 8px;text-align:center;font-weight:900;color:#c2410c;">${escD(c.centreCode)}</td>
        <td style="padding:6px 8px;font-weight:800;color:#0f294a;">${escD(c.hostNameTa)}<br><small style="color:#64748b;">${escD(c.centreName)}</small></td>
        <td style="padding:6px 8px;text-align:center;font-weight:900;color:#1d4ed8;">${c.schools.length}</td>
        <td style="padding:6px 8px;text-align:center;font-weight:900;color:#15803d;">${c.totalCandidates}</td>
        <td style="padding:6px 8px;font-size:0.75rem;">
          ${c.schools.map(s => `<div style="margin-bottom:2px;">${s.matched ? '✅' : '⚠️'} <strong>${escD(s.dgeCode)}</strong> ${s.uNo ? `(U.No:${escD(s.uNo)})` : ''} — ${escD(s.nameTa)} <strong>[${s.count}]</strong></div>`).join("")}
        </td>
      </tr>`).join("");

    prev.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:12px;text-align:left;">
        <div style="background:#fff7ed;border:1.5px solid #fdba74;border-radius:8px;padding:8px 10px;"><div style="font-size:0.72rem;font-weight:800;color:#9a3412;">🏛️ 10th தேர்வு மையங்கள்</div><div style="font-size:1.25rem;font-weight:900;color:#7c2d12;">${stats.totalCentres}</div></div>
        <div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:8px;padding:8px 10px;"><div style="font-size:0.72rem;font-weight:800;color:#166534;">🏫 பொருந்திய இணைப்புப் பள்ளிகள்</div><div style="font-size:1.25rem;font-weight:900;color:#14532d;">${stats.matchedAttached} / ${stats.totalAttached}</div></div>
        <div style="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:8px;padding:8px 10px;"><div style="font-size:0.72rem;font-weight:800;color:#1e40af;">👨‍🎓 மொத்த 10th மாணவர்கள்</div><div style="font-size:1.25rem;font-weight:900;color:#1e3a8a;">${stats.totalCandidates.toLocaleString("en-IN")}</div></div>
        <div style="background:#fef3c7;border:1.5px solid #fcd34d;border-radius:8px;padding:8px 10px;"><div style="font-size:0.72rem;font-weight:800;color:#92400e;">⚠️ பொருந்தாதவை</div><div style="font-size:1.25rem;font-weight:900;color:#b45309;">${stats.unmatchedCount}</div></div>
      </div>
      <div style="max-height:310px;overflow-y:auto;border:1.5px solid #cbd5e1;border-radius:8px;text-align:left;">
        <table style="width:100%;border-collapse:collapse;font-size:0.80rem;">
          <thead style="position:sticky;top:0;background:#0f294a;color:#fff;">
            <tr>
              <th style="padding:7px;text-align:center;">வ.எண்</th>
              <th style="padding:7px;text-align:center;">மைய எண்</th>
              <th style="padding:7px;text-align:left;">தேர்வு மையம்</th>
              <th style="padding:7px;text-align:center;">பள்ளிகள்</th>
              <th style="padding:7px;text-align:center;">மாணவர்</th>
              <th style="padding:7px;text-align:left;">இணைப்புப் பள்ளிகள் (DGE Code &amp; U.No)</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;

    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = `💾 Save & Link (${stats.totalCentres} Centres, ${stats.matchedAttached} Schools)`;
    }
    if (foot) foot.textContent = `${stats.totalCentres} தேர்வு மையங்கள் • ${stats.matchedAttached}/${stats.totalAttached} பள்ளிகள் இணைக்கத் தயார்`;
  }

  window.handleAdmin10thDcsFileSelectV1119 = async function(ev) {
    const file = ev && ev.target && ev.target.files && ev.target.files[0];
    const stEl = document.getElementById("admDcs10ParseStatusV1119");
    const prev = document.getElementById("admDcs10PreviewAreaV1119");
    if (!file) return;

    const setSt = (msg) => {
      if (stEl) { stEl.style.display = "block"; stEl.textContent = msg; }
    };

    try {
      const ext = file.name.split(".").pop().toLowerCase();
      if (ext === "xlsx" || ext === "xls" || ext === "csv") {
        setSt("⏳ Excel / CSV கோப்பு படிக்கப்படுகிறது...");
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(new Uint8Array(buf), { type: "array" });
        const mat = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "" });
        // Support clean tabular DCS Excel (Centre Code, Centre Name, DGE School Code, School Name, Count)
        const cMap = {};
        let curCode = "", curName = "";
        let hdrRow = -1, iCC = -1, iCN = -1, iDGE = -1, iSN = -1, iCnt = -1;
        for (let r = 0; r < Math.min(mat.length, 10); r++) {
          const low = (mat[r] || []).map(x => String(x || "").trim().toLowerCase());
          if (low.some(x => x.includes("dge") || x.includes("school code")) && low.some(x => x.includes("centre"))) {
            hdrRow = r;
            iCC = low.findIndex(x => x.includes("centre") && x.includes("code"));
            iCN = low.findIndex(x => x.includes("centre") && x.includes("name"));
            iDGE = low.findIndex(x => x.includes("dge") || x.includes("school code"));
            iSN = low.findIndex(x => x.includes("school") && x.includes("name"));
            iCnt = low.findIndex(x => x.includes("count") || x.includes("மாணவர்"));
            break;
          }
        }
        mat.forEach((row, rIdx) => {
          if (hdrRow !== -1 && rIdx <= hdrRow) return;
          if (hdrRow !== -1 && iCC !== -1 && iDGE !== -1) {
            const c6 = String(row[iCC] || "").trim().replace(/[^0-9]/g, "");
            const cname = iCN !== -1 ? String(row[iCN] || "").trim() : ("Centre " + c6);
            const dge = String(row[iDGE] || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "");
            const sname = iSN !== -1 ? String(row[iSN] || "").trim() : "";
            const cnt = iCnt !== -1 ? (parseInt(String(row[iCnt] || "0"), 10) || 0) : 0;
            if (!c6 || !dge) return;
            if (!cMap[c6]) cMap[c6] = { centreCode: c6, centreName: cname || ("Centre " + c6), schools: [] };
            if (!cMap[c6].schools.some(s => s.dgeCode === dge)) {
              cMap[c6].schools.push({ dgeCode: dge, schoolName: sname, count: cnt });
            }
            return;
          }
          const joined = row.map(x => String(x || "").trim()).join(" ");
          const mC = joined.match(/Centre\s*Code\s*[:\-]?\s*(\d{6})\s*Centre\s*Name\s*[:\-]?\s*(.+)/i);
          if (mC) { curCode = mC[1]; curName = mC[2].trim(); if (!cMap[curCode]) cMap[curCode] = { centreCode: curCode, centreName: curName, schools: [] }; return; }
          const mD = joined.match(/\b(208[A-Z]{4}\d{4})\b/i);
          if (mD) {
            const c6 = (joined.match(/\b(208\d{3})\b/) || [])[1] || curCode;
            if (!c6) return;
            if (!cMap[c6]) cMap[c6] = { centreCode: c6, centreName: curName || ("Centre " + c6), schools: [] };
            const nums = row.map(x => parseInt(String(x || "").trim(), 10)).filter(n => !isNaN(n) && n > 0 && n < 2000);
            const cnt = nums.length ? nums[nums.length - 1] : 0;
            const dge = mD[1].toUpperCase();
            if (!cMap[c6].schools.some(s => s.dgeCode === dge)) {
              cMap[c6].schools.push({ dgeCode: dge, schoolName: String(row[4] || row[3] || row[2] || "").trim(), count: cnt });
            }
          }
        });
        const enriched = enrichCentresWithPortalSchoolsV1119(Object.values(cMap));
        setSt(`✅ Excel கோப்பு படிக்கப்பட்டது — ${enriched.stats.totalCentres} மையங்கள், ${enriched.stats.matchedAttached} பள்ளிகள் பொருந்தின!`);
        renderDcs10DraftPreviewV1119(enriched);
        return;
      }

      // v11.30: Bulletproof Blob-Worker PDF Text + Scanned PDF OCR Engine
      const ocrResult = await window.extractTextFromPdfWithBulletproofOcrV1130(file, setSt);
      const combinedText = ocrResult.text || "";
      const numPages = ocrResult.numPages || 1;
      const parsedCentres = parseDcsTextToCentresV1119(combinedText);
      const enriched = enrichCentresWithPortalSchoolsV1119(parsedCentres);
      setSt(`✅ ${numPages} பக்கங்களும் படிக்கப்பட்டன — ${enriched.stats.totalCentres} தேர்வு மையங்கள், ${enriched.stats.matchedAttached}/${enriched.stats.totalAttached} இணைப்புப் பள்ளிகள் கண்டறியப்பட்டன!`);
      renderDcs10DraftPreviewV1119(enriched);
    } catch (err) {
      if (prev) prev.innerHTML = `<div style="background:#fef2f2;border:1px solid #fecaca;color:#991b1b;padding:12px;border-radius:8px;font-weight:800;">⚠️ கோப்பைப் படிப்பதில் பிழை: ${escD((err && err.message) ? err.message : (typeof err === "string" ? err : "உலாவி OCR Worker தடைசெய்யப்பட்டுள்ளது — தயவுசெய்து Excel (.xlsx) கோப்பைப் பதிவேற்றவும்."))}</div>`;
    }
  };

  window.applyAdmin10thDcsMappingV1119 = async function() {
    const draft = window._ceosvgDcs10ParsedDraftV1119;
    if (!draft || !draft.centres || !draft.centres.length) return;
    const btn = document.getElementById("admDcs10SaveBtnV1119");
    const foot = document.getElementById("admDcs10FooterProgV1119");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ D1-இல் சேமிக்கப்படுகிறது..."; }

    const nowIso = new Date().toISOString();
    const payload = {
      updatedAt: nowIso,
      centres: draft.centres,
      stats: draft.stats
    };
    window._ceosvgDcs10LiveDataV1119 = payload;

    // 1. Save master DCS mapping to D1 (ceosvg_live/stores/CEOSVG_DCS_10TH_MAPPING_V1)
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        await fetch(buildFirebaseEndpoint(DCS10_CLOUD_PATH), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
      }
    } catch (e) {}

    // 2. Update CEOSVG_EXAM_CENTRES_10 store
    const centres10List = draft.centres.map((c, idx) => ({
      sn: idx + 1,
      uNo: c.hostUNo || "",
      centreNo: c.centreCode,
      block: c.block || "-",
      centreName: c.centreName,
      nameTa: c.hostNameTa || c.centreName,
      attachedCount: c.schools.length,
      totalCandidates: c.totalCandidates
    }));
    if (typeof safeSetStorage === "function") {
      safeSetStorage("CEOSVG_EXAM_CENTRES_10", centres10List, true);
    }
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EXAM_CENTRES_10"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(centres10List)
        });
      }
    } catch (e) {}

    // 3. Link every matched school in schoolExtraDataStore + Cloudflare D1 (ceosvg_live/school_extra/{uNo})
    const schoolUpdates = [];
    draft.centres.forEach(c => {
      c.schools.forEach(sr => {
        if (!sr.matched || !sr.uNo) return;
        const isHost = (sr.uNo === c.hostUNo);
        const linkObj = {
          attachedCentre10Code: c.centreCode,
          attachedCentre10Name: c.hostNameTa || c.centreName,
          dcs10Count: Number(sr.count || 0),
          is10thCentreHost: isHost,
          updatedAt: nowIso
        };
        const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(sr.uNo) : (schoolExtraDataStore[sr.uNo] = schoolExtraDataStore[sr.uNo] || {});
        ext.dcs10Link = linkObj;
        if (isHost) {
          ext.centre10 = c.centreCode;
          ext.isExamCentre = true;
        }
        schoolUpdates.push({ uNo: sr.uNo, linkObj, isHost, centreCode: c.centreCode });
      });
    });
    if (typeof safeSetStorage === "function") {
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }

    let okCnt = 0;
    for (let i = 0; i < schoolUpdates.length; i += 10) {
      const chunk = schoolUpdates.slice(i, i + 10);
      await Promise.all(chunk.map(async (u) => {
        try {
          if (typeof buildFirebaseEndpoint !== "function") return;
          const url = buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(u.uNo));
          let remoteObj = {};
          try {
            const gr = await fetch(url, { method: "GET", cache: "no-store" });
            if (gr && gr.ok) {
              const p = await gr.json();
              if (p && typeof p === "object") remoteObj = p;
            }
          } catch (e) {}
          const merged = Object.assign({}, remoteObj, { uNo: u.uNo, dcs10Link: u.linkObj });
          if (u.isHost) { merged.centre10 = u.centreCode; merged.isExamCentre = true; }
          const pr = await fetch(url, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(merged)
          });
          if (pr && pr.ok) okCnt++;
        } catch (e) {}
      }));
      if (foot) foot.textContent = `⏳ ${Math.min(i + 10, schoolUpdates.length)} / ${schoolUpdates.length} பள்ளிகள் D1-இல் இணைக்கப்படுகின்றன...`;
    }

    window.renderAdmin10thDcsMappingPanelV1119();
    if (typeof getEffectiveExamCentres10List === "function") getEffectiveExamCentres10List();
    if (btn) { btn.disabled = false; btn.textContent = `✅ நிறைவடைந்தது (${okCnt}/${schoolUpdates.length})`; }
    if (foot) foot.innerHTML = `<span style="color:#15803d;">✅ ${draft.centres.length} தேர்வு மையங்கள் &amp; ${okCnt} இணைப்புப் பள்ளிகள் D1-இல் சேமிக்கப்பட்டன!</span>`;
    if (typeof showToast === "function") showToast(`✅ ${draft.centres.length} 10th தேர்வு மையங்கள் மற்றும் ${okCnt} இணைப்புப் பள்ளிகள் D1-இல் இணைக்கப்பட்டன!`, "#15803d");
  };

  window.loadAdmin10thDcsMappingFromD1V1119 = async function(showNotify) {
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const res = await fetch(buildFirebaseEndpoint(DCS10_CLOUD_PATH), { method: "GET", cache: "no-store" });
        if (res && res.ok) {
          const data = await res.json().catch(() => null);
          if (data && Array.isArray(data.centres)) {
            window._ceosvgDcs10LiveDataV1119 = data;
            if (showNotify && typeof showToast === "function") {
              showToast(`✅ ${data.centres.length} 10th தேர்வு மையங்கள் D1-இலிருந்து புதுப்பிக்கப்பட்டன!`, "#15803d");
            }
          }
        }
      }
    } catch (e) {}
    window.renderAdmin10thDcsMappingPanelV1119();
  };

  window.renderAdmin10thDcsMappingPanelV1119 = function() {
    const body = document.getElementById("admDcs10BodyV1119");
    const meta = document.getElementById("admDcs10SummaryMetaV1119");
    if (!body) return;
    const data = window._ceosvgDcs10LiveDataV1119;
    if (!data || !Array.isArray(data.centres) || data.centres.length === 0) {
      body.innerHTML = `<div style="padding:14px;color:#64748b;font-weight:700;">இன்னும் 10th DCS கோப்பு பதிவேற்றப்படவில்லை. மேலே உள்ள <strong>📄 DCS PDF / Excel பதிவேற்று</strong> பொத்தானைக் கிளிக் செய்து <code>SIVAGANGAI.pdf</code> கோப்பைப் பதிவேற்றவும்.</div>`;
      return;
    }

    const q = (document.getElementById("admDcs10SearchInpV1119")?.value || "").trim().toLowerCase();
    const filtered = data.centres.filter(c => {
      if (!q) return true;
      const hay = `${c.centreCode} ${c.centreName} ${c.hostNameTa} ${c.block} ${(c.schools || []).map(s => `${s.dgeCode} ${s.uNo} ${s.nameTa} ${s.schoolName}`).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    if (meta && data.stats) {
      meta.innerHTML = `✅ மொத்த 10th தேர்வு மையங்கள்: <strong>${data.stats.totalCentres}</strong> • இணைப்புப் பள்ளிகள்: <strong>${data.stats.matchedAttached} / ${data.stats.totalAttached}</strong> • மொத்த மாணவர்கள்: <strong>${Number(data.stats.totalCandidates || 0).toLocaleString("en-IN")}</strong>`;
    }

    const trHtml = filtered.map((c, i) => `
      <tr style="border-bottom:1px solid #e2e8f0;">
        <td style="padding:6px 8px;text-align:center;font-weight:800;">${i + 1}</td>
        <td style="padding:6px 8px;text-align:center;font-weight:900;color:#c2410c;">${escD(c.centreCode)}</td>
        <td style="padding:6px 8px;font-weight:800;color:#0f294a;">${escD(c.hostNameTa)}<br><small style="color:#0369a1;">${escD(typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(c.block) : c.block)}${c.hostUNo ? ` • U.No: ${escD(c.hostUNo)}` : ""}</small></td>
        <td style="padding:6px 8px;text-align:center;font-weight:900;color:#1d4ed8;">${(c.schools || []).length}</td>
        <td style="padding:6px 8px;text-align:center;font-weight:900;color:#15803d;">${c.totalCandidates || 0}</td>
        <td style="padding:6px 8px;font-size:0.75rem;text-align:left;">
          ${(c.schools || []).map(s => `<div>${s.matched ? '✅' : '⚠️'} <strong>${escD(s.dgeCode)}</strong> ${s.uNo ? `(U.No:${escD(s.uNo)})` : ''} — ${escD(s.nameTa)} <strong>[${s.count}]</strong></div>`).join("")}
        </td>
      </tr>`).join("");

    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
        <input type="text" id="admDcs10SearchInpV1119" class="form-control" value="${escD(q)}" placeholder="🔍 மைய எண் (208001) / DGE Code / பள்ளிப் பெயர் / U.NO தேடுக..." oninput="window.renderAdmin10thDcsMappingPanelV1119()" style="max-width:420px;font-size:0.82rem;font-weight:700;">
        <span style="font-size:0.78rem;font-weight:800;color:#475569;">காட்சிப்படுத்தப்படும் மையங்கள்: ${filtered.length} / ${data.centres.length}</span>
      </div>
      <div style="max-height:360px;overflow-y:auto;border:1px solid #cbd5e1;border-radius:8px;text-align:left;">
        <table class="data-table" style="margin:0;font-size:0.80rem;">
          <thead style="position:sticky;top:0;background:#0f294a;color:#fff;">
            <tr>
              <th style="width:42px;text-align:center;">வ.எண்</th>
              <th style="width:82px;text-align:center;">மைய எண்</th>
              <th style="min-width:210px;">10th தேர்வு மையம் &amp; ஒன்றியம்</th>
              <th style="width:70px;text-align:center;">பள்ளிகள்</th>
              <th style="width:75px;text-align:center;">மாணவர்</th>
              <th>இணைப்புப் பள்ளிகள் (DGE Code, U.No &amp; எண்ணிக்கை)</th>
            </tr>
          </thead>
          <tbody>${trHtml}</tbody>
        </table>
      </div>`;
  };

  window.exportAdmin10thDcsCsvV1119 = function() {
    const data = window._ceosvgDcs10LiveDataV1119;
    if (!data || !Array.isArray(data.centres) || !data.centres.length) {
      if (typeof showToast === "function") showToast("⚠️ முதலில் 10th DCS கோப்பைப் பதிவேற்றவும்.", "#d97706");
      return;
    }
    let csv = "\uFEFFவ.எண்,மைய எண் (Centre Code),தேர்வு மையம் (Centre Name),ஒன்றியம் (Block),இணைப்புப் பள்ளி U.NO,UDISE Code,DGE School Code,இணைப்புப் பள்ளிப் பெயர்,10th மாணவர் எண்ணிக்கை\n";
    let sn = 1;
    const esc = (v) => String(v || "").replace(/"/g, '""');
    data.centres.forEach(c => {
      const blk = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(c.block) : c.block;
      (c.schools || []).forEach(s => {
        csv += `${sn++},"${esc(c.centreCode)}","${esc(c.hostNameTa || c.centreName)}","${esc(blk)}","${esc(s.uNo)}","${esc(s.udiseNo)}","${esc(s.dgeCode)}","${esc(s.nameTa || s.schoolName)}",${Number(s.count || 0)}\n`;
      });
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CEO_Sivagangai_10th_DCS_Centres_Mapping_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  window.printAdmin10thDcsReportV1119 = function() {
    const data = window._ceosvgDcs10LiveDataV1119;
    const area = document.getElementById("printReportArea");
    if (!area || !data || !Array.isArray(data.centres) || !data.centres.length) return;
    const rowsHtml = data.centres.map((c, i) => `
      <tr>
        <td style="text-align:center;">${i + 1}</td>
        <td style="text-align:center;"><strong>${escD(c.centreCode)}</strong></td>
        <td><strong>${escD(c.hostNameTa || c.centreName)}</strong></td>
        <td style="text-align:center;">${(c.schools || []).length}</td>
        <td style="text-align:center;"><strong>${c.totalCandidates || 0}</strong></td>
        <td style="font-size:0.72rem;">${(c.schools || []).map(s => `${escD(s.dgeCode)} ${s.uNo ? '('+escD(s.uNo)+')' : ''} - ${escD(s.nameTa)} [${s.count}]`).join("<br>")}</td>
      </tr>`).join("");
    area.innerHTML = `
      <div style="padding:12px;font-family:'Mukta Malar',sans-serif;color:#000;">
        <div style="text-align:center;border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:10px;">
          <h2 style="margin:0;">பள்ளிக்கல்வித்துறை – முதன்மைக் கல்வி அலுவலகம், சிவகங்கை</h2>
          <h3 style="margin:4px 0;">🏛️ 10-ஆம் வகுப்பு பொதுத்தேர்வு மையங்கள் &amp; இணைப்புப் பள்ளிகள் பட்டியல் (SSLC DCS)</h3>
          <div style="font-size:0.82rem;">மையங்கள்: <strong>${data.centres.length}</strong> | மாணவர்கள்: <strong>${Number(data.stats?.totalCandidates || 0).toLocaleString("en-IN")}</strong></div>
        </div>
        <table border="1" cellpadding="4" style="width:100%;border-collapse:collapse;font-size:0.75rem;">
          <thead><tr style="background:#e2e8f0;"><th>வ.எண்</th><th>மைய எண்</th><th>தேர்வு மையம்</th><th>பள்ளிகள்</th><th>மாணவர்</th><th>இணைப்புப் பள்ளிகள்</th></tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;
    window.print();
  };

  // [v11.47] Managed by event-driven initCeosvgD1HydrationCoordinatorV1147
})();


// ============================================================================
// v11.22: 10th DCS LIVE STRENGTH, ADD/EDIT/MOVE CENTRES & SCHOOL PORTAL BANNER
// ============================================================================
(function() {
  const DCS10_CLOUD_PATH = "ceosvg_live/stores/CEOSVG_DCS_10TH_MAPPING_V1";

  function esc21(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getLive10thCountForSchoolV1121(uNo, fallbackCount) {
    const cleanUNo = String(uNo || "").trim();
    if (cleanUNo && typeof getSchoolFixedPortal10And12Strength === "function") {
      try {
        const st = getSchoolFixedPortal10And12Strength(cleanUNo);
        if (st && st.sslc && Number(st.sslc.grand || 0) > 0) {
          return Number(st.sslc.grand);
        }
      } catch (e) {}
    }
    return Number(fallbackCount || 0);
  }

  function recomputeDcs10LiveTotalsV1121(data) {
    if (!data || !Array.isArray(data.centres)) return data;
    let totalAttached = 0, matchedAttached = 0, totalCandidates = 0;
    data.centres.forEach(c => {
      let cTot = 0;
      (c.schools || []).forEach(s => {
        totalAttached++;
        if (s.matched || s.uNo) matchedAttached++;
        const liveCnt = getLive10thCountForSchoolV1121(s.uNo, s.count);
        s.liveCount = liveCnt;
        cTot += liveCnt;
        totalCandidates += liveCnt;
      });
      c.totalCandidates = cTot;
    });
    data.stats = Object.assign({}, data.stats || {}, {
      totalCentres: data.centres.length,
      totalAttached,
      matchedAttached,
      unmatchedCount: Math.max(0, totalAttached - matchedAttached),
      totalCandidates
    });
    return data;
  }

  async function persistDcs10DataAndSchoolsV1121(affectedUNos) {
    const data = window._ceosvgDcs10LiveDataV1119;
    if (!data || !Array.isArray(data.centres)) return false;
    recomputeDcs10LiveTotalsV1121(data);
    data.updatedAt = new Date().toISOString();

    // 1. Save master DCS mapping to D1
    let ok = false;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(DCS10_CLOUD_PATH), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });
        ok = Boolean(r && r.ok);
      }
    } catch (e) {}

    // 2. Sync CEOSVG_EXAM_CENTRES_10
    const c10List = data.centres.map((c, idx) => ({
      sn: idx + 1,
      uNo: c.hostUNo || "",
      centreNo: c.centreCode,
      block: c.block || "-",
      centreName: c.centreName,
      nameTa: c.hostNameTa || c.centreName,
      attachedCount: (c.schools || []).length,
      totalCandidates: c.totalCandidates || 0
    }));
    if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_EXAM_CENTRES_10", c10List, true);
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EXAM_CENTRES_10"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(c10List)
        });
      }
    } catch (e) {}

    // 3. Sync affected schools' dcs10Link in schoolExtraDataStore & D1
    const uNoSet = new Set((affectedUNos || []).map(x => String(x || "").trim()).filter(Boolean));
    if (uNoSet.size > 0) {
      const linkByUNo = {};
      data.centres.forEach(c => {
        (c.schools || []).forEach(s => {
          const u = String(s.uNo || "").trim();
          if (u && uNoSet.has(u)) {
            linkByUNo[u] = {
              attachedCentre10Code: c.centreCode,
              attachedCentre10Name: c.hostNameTa || c.centreName,
              dcs10Count: Number(s.liveCount != null ? s.liveCount : (s.count || 0)),
              is10thCentreHost: (u === String(c.hostUNo || "").trim()),
              updatedAt: data.updatedAt
            };
          }
        });
      });

      await Promise.all(Array.from(uNoSet).map(async (uNo) => {
        const newLink = linkByUNo[uNo] || null;
        const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] = schoolExtraDataStore[uNo] || {});
        if (newLink) {
          ext.dcs10Link = newLink;
          if (newLink.is10thCentreHost) { ext.centre10 = newLink.attachedCentre10Code; ext.isExamCentre = true; }
        } else {
          delete ext.dcs10Link;
        }
        try {
          if (typeof buildFirebaseEndpoint !== "function") return;
          const url = buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo));
          let rem = {};
          try {
            const gr = await fetch(url, { method: "GET", cache: "no-store" });
            if (gr && gr.ok) { const p = await gr.json(); if (p && typeof p === "object") rem = p; }
          } catch (e) {}
          const merged = Object.assign({}, rem, { uNo: uNo, dcs10Link: newLink });
          if (newLink && newLink.is10thCentreHost) { merged.centre10 = newLink.attachedCentre10Code; merged.isExamCentre = true; }
          await fetch(url, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(merged) });
        } catch (e) {}
      }));
      if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }

    if (typeof getEffectiveExamCentres10List === "function") getEffectiveExamCentres10List();
    window.renderAdmin10thDcsMappingPanelV1119();
    window.renderSchool10thExamCentreBannerV1121();
    return ok;
  }

  // Override renderAdmin10thDcsMappingPanelV1119 to use LIVE 10th counts + Edit / Add / Move / Remove controls!
  window.renderAdmin10thDcsMappingPanelV1119 = function() {
    const body = document.getElementById("admDcs10BodyV1119");
    const meta = document.getElementById("admDcs10SummaryMetaV1119");
    if (!body) return;
    const data = window._ceosvgDcs10LiveDataV1119;
    if (!data || !Array.isArray(data.centres) || data.centres.length === 0) {
      body.innerHTML = `<div style="padding:14px;color:#64748b;font-weight:700;">இன்னும் 10th DCS கோப்பு பதிவேற்றப்படவில்லை. <strong>📄 DCS PDF / Excel பதிவேற்று</strong> அல்லது <strong>➕ புதிய 10th மையம் சேர்</strong> பொத்தானைப் பயன்படுத்தவும்.</div>`;
      return;
    }

    recomputeDcs10LiveTotalsV1121(data);

    const q = (document.getElementById("admDcs10SearchInpV1119")?.value || "").trim().toLowerCase();
    const filtered = data.centres.filter(c => {
      if (!q) return true;
      const hay = `${c.centreCode} ${c.centreName} ${c.hostNameTa} ${c.block} ${(c.schools || []).map(s => `${s.dgeCode} ${s.uNo} ${s.nameTa} ${s.schoolName}`).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });

    if (meta && data.stats) {
      meta.innerHTML = `✅ மொத்த 10th தேர்வு மையங்கள்: <strong>${data.stats.totalCentres}</strong> • இணைப்புப் பள்ளிகள்: <strong>${data.stats.matchedAttached} / ${data.stats.totalAttached}</strong> • நடப்பு ஆண்டு 10th மாணவர்கள் (Live Portal): <strong style="color:#15803d;">${Number(data.stats.totalCandidates || 0).toLocaleString("en-IN")}</strong>`;
    }

    const trHtml = filtered.map((c, i) => {
      const blkTa = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(c.block) : c.block;
      const schRows = (c.schools || []).map((s, sIdx) => {
        const liveCnt = Number(s.liveCount != null ? s.liveCount : (s.count || 0));
        return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:3px 0;border-bottom:1px dashed #e2e8f0;">
          <div style="min-width:0;flex:1;">
            ${s.matched || s.uNo ? '✅' : '⚠️'} <strong>${esc21(s.dgeCode || '-')}</strong> ${s.uNo ? `<span style="color:#1d4ed8;font-weight:800;">(U.No:${esc21(s.uNo)})</span>` : ''} — ${esc21(s.nameTa || s.schoolName)}
            <span style="background:#dcfce7;color:#166534;padding:1px 6px;border-radius:999px;font-weight:900;font-size:0.72rem;margin-left:4px;">${liveCnt}</span>
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;">
            <button type="button" onclick="window.openMoveSchoolDcs10ModalV1121('${esc21(c.centreCode)}', ${sIdx})" style="padding:2px 7px;font-size:0.70rem;font-weight:900;border-radius:5px;border:1px solid #38bdf8;background:#f0f9ff;color:#0369a1;cursor:pointer;" title="வேறு தேர்வு மையத்திற்கு மாற்று (Move)">⇄ Move</button>
            <button type="button" onclick="window.removeSchoolFromDcs10CentreV1121('${esc21(c.centreCode)}', ${sIdx})" style="padding:2px 6px;font-size:0.70rem;font-weight:900;border-radius:5px;border:1px solid #fca5a5;background:#fef2f2;color:#dc2626;cursor:pointer;" title="மையத்திலிருந்து நீக்கு">✕</button>
          </div>
        </div>`;
      }).join("");

      return `
      <tr style="border-bottom:1.5px solid #cbd5e1;">
        <td style="padding:6px 8px;text-align:center;font-weight:800;">${i + 1}</td>
        <td style="padding:6px 8px;text-align:center;">
          <div style="font-weight:900;color:#c2410c;font-size:0.92rem;">${esc21(c.centreCode)}</div>
          <div style="margin-top:4px;display:flex;gap:3px;justify-content:center;flex-wrap:wrap;">
            <button type="button" onclick="window.openEdit10thCentreModalV1121('${esc21(c.centreCode)}')" style="padding:2px 6px;font-size:0.68rem;font-weight:800;border:1px solid #cbd5e1;border-radius:4px;background:#fff;cursor:pointer;" title="மையம் திருத்து">✏️</button>
            <button type="button" onclick="window.openAttachSchoolToDcs10ModalV1121('${esc21(c.centreCode)}')" style="padding:2px 6px;font-size:0.68rem;font-weight:800;border:1px solid #86efac;border-radius:4px;background:#f0fdf4;color:#15803d;cursor:pointer;" title="இணைப்புப் பள்ளி சேர்">➕ பள்ளி</button>
          </div>
        </td>
        <td style="padding:6px 8px;font-weight:800;color:#0f294a;">
          ${esc21(c.hostNameTa || c.centreName)}
          <div style="font-size:0.71rem;color:#0369a1;font-weight:700;">${esc21(blkTa)}${c.hostUNo ? ` • U.No: ${esc21(c.hostUNo)}` : ""}</div>
        </td>
        <td style="padding:6px 8px;text-align:center;font-weight:900;color:#1d4ed8;">${(c.schools || []).length}</td>
        <td style="padding:6px 8px;text-align:center;font-weight:900;color:#15803d;font-size:0.92rem;">${c.totalCandidates || 0}</td>
        <td style="padding:6px 8px;font-size:0.75rem;text-align:left;">${schRows || '<span style="color:#94a3b8;">இணைப்புப் பள்ளிகள் இல்லை</span>'}</td>
      </tr>`;
    }).join("");

    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
        <input type="text" id="admDcs10SearchInpV1119" class="form-control" value="${esc21(q)}" placeholder="🔍 மைய எண் (208001) / DGE Code / பள்ளிப் பெயர் / U.NO தேடுக..." oninput="window.renderAdmin10thDcsMappingPanelV1119()" style="max-width:420px;font-size:0.82rem;font-weight:700;">
        <span style="font-size:0.78rem;font-weight:800;color:#475569;">காட்சிப்படுத்தப்படும் மையங்கள்: ${filtered.length} / ${data.centres.length}</span>
      </div>
      <div style="max-height:420px;overflow-y:auto;border:1px solid #cbd5e1;border-radius:8px;text-align:left;">
        <table class="data-table" style="margin:0;font-size:0.80rem;">
          <thead style="position:sticky;top:0;background:#0f294a;color:#fff;">
            <tr>
              <th style="width:40px;text-align:center;">வ.எண்</th>
              <th style="width:96px;text-align:center;">மைய எண்</th>
              <th style="min-width:200px;">10th தேர்வு மையம் &amp; ஒன்றியம்</th>
              <th style="width:62px;text-align:center;">பள்ளிகள்</th>
              <th style="width:74px;text-align:center;">10th மாணவர் (Live)</th>
              <th>இணைப்புப் பள்ளிகள் (Live 10th எண்ணிக்கை &amp; Move)</th>
            </tr>
          </thead>
          <tbody>${trHtml}</tbody>
        </table>
      </div>`;
  };

  // Override CSV export to use LIVE 10th student count
  window.exportAdmin10thDcsCsvV1119 = function() {
    const data = window._ceosvgDcs10LiveDataV1119;
    if (!data || !Array.isArray(data.centres) || !data.centres.length) {
      if (typeof showToast === "function") showToast("⚠️ முதலில் 10th DCS கோப்பைப் பதிவேற்றவும்.", "#d97706");
      return;
    }
    recomputeDcs10LiveTotalsV1121(data);
    let csv = "\uFEFFவ.எண்,மைய எண் (Centre Code),தேர்வு மையம் (Centre Name),ஒன்றியம் (Block),இணைப்புப் பள்ளி U.NO,UDISE Code,DGE School Code,இணைப்புப் பள்ளிப் பெயர்,நடப்பு ஆண்டு 10th மாணவர் எண்ணிக்கை\n";
    let sn = 1;
    const esc = (v) => String(v || "").replace(/"/g, '""');
    data.centres.forEach(c => {
      const blk = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(c.block) : c.block;
      (c.schools || []).forEach(s => {
        csv += `${sn++},"${esc(c.centreCode)}","${esc(c.hostNameTa || c.centreName)}","${esc(blk)}","${esc(s.uNo)}","${esc(s.udiseNo)}","${esc(s.dgeCode)}","${esc(s.nameTa || s.schoolName)}",${Number(s.liveCount != null ? s.liveCount : (s.count || 0))}\n`;
      });
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CEO_Sivagangai_10th_Exam_Centres_Live_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // 1. MOVE SCHOOL FROM ONE CENTRE TO ANOTHER
  window.openMoveSchoolDcs10ModalV1121 = function(fromCentreCode, schoolIdx) {
    const data = window._ceosvgDcs10LiveDataV1119;
    if (!data || !Array.isArray(data.centres)) return;
    const fromCen = data.centres.find(c => String(c.centreCode) === String(fromCentreCode));
    if (!fromCen || !fromCen.schools || !fromCen.schools[schoolIdx]) return;
    const sch = fromCen.schools[schoolIdx];

    const old = document.getElementById("admDcs10ActionModalV1121");
    if (old) old.remove();

    const opts = data.centres
      .filter(c => String(c.centreCode) !== String(fromCentreCode))
      .map(c => `<option value="${esc21(c.centreCode)}">${esc21(c.centreCode)} — ${esc21(c.hostNameTa || c.centreName)} (${(c.schools||[]).length} பள்ளிகள், ${c.totalCandidates||0} மாணவர்)</option>`)
      .join("");

    const m = document.createElement("div");
    m.id = "admDcs10ActionModalV1121";
    m.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:14px;";
    m.innerHTML = `
      <div style="background:#fff;width:100%;max-width:560px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);border:2px solid #0284c7;">
        <div style="background:#0369a1;color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
          <div style="font-weight:900;font-size:0.98rem;">⇄ பள்ளியை வேறு 10th தேர்வு மையத்திற்கு மாற்றுக (Move School)</div>
          <button type="button" onclick="document.getElementById('admDcs10ActionModalV1121').remove()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;border-radius:6px;padding:4px 10px;font-weight:900;cursor:pointer;">✕</button>
        </div>
        <div style="padding:16px;">
          <div style="background:#f0f9ff;border:1px solid #bae6fd;border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:0.84rem;">
            <div><strong>பள்ளி:</strong> ${esc21(sch.nameTa || sch.schoolName)} (${esc21(sch.dgeCode)} ${sch.uNo ? '• U.No:' + esc21(sch.uNo) : ''})</div>
            <div style="margin-top:4px;"><strong>தற்போதைய மையம்:</strong> <span style="color:#c2410c;font-weight:900;">${esc21(fromCen.centreCode)}</span> — ${esc21(fromCen.hostNameTa || fromCen.centreName)}</div>
            <div style="margin-top:4px;"><strong>நடப்பு 10th மாணவர்:</strong> <strong style="color:#15803d;">${Number(sch.liveCount != null ? sch.liveCount : (sch.count || 0))}</strong></div>
          </div>
          <label class="form-label" style="font-weight:800;color:#0f294a;">புதிய தேர்வு மையத்தைத் தேர்ந்தெடுக்கவும் (Target Exam Centre):</label>
          <select id="admDcs10MoveTargetSelV1121" class="form-control" style="font-weight:800;margin-bottom:14px;">${opts}</select>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admDcs10ActionModalV1121').remove()">✕ Cancel</button>
            <button type="button" id="admDcs10MoveConfirmBtnV1121" class="btn btn-primary btn-sm" onclick="window.confirmMoveSchoolDcs10V1121('${esc21(fromCentreCode)}', ${schoolIdx})" style="background:#0284c7;border:none;font-weight:900;">⇄ Move &amp; Sync D1</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(m);
  };

  window.confirmMoveSchoolDcs10V1121 = async function(fromCentreCode, schoolIdx) {
    const data = window._ceosvgDcs10LiveDataV1119;
    const targetCode = document.getElementById("admDcs10MoveTargetSelV1121")?.value;
    if (!data || !targetCode) return;
    const fromCen = data.centres.find(c => String(c.centreCode) === String(fromCentreCode));
    const toCen = data.centres.find(c => String(c.centreCode) === String(targetCode));
    if (!fromCen || !toCen || !fromCen.schools[schoolIdx]) return;

    const btn = document.getElementById("admDcs10MoveConfirmBtnV1121");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ நகர்த்தப்படுகிறது..."; }

    const [moved] = fromCen.schools.splice(schoolIdx, 1);
    toCen.schools.push(moved);
    await persistDcs10DataAndSchoolsV1121([moved.uNo]);
    const m = document.getElementById("admDcs10ActionModalV1121");
    if (m) m.remove();
    if (typeof showToast === "function") showToast(`✅ ${moved.nameTa || moved.schoolName} பள்ளி ${targetCode} தேர்வு மையத்திற்கு மாற்றப்பட்டு D1-இல் சேமிக்கப்பட்டது!`, "#15803d");
  };

  // 2. REMOVE SCHOOL FROM CENTRE
  window.removeSchoolFromDcs10CentreV1121 = async function(centreCode, schoolIdx) {
    const data = window._ceosvgDcs10LiveDataV1119;
    if (!data) return;
    const cen = data.centres.find(c => String(c.centreCode) === String(centreCode));
    if (!cen || !cen.schools || !cen.schools[schoolIdx]) return;
    const sch = cen.schools[schoolIdx];
    if (!confirm(`"${sch.nameTa || sch.schoolName}" பள்ளியை ${centreCode} மையத்திலிருந்து நீக்கவா?`)) return;
    cen.schools.splice(schoolIdx, 1);
    await persistDcs10DataAndSchoolsV1121([sch.uNo]);
    if (typeof showToast === "function") showToast(`✅ பள்ளி நீக்கப்பட்டு D1-இல் புதுப்பிக்கப்பட்டது.`, "#0284c7");
  };

  // 3. ATTACH A SCHOOL TO AN EXISTING CENTRE
  window.openAttachSchoolToDcs10ModalV1121 = function(centreCode) {
    const data = window._ceosvgDcs10LiveDataV1119;
    if (!data) return;
    const cen = data.centres.find(c => String(c.centreCode) === String(centreCode));
    if (!cen) return;
    const old = document.getElementById("admDcs10ActionModalV1121");
    if (old) old.remove();

    const sortedSchools = [...(Array.isArray(masterSchools) ? masterSchools : [])].sort((a, b) => Number(a.uNo || 0) - Number(b.uNo || 0));
    const opts = sortedSchools.map(s => `<option value="${esc21(s.uNo)}">[${esc21(s.uNo)}] ${esc21(s.nameTa || s.nameEn)} (${esc21(s.dgeNo || s.udiseNo || '')})</option>`).join("");

    const m = document.createElement("div");
    m.id = "admDcs10ActionModalV1121";
    m.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:14px;";
    m.innerHTML = `
      <div style="background:#fff;width:100%;max-width:560px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);border:2px solid #16a34a;">
        <div style="background:#15803d;color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
          <div style="font-weight:900;font-size:0.96rem;">➕ ${esc21(centreCode)} மையத்தில் இணைப்புப் பள்ளி சேர்</div>
          <button type="button" onclick="document.getElementById('admDcs10ActionModalV1121').remove()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;border-radius:6px;padding:4px 10px;font-weight:900;cursor:pointer;">✕</button>
        </div>
        <div style="padding:16px;">
          <label class="form-label" style="font-weight:800;">பள்ளியைத் தேர்ந்தெடுக்கவும்:</label>
          <select id="admDcs10AttachSchSelV1121" class="form-control" style="font-weight:800;margin-bottom:14px;">${opts}</select>
          <div style="display:flex;justify-content:flex-end;gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admDcs10ActionModalV1121').remove()">✕ Cancel</button>
            <button type="button" class="btn btn-success btn-sm" onclick="window.confirmAttachSchoolToDcs10V1121('${esc21(centreCode)}')" style="font-weight:900;">➕ சேர் &amp; Sync D1</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(m);
  };

  window.confirmAttachSchoolToDcs10V1121 = async function(centreCode) {
    const data = window._ceosvgDcs10LiveDataV1119;
    const uNo = String(document.getElementById("admDcs10AttachSchSelV1121")?.value || "").trim();
    if (!data || !uNo) return;
    const cen = data.centres.find(c => String(c.centreCode) === String(centreCode));
    const s = (Array.isArray(masterSchools) ? masterSchools : []).find(x => String(x.uNo) === uNo);
    if (!cen || !s) return;

    // Remove from any previous centre first so no school is duplicated in 2 centres
    data.centres.forEach(c => {
      c.schools = (c.schools || []).filter(x => String(x.uNo) !== uNo);
    });
    const liveCnt = getLive10thCountForSchoolV1121(uNo, 0);
    cen.schools.push({
      dgeCode: String(s.dgeNo || ""),
      schoolName: String(s.nameEn || s.nameTa || ""),
      count: liveCnt,
      liveCount: liveCnt,
      uNo: uNo,
      udiseNo: String(s.udiseNo || ""),
      nameTa: String(s.nameTa || s.nameEn || ""),
      block: String(s.block || ""),
      mgmt1: String(s.mgmt1 || ""),
      matched: true
    });
    await persistDcs10DataAndSchoolsV1121([uNo]);
    const m = document.getElementById("admDcs10ActionModalV1121");
    if (m) m.remove();
    if (typeof showToast === "function") showToast(`✅ ${s.nameTa || s.nameEn} பள்ளி ${centreCode} மையத்தில் இணைக்கப்பட்டது!`, "#15803d");
  };

  // 4. ADD NEW 10th EXAM CENTRE / EDIT EXISTING CENTRE
  window.openAddNew10thCentreModalV1121 = function() {
    window.openEdit10thCentreModalV1121("");
  };

  window.openEdit10thCentreModalV1121 = function(existingCode) {
    if (!window._ceosvgDcs10LiveDataV1119) {
      window._ceosvgDcs10LiveDataV1119 = { centres: [], stats: {} };
    }
    const data = window._ceosvgDcs10LiveDataV1119;
    const cen = existingCode ? data.centres.find(c => String(c.centreCode) === String(existingCode)) : null;

    const old = document.getElementById("admDcs10ActionModalV1121");
    if (old) old.remove();

    const sortedSchools = [...(Array.isArray(masterSchools) ? masterSchools : [])].sort((a, b) => Number(a.uNo || 0) - Number(b.uNo || 0));
    const opts = `<option value="">-- மையப் பள்ளியைத் தேர்ந்தெடுக்கவும் --</option>` +
      sortedSchools.map(s => `<option value="${esc21(s.uNo)}" ${cen && String(cen.hostUNo) === String(s.uNo) ? 'selected' : ''}>[${esc21(s.uNo)}] ${esc21(s.nameTa || s.nameEn)} (${esc21(s.block || '')})</option>`).join("");

    const m = document.createElement("div");
    m.id = "admDcs10ActionModalV1121";
    m.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:14px;";
    m.innerHTML = `
      <div style="background:#fff;width:100%;max-width:560px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);border:2px solid #1d4ed8;">
        <div style="background:#1e3a8a;color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
          <div style="font-weight:900;font-size:0.96rem;">${cen ? '✏️ 10th தேர்வு மையம் திருத்து (' + esc21(cen.centreCode) + ')' : '➕ புதிய 10th தேர்வு மையம் உருவாக்கு (New Centre)'}</div>
          <button type="button" onclick="document.getElementById('admDcs10ActionModalV1121').remove()" style="background:rgba(255,255,255,0.2);border:none;color:#fff;border-radius:6px;padding:4px 10px;font-weight:900;cursor:pointer;">✕</button>
        </div>
        <div style="padding:16px;">
          <div class="form-group">
            <label class="form-label" style="font-weight:800;">தேர்வு மைய எண் (6-digit Centre Code) *</label>
            <input type="text" id="admDcs10EdCodeV1121" class="form-control" value="${esc21(cen ? cen.centreCode : '')}" placeholder="எ.கா: 208115" style="font-weight:900;">
          </div>
          <div class="form-group">
            <label class="form-label" style="font-weight:800;">மையப் பள்ளி (Host School) *</label>
            <select id="admDcs10EdHostSelV1121" class="form-control" style="font-weight:800;">${opts}</select>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:14px;">
            ${cen ? `<button type="button" class="btn btn-danger btn-sm" onclick="window.delete10thCentreV1121('${esc21(cen.centreCode)}')" style="font-weight:800;">🗑️ மையம் நீக்கு</button>` : '<span></span>'}
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admDcs10ActionModalV1121').remove()">✕ Cancel</button>
              <button type="button" class="btn btn-primary btn-sm" onclick="window.save10thCentreEditV1121('${esc21(existingCode || '')}')" style="background:#15803d;border:none;font-weight:900;">💾 Save &amp; Sync D1</button>
            </div>
          </div>
        </div>
      </div>`;
    document.body.appendChild(m);
  };

  window.save10thCentreEditV1121 = async function(oldCode) {
    const data = window._ceosvgDcs10LiveDataV1119;
    const code = String(document.getElementById("admDcs10EdCodeV1121")?.value || "").trim();
    const hostUNo = String(document.getElementById("admDcs10EdHostSelV1121")?.value || "").trim();
    if (!code || !hostUNo) {
      if (typeof showToast === "function") showToast("⚠️ மைய எண் மற்றும் மையப் பள்ளியைத் தேர்ந்தெடுக்கவும்!", "#dc2626");
      return;
    }
    const hostSch = (Array.isArray(masterSchools) ? masterSchools : []).find(x => String(x.uNo) === hostUNo);
    if (!hostSch) return;

    const affected = [hostUNo];
    if (oldCode) {
      const cen = data.centres.find(c => String(c.centreCode) === String(oldCode));
      if (cen) {
        cen.centreCode = code;
        cen.hostUNo = hostUNo;
        cen.centreName = hostSch.nameEn || hostSch.nameTa;
        cen.hostNameTa = hostSch.nameTa || hostSch.nameEn;
        cen.block = hostSch.block || "";
        (cen.schools || []).forEach(s => { if (s.uNo) affected.push(s.uNo); });
      }
    } else {
      if (data.centres.some(c => String(c.centreCode) === code)) {
        if (typeof showToast === "function") showToast("⚠️ இந்த மைய எண் ஏற்கனவே உள்ளது!", "#dc2626");
        return;
      }
      // Remove host school from any old centre and auto-attach to its new centre
      data.centres.forEach(c => { c.schools = (c.schools || []).filter(s => String(s.uNo) !== hostUNo); });
      const liveCnt = getLive10thCountForSchoolV1121(hostUNo, 0);
      data.centres.push({
        centreCode: code,
        centreName: hostSch.nameEn || hostSch.nameTa,
        hostUNo: hostUNo,
        hostNameTa: hostSch.nameTa || hostSch.nameEn,
        block: hostSch.block || "",
        totalCandidates: liveCnt,
        schools: [{
          dgeCode: String(hostSch.dgeNo || ""),
          schoolName: String(hostSch.nameEn || ""),
          count: liveCnt, liveCount: liveCnt,
          uNo: hostUNo, udiseNo: String(hostSch.udiseNo || ""),
          nameTa: String(hostSch.nameTa || hostSch.nameEn || ""),
          block: String(hostSch.block || ""), mgmt1: String(hostSch.mgmt1 || ""), matched: true
        }]
      });
      data.centres.sort((a, b) => String(a.centreCode).localeCompare(String(b.centreCode), undefined, { numeric: true }));
    }

    await persistDcs10DataAndSchoolsV1121(affected);
    const m = document.getElementById("admDcs10ActionModalV1121");
    if (m) m.remove();
    if (typeof showToast === "function") showToast(`✅ 10th தேர்வு மையம் (${code}) D1-இல் சேமிக்கப்பட்டது!`, "#15803d");
  };

  window.delete10thCentreV1121 = async function(code) {
    const data = window._ceosvgDcs10LiveDataV1119;
    const idx = data.centres.findIndex(c => String(c.centreCode) === String(code));
    if (idx === -1) return;
    if ((data.centres[idx].schools || []).length > 0) {
      if (typeof showToast === "function") showToast("⚠️ இம்மையத்தில் இணைப்புப் பள்ளிகள் உள்ளன — முதலில் அவற்றை வேறு மையத்திற்கு Move செய்யவும்!", "#dc2626");
      return;
    }
    if (!confirm(`${code} தேர்வு மையத்தை நீக்கவா?`)) return;
    data.centres.splice(idx, 1);
    await persistDcs10DataAndSchoolsV1121([]);
    const m = document.getElementById("admDcs10ActionModalV1121");
    if (m) m.remove();
    if (typeof showToast === "function") showToast(`✅ ${code} தேர்வு மையம் நீக்கப்பட்டது.`, "#0284c7");
  };

  // [v11.47] Consolidated into single unified renderer window.renderSchoolAllExamCentresBannerV1147 below

  // Hook renderSchoolDashboard so banner always appears on school login / switch
  if (typeof window.renderSchoolDashboard === "function" && !window._dcs10DashHookedV1121) {
    window._dcs10DashHookedV1121 = true;
    const origRenderDash = window.renderSchoolDashboard;
    window.renderSchoolDashboard = function() {
      const res = origRenderDash.apply(this, arguments);
      try { window.renderSchool10thExamCentreBannerV1121(); } catch (e) {}
      return res;
    };
  }

  // Also refresh banner once D1 DCS list finishes loading
  const origLoadD1 = window.loadAdmin10thDcsMappingFromD1V1119;
  if (typeof origLoadD1 === "function") {
    window.loadAdmin10thDcsMappingFromD1V1119 = async function(showNotify) {
      await origLoadD1(showNotify);
      try { window.renderSchool10thExamCentreBannerV1121(); } catch (e) {}
    };
  }
})();


// ============================================================================
// v11.22: 12th (+2) HSC DCS UPLOAD, LIVE STRENGTH, EDIT/MOVE & SCHOOL BANNER
// ============================================================================
(function() {
  const DCS12_CLOUD_PATH = "ceosvg_live/stores/CEOSVG_DCS_12TH_MAPPING_V1";
  const DCS12_ARCHIVE_2025_26_PATH = "ceosvg_live/stores/CEOSVG_EXAM_CENTRES_12_ARCHIVE_2025_26";
  window._ceosvgDcs12LiveDataV1122 = null;
  window._ceosvgDcs12ParsedDraftV1122 = null;

  function esc22(s) {
    return String(s == null ? "" : s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }

  function getLive12thCountV1122(uNo, fallbackCount) {
    const cleanUNo = String(uNo || "").trim();
    if (cleanUNo && typeof getSchoolFixedPortal10And12Strength === "function") {
      try {
        const st = getSchoolFixedPortal10And12Strength(cleanUNo);
        if (st && st.hsc2 && Number(st.hsc2.grand || 0) > 0) return Number(st.hsc2.grand);
      } catch (e) {}
    }
    return Number(fallbackCount || 0);
  }

  function recomputeDcs12TotalsV1122(data) {
    if (!data || !Array.isArray(data.centres)) return data;
    let totalAttached = 0, matchedAttached = 0, totalCandidates = 0;
    data.centres.forEach(c => {
      let cTot = 0;
      (c.schools || []).forEach(s => {
        totalAttached++;
        if (s.matched || s.uNo) matchedAttached++;
        const liveCnt = getLive12thCountV1122(s.uNo, s.count);
        s.liveCount = liveCnt;
        cTot += liveCnt;
        totalCandidates += liveCnt;
      });
      c.totalCandidates = cTot;
    });
    data.stats = Object.assign({}, data.stats || {}, {
      totalCentres: data.centres.length,
      totalAttached,
      matchedAttached,
      unmatchedCount: Math.max(0, totalAttached - matchedAttached),
      totalCandidates
    });
    return data;
  }

  // [v11.47] Consolidated into single 4-tab window.switchAdminDcsTabV1122 below

  async function persistDcs12DataAndSchoolsV1122(affectedUNos) {
    const data = window._ceosvgDcs12LiveDataV1122;
    if (!data || !Array.isArray(data.centres)) return false;
    recomputeDcs12TotalsV1122(data);
    data.updatedAt = new Date().toISOString();

    let ok = false;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(DCS12_CLOUD_PATH), {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
        });
        ok = Boolean(r && r.ok);
      }
    } catch (e) {}

    const c12List = data.centres.map((c, idx) => ({
      sn: idx + 1, uNo: c.hostUNo || "", centreNo: c.centreCode, block: c.block || "-",
      centreName: c.centreName, nameTa: c.hostNameTa || c.centreName,
      attachedCount: (c.schools || []).length, totalCandidates: c.totalCandidates || 0
    }));
    if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_EXAM_CENTRES_12", c12List, true);
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EXAM_CENTRES_12"), {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(c12List)
        });
      }
    } catch (e) {}

    const uNoSet = new Set((affectedUNos || []).map(x => String(x || "").trim()).filter(Boolean));
    if (uNoSet.size > 0) {
      const linkByUNo = {};
      data.centres.forEach(c => {
        (c.schools || []).forEach(s => {
          const u = String(s.uNo || "").trim();
          if (u && uNoSet.has(u)) {
            linkByUNo[u] = {
              attachedCentre12Code: c.centreCode,
              attachedCentre12Name: c.hostNameTa || c.centreName,
              dcs12Count: Number(s.liveCount != null ? s.liveCount : (s.count || 0)),
              is12thCentreHost: (u === String(c.hostUNo || "").trim()),
              updatedAt: data.updatedAt
            };
          }
        });
      });
      // v12.07 Fast & Safe Fix: Update dcs12Link in-memory/localStorage ONLY — skip 328-request school_extra D1 GET/PUT storm!
      // School Dashboards already read live 2026-27 centres directly from CEOSVG_DCS_12TH_MAPPING_V1 (< 1.5 sec total save, zero EBS data risk).
      const listU = Array.from(uNoSet);
      listU.forEach((uNo) => {
        const newLink = linkByUNo[uNo] || null;
        const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] = schoolExtraDataStore[uNo] || {});
        if (newLink) {
          ext.dcs12Link = newLink;
          if (newLink.is12thCentreHost) { ext.centre12 = newLink.attachedCentre12Code; ext.isExamCentre = true; }
        } else {
          delete ext.dcs12Link;
        }
      });
      if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }

    if (typeof getEffectiveExamCentres12List === "function") getEffectiveExamCentres12List();
    window.renderAdmin12thDcsMappingPanelV1122();
    if (typeof window.renderSchool10thExamCentreBannerV1121 === "function") window.renderSchool10thExamCentreBannerV1121();
    return ok;
  }

  window.openAdmin12thDcsUploadModalV1122 = function() {
    const old = document.getElementById("admDcs12ModalV1122");
    if (old) old.remove();
    window._ceosvgDcs12ParsedDraftV1122 = null;

    const modal = document.createElement("div");
    modal.id = "admDcs12ModalV1122";
    modal.style.cssText = "position:fixed;inset:0;z-index:99998;background:rgba(15,23,42,0.74);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:14px;";
    modal.innerHTML = `
      <div style="background:#fff;width:100%;max-width:1000px;max-height:92vh;border-radius:16px;box-shadow:0 24px 60px rgba(0,0,0,0.4);display:flex;flex-direction:column;overflow:hidden;border:2px solid #7c3aed;">
        <div style="background:#0f294a;color:#fff;padding:14px 18px;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <div>
            <div style="font-size:1.05rem;font-weight:900;">🎓 12-ஆம் வகுப்பு (+2) புதிய DCS (CSV / Excel) பதிவேற்றம் — March 2027</div>
            <div style="font-size:0.76rem;opacity:0.93;margin-top:2px;">புதிய 2026–27 (March 2027) DCS கோப்பைப் பதிவேற்றவும். கடந்த ஆண்டின் (2025–26) தேர்வு மையங்கள் தானாக EBS Archive-இல் பாதுகாக்கப்படும்.</div>
          </div>
          <button type="button" onclick="document.getElementById('admDcs12ModalV1122').remove()" style="background:rgba(255,255,255,0.18);border:1px solid rgba(255,255,255,0.35);color:#fff;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>
        <div style="padding:16px 18px;overflow-y:auto;flex:1;">
          <div style="background:#eff6ff;border:1.5px dashed #1d4ed8;border-radius:10px;padding:16px;text-align:center;margin-bottom:12px;">
            <div style="font-size:0.92rem;font-weight:900;color:#0f294a;margin-bottom:8px;">📂 12th (+2) DCS (.csv / .xlsx / .xls) கோப்பைத் தேர்ந்தெடுக்கவும்</div>
            <input type="file" accept=".csv,.xlsx,.xls" onchange="window.handleAdmin12thDcsFileSelectV1122(event)" style="display:inline-block;padding:8px 12px;background:#fff;border:1.5px solid #1d4ed8;border-radius:8px;font-weight:800;cursor:pointer;max-width:100%;">
            <div style="font-size:0.75rem;color:#1e40af;font-weight:700;margin-top:8px;">📦 கடந்த ஆண்டு (2025–26) தேர்வு மையங்கள் EBS டிராப்டவுனுக்காகத் தனியே சேமிக்கப்படும் • புதிய மையங்கள் பள்ளி முகப்பில் பிரதிபலிக்கும்.</div>
          </div>
          <div id="admDcs12PreviewAreaV1122" style="text-align:center;padding:20px;color:#64748b;font-weight:700;font-size:0.84rem;">கோப்பைத் தேர்ந்தெடுத்தவுடன் புதிய 12th தேர்வு மையங்கள் &amp; இணைப்புப் பள்ளிகளின் முன்னோட்டம் இங்கே தோன்றும்.</div>
        </div>
        <div style="padding:12px 18px;background:#f8fafc;border-top:1.5px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div id="admDcs12FooterProgV1122" style="font-size:0.82rem;font-weight:800;color:#4c1d95;">தயார் நிலை</div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admDcs12ModalV1122').remove()" style="font-weight:800;">✕ Close</button>
            <button type="button" id="admDcs12SaveBtnV1122" class="btn btn-success btn-sm" disabled onclick="window.applyAdmin12thDcsUploadV1122()" style="font-weight:900;background:#15803d;border-color:#166534;padding:8px 18px;font-size:0.88rem;">💾 Save &amp; Link to Schools (D1 Sync)</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modal);
  };

  window.handleAdmin12thDcsFileSelectV1122 = async function(ev) {
    const file = ev && ev.target && ev.target.files && ev.target.files[0];
    const prev = document.getElementById("admDcs12PreviewAreaV1122");
    const saveBtn = document.getElementById("admDcs12SaveBtnV1122");
    const foot = document.getElementById("admDcs12FooterProgV1122");
    if (!file || !prev || typeof XLSX === "undefined") return;

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(new Uint8Array(buf), { type: "array" });
      const mat = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "" });
      let hdrRow = -1, iCC = -1, iCN = -1, iDGE = -1, iUdise = -1, iSN = -1, iCnt = -1;
      for (let r = 0; r < Math.min(mat.length, 10); r++) {
        const low = (mat[r] || []).map(x => String(x || "").trim().toLowerCase());
        if (low.some(x => x.includes("dge") || x.includes("school code") || x.includes("udise")) && low.some(x => x.includes("centre"))) {
          hdrRow = r;
          iCC = low.findIndex(x => x.includes("centre") && x.includes("code"));
          iCN = low.findIndex(x => x.includes("centre") && x.includes("name"));
          iDGE = low.findIndex(x => x.includes("dge") || x.includes("school code"));
          iUdise = low.findIndex(x => x.includes("udise"));
          iSN = low.findIndex(x => x.includes("school") && x.includes("name"));
          iCnt = low.findIndex(x => x.includes("candidate") || x.includes("count") || x.includes("மாணவர்"));
          break;
        }
      }
      if (hdrRow === -1 || iCC === -1 || (iDGE === -1 && iUdise === -1)) {
        prev.innerHTML = `<div style="color:#dc2626;font-weight:800;">⚠️ Centre Code &amp; DGE / UDISE Code நெடுவரிசைகள் கோப்பில் கண்டறியப்படவில்லை.</div>`;
        return;
      }

      const byDge = {}, byUdise = {}, byC12 = {};
      const allSch = Array.isArray(masterSchools) ? masterSchools : [];
      allSch.forEach(s => {
        if (!s) return;
        const d = String(s.dgeNo || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
        if (d) byDge[d] = s;
        const ud = String(s.udiseNo || "").replace(/[^0-9]/g, "");
        if (ud) byUdise[ud] = s;
        const c12 = String(s.centre12 || "").trim();
        if (c12 && c12 !== "-") byC12[c12] = s;
      });

      const cMap = {};
      for (let r = hdrRow + 1; r < mat.length; r++) {
        const row = mat[r] || [];
        const c6 = String(row[iCC] || "").trim().replace(/[^0-9]/g, "");
        const cname = iCN !== -1 ? String(row[iCN] || "").trim() : ("Centre " + c6);
        const dge = iDGE !== -1 ? String(row[iDGE] || "").trim().toUpperCase().replace(/[^A-Z0-9]/g, "") : "";
        const udise = iUdise !== -1 ? String(row[iUdise] || "").trim().replace(/[^0-9]/g, "") : "";
        const sname = iSN !== -1 ? String(row[iSN] || "").trim() : "";
        const cnt = iCnt !== -1 ? (parseInt(String(row[iCnt] || "0"), 10) || 0) : 0;
        if (!c6 || (!dge && !udise)) continue;
        if (!cMap[c6]) {
          const hSch = byC12[c6] || null;
          cMap[c6] = {
            centreCode: c6, centreName: cname,
            hostUNo: hSch ? String(hSch.uNo) : "",
            hostNameTa: hSch ? String(hSch.nameTa || hSch.nameEn || cname) : cname,
            block: hSch ? String(hSch.block || "") : "",
            schools: []
          };
        }
        const mSch = (dge && byDge[dge]) || (udise && byUdise[udise]) || null;
        if (!cMap[c6].hostUNo && mSch && String(mSch.nameEn || "").toUpperCase().includes(cname.slice(0, 12).toUpperCase())) {
          cMap[c6].hostUNo = String(mSch.uNo);
          cMap[c6].hostNameTa = String(mSch.nameTa || mSch.nameEn || cname);
          cMap[c6].block = String(mSch.block || "");
        }
        if (!cMap[c6].block && mSch && mSch.block) cMap[c6].block = String(mSch.block);
        if (!cMap[c6].schools.some(x => x.dgeCode === dge)) {
          const uNo = mSch ? String(mSch.uNo) : "";
          cMap[c6].schools.push({
            dgeCode: dge, schoolName: sname, count: cnt,
            liveCount: getLive12thCountV1122(uNo, cnt),
            uNo, udiseNo: mSch ? String(mSch.udiseNo || "") : "",
            nameTa: mSch ? String(mSch.nameTa || mSch.nameEn || sname) : sname,
            block: mSch ? String(mSch.block || "") : "",
            mgmt1: mSch ? String(mSch.mgmt1 || "") : "",
            matched: Boolean(mSch)
          });
        }
      }

      const draft = recomputeDcs12TotalsV1122({ centres: Object.values(cMap).sort((a,b) => Number(a.centreCode) - Number(b.centreCode)) });
      window._ceosvgDcs12ParsedDraftV1122 = draft;
      const st = draft.stats;

      prev.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:12px;text-align:left;">
          <div style="background:#f5f3ff;border:1.5px solid #c4b5fd;border-radius:8px;padding:8px 10px;"><div style="font-size:0.72rem;font-weight:800;color:#5b21b6;">🎓 12th தேர்வு மையங்கள்</div><div style="font-size:1.25rem;font-weight:900;color:#4c1d95;">${st.totalCentres}</div></div>
          <div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:8px;padding:8px 10px;"><div style="font-size:0.72rem;font-weight:800;color:#166534;">🏫 பொருந்திய பள்ளிகள்</div><div style="font-size:1.25rem;font-weight:900;color:#14532d;">${st.matchedAttached} / ${st.totalAttached}</div></div>
          <div style="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:8px;padding:8px 10px;"><div style="font-size:0.72rem;font-weight:800;color:#1e40af;">👨‍🎓 மொத்த +2 மாணவர்கள் (Live)</div><div style="font-size:1.25rem;font-weight:900;color:#1e3a8a;">${st.totalCandidates.toLocaleString("en-IN")}</div></div>
        </div>
        <div style="background:#f0fdf4;border:1px solid #86efac;color:#14532d;padding:10px 12px;border-radius:8px;font-weight:800;">✅ ${st.totalCentres} தேர்வு மையங்கள் மற்றும் ${st.matchedAttached} இணைப்புப் பள்ளிகள் D1-இல் இணைக்கத் தயார்!</div>`;

      if (saveBtn) { saveBtn.disabled = false; saveBtn.textContent = `💾 Save & Link (${st.totalCentres} Centres, ${st.matchedAttached} Schools)`; }
      if (foot) foot.textContent = `${st.totalCentres} 12th மையங்கள் • ${st.matchedAttached}/${st.totalAttached} பள்ளிகள் தயார்`;
    } catch (err) {
      prev.innerHTML = `<div style="color:#dc2626;font-weight:800;">⚠️ பிழை: ${esc22(err && err.message || err)}</div>`;
    }
  };

  window.applyAdmin12thDcsUploadV1122 = async function() {
    const draft = window._ceosvgDcs12ParsedDraftV1122;
    if (!draft || !draft.centres || !draft.centres.length) return;
    const btn = document.getElementById("admDcs12SaveBtnV1122");
    const foot = document.getElementById("admDcs12FooterProgV1122");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ 2025–26 Archive & D1 சேமிப்பு..."; }

    // v12.06 Step 1: Preserve existing 2025-26 12th Exam Centres into dedicated Archive for EBS dropdowns (only once if not already archived)
    let archived2526Count = 0;
    try {
      let alreadyArchived = false;
      if (typeof buildFirebaseEndpoint === "function") {
        const chk = await fetch(buildFirebaseEndpoint(DCS12_ARCHIVE_2025_26_PATH), { method: "GET", cache: "no-store" });
        if (chk && chk.ok) {
          const exArc = await chk.json().catch(() => null);
          if (exArc && Array.isArray(exArc.centres) && exArc.centres.length > 0) {
            alreadyArchived = true;
            archived2526Count = exArc.centres.length;
            window._ceosvgExamCentres12Archive2025_26 = exArc.centres;
          }
        }
      }
      if (!alreadyArchived) {
        const prevLive = window._ceosvgDcs12LiveDataV1122;
        let arcList = [];
        if (prevLive && Array.isArray(prevLive.centres) && prevLive.centres.length > 0) {
          arcList = prevLive.centres.map((c, idx) => ({
            sn: idx + 1,
            uNo: c.hostUNo || "",
            centreNo: String(c.centreCode || "").trim(),
            block: c.block || "-",
            centreName: c.centreName || c.hostNameTa || "",
            nameTa: c.hostNameTa || c.centreName || ""
          })).filter(c => c.centreNo || c.centreName);
        } else if (typeof getEffectiveExamCentres12List === "function") {
          arcList = getEffectiveExamCentres12List().map((c, idx) => ({
            sn: idx + 1,
            uNo: c.uNo || "",
            centreNo: String(c.centreNo || c.cNo || "").trim(),
            block: c.block || "-",
            centreName: c.centreName || c.nameEn || "",
            nameTa: c.nameTa || c.centreName || ""
          })).filter(c => c.centreNo || c.centreName);
        }
        if (arcList.length > 0) {
          const arcPayload = {
            academicYear: "2025-26",
            archivedAt: new Date().toISOString(),
            centres: arcList
          };
          archived2526Count = arcList.length;
          window._ceosvgExamCentres12Archive2025_26 = arcList;
          if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_EXAM_CENTRES_12_ARCHIVE_2025_26", arcPayload, true);
          if (typeof buildFirebaseEndpoint === "function") {
            await fetch(buildFirebaseEndpoint(DCS12_ARCHIVE_2025_26_PATH), {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(arcPayload)
            });
          }
        }
      }
    } catch (_arcErr) {}

    // v12.06 Step 2: Collect both previously linked schools & newly linked schools so School Dashboards refresh cleanly
    const prevData = window._ceosvgDcs12LiveDataV1122;
    const uNoUnion = new Set();
    if (prevData && Array.isArray(prevData.centres)) {
      prevData.centres.forEach(c => (c.schools || []).forEach(s => { if (s && s.uNo) uNoUnion.add(String(s.uNo).trim()); }));
    }
    draft.academicYear = "2026-27 (March 2027)";
    window._ceosvgDcs12LiveDataV1122 = draft;
    draft.centres.forEach(c => (c.schools || []).forEach(s => { if (s && s.uNo) uNoUnion.add(String(s.uNo).trim()); }));
    const allUNos = Array.from(uNoUnion);

    if (btn) btn.textContent = "⏳ புதிய 2026–27 மையங்கள் D1-இல் சேமிக்கப்படுகிறது...";
    await persistDcs12DataAndSchoolsV1122(allUNos);
    window.switchAdminDcsTabV1122("12");
    if (btn) { btn.disabled = false; btn.textContent = `✅ நிறைவடைந்தது (${draft.centres.length} Centres)`; }
    if (foot) foot.innerHTML = `<span style="color:#1d4ed8;">✅ 2026–27: ${draft.centres.length} மையங்கள் &amp; ${allUNos.length} பள்ளிகள் புதுப்பிக்கப்பட்டன! (📦 2025–26 EBS Archive: ${archived2526Count} மையங்கள் பாதுகாக்கப்பட்டுள்ளன)</span>`;
    if (typeof showToast === "function") showToast(`✅ 2026–27: ${draft.centres.length} 12th மையங்கள் புதுப்பிக்கப்பட்டன! 2025–26 (${archived2526Count} மையங்கள்) EBS Archive-இல் பாதுகாக்கப்பட்டுள்ளன.`, "#1d4ed8");
  };

  window.loadAdmin12thDcsMappingFromD1V1122 = async function(showNotify) {
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const res = await fetch(buildFirebaseEndpoint(DCS12_CLOUD_PATH), { method: "GET", cache: "no-store" });
        if (res && res.ok) {
          const data = await res.json().catch(() => null);
          if (data && Array.isArray(data.centres)) {
            window._ceosvgDcs12LiveDataV1122 = data;
            if (showNotify && typeof showToast === "function") showToast(`✅ ${data.centres.length} 12th தேர்வு மையங்கள் D1-இலிருந்து புதுப்பிக்கப்பட்டன!`, "#15803d");
          }
        }
      }
    } catch (e) {}
    window.renderAdmin12thDcsMappingPanelV1122();
    if (typeof window.renderSchool10thExamCentreBannerV1121 === "function") window.renderSchool10thExamCentreBannerV1121();
  };

  window.renderAdmin12thDcsMappingPanelV1122 = function() {
    const body = document.getElementById("admDcs12BodyV1122");
    const meta = document.getElementById("admDcs12SummaryMetaV1122");
    if (!body) return;
    const data = window._ceosvgDcs12LiveDataV1122;
    if (!data || !Array.isArray(data.centres) || !data.centres.length) {
      body.innerHTML = `<div style="padding:14px;color:#64748b;font-weight:700;">இன்னும் 12th (+2) DCS கோப்பு பதிவேற்றப்படவில்லை. மேலே உள்ள <strong>🎓 12th DCS Excel பதிவேற்று</strong> பொத்தானைக் கிளிக் செய்து <code>SIVAGANGAI_12th_DCS_March2026.xlsx</code> கோப்பைப் பதிவேற்றவும்.</div>`;
      return;
    }
    recomputeDcs12TotalsV1122(data);
    const q = (document.getElementById("admDcs12SearchInpV1122")?.value || "").trim().toLowerCase();
    const filtered = data.centres.filter(c => {
      if (!q) return true;
      const hay = `${c.centreCode} ${c.centreName} ${c.hostNameTa} ${c.block} ${(c.schools||[]).map(s => `${s.dgeCode} ${s.uNo} ${s.nameTa}`).join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
    if (meta && data.stats) {
      meta.innerHTML = `✅ மொத்த 12th (+2) தேர்வு மையங்கள்: <strong>${data.stats.totalCentres}</strong> • இணைப்புப் பள்ளிகள்: <strong>${data.stats.matchedAttached} / ${data.stats.totalAttached}</strong> • நடப்பு ஆண்டு +2 மாணவர்கள் (Live): <strong style="color:#6d28d9;">${Number(data.stats.totalCandidates || 0).toLocaleString("en-IN")}</strong>`;
    }

    const trHtml = filtered.map((c, i) => {
      const blkTa = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(c.block) : c.block;
      const schRows = (c.schools || []).map((s, sIdx) => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:3px 0;border-bottom:1px dashed #e2e8f0;">
          <div style="min-width:0;flex:1;">
            ${s.matched || s.uNo ? '✅' : '⚠️'} <strong>${esc22(s.dgeCode || '-')}</strong> ${s.uNo ? `<span style="color:#6d28d9;font-weight:800;">(U.No:${esc22(s.uNo)})</span>` : ''} — ${esc22(s.nameTa || s.schoolName)}
            <span style="background:#ede9fe;color:#5b21b6;padding:1px 6px;border-radius:999px;font-weight:900;font-size:0.72rem;margin-left:4px;">${Number(s.liveCount != null ? s.liveCount : (s.count || 0))}</span>
          </div>
          <div style="display:flex;gap:4px;flex-shrink:0;">
            <button type="button" onclick="window.openMoveSchoolDcs12ModalV1122('${esc22(c.centreCode)}', ${sIdx})" style="padding:2px 7px;font-size:0.70rem;font-weight:900;border-radius:5px;border:1px solid #c4b5fd;background:#f5f3ff;color:#6d28d9;cursor:pointer;">⇄ Move</button>
            <button type="button" onclick="window.removeSchoolFromDcs12CentreV1122('${esc22(c.centreCode)}', ${sIdx})" style="padding:2px 6px;font-size:0.70rem;font-weight:900;border-radius:5px;border:1px solid #fca5a5;background:#fef2f2;color:#dc2626;cursor:pointer;">✕</button>
          </div>
        </div>`).join("");

      return `<tr style="border-bottom:1.5px solid #cbd5e1;">
        <td style="padding:6px 8px;text-align:center;font-weight:800;">${i + 1}</td>
        <td style="padding:6px 8px;text-align:center;">
          <div style="font-weight:900;color:#6d28d9;font-size:0.92rem;">${esc22(c.centreCode)}</div>
          <div style="margin-top:4px;display:flex;gap:3px;justify-content:center;">
            <button type="button" onclick="window.openAttachSchoolToDcs12ModalV1122('${esc22(c.centreCode)}')" style="padding:2px 6px;font-size:0.68rem;font-weight:800;border:1px solid #86efac;border-radius:4px;background:#f0fdf4;color:#15803d;cursor:pointer;">➕ பள்ளி</button>
          </div>
        </td>
        <td style="padding:6px 8px;font-weight:800;color:#0f294a;">${esc22(c.hostNameTa || c.centreName)}<div style="font-size:0.71rem;color:#6d28d9;font-weight:700;">${esc22(blkTa)}${c.hostUNo ? ` • U.No: ${esc22(c.hostUNo)}` : ""}</div></td>
        <td style="padding:6px 8px;text-align:center;font-weight:900;color:#1d4ed8;">${(c.schools || []).length}</td>
        <td style="padding:6px 8px;text-align:center;font-weight:900;color:#6d28d9;font-size:0.92rem;">${c.totalCandidates || 0}</td>
        <td style="padding:6px 8px;font-size:0.75rem;text-align:left;">${schRows}</td>
      </tr>`;
    }).join("");

    body.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
        <input type="text" id="admDcs12SearchInpV1122" class="form-control" value="${esc22(q)}" placeholder="🔍 12th மைய எண் / DGE Code / பள்ளிப் பெயர் / U.NO தேடுக..." oninput="window.renderAdmin12thDcsMappingPanelV1122()" style="max-width:420px;font-size:0.82rem;font-weight:700;">
        <span style="font-size:0.78rem;font-weight:800;color:#475569;">காட்சிப்படுத்தப்படும் மையங்கள்: ${filtered.length} / ${data.centres.length}</span>
      </div>
      <div style="max-height:420px;overflow-y:auto;border:1px solid #cbd5e1;border-radius:8px;text-align:left;">
        <table class="data-table" style="margin:0;font-size:0.80rem;">
          <thead style="position:sticky;top:0;background:#4c1d95;color:#fff;">
            <tr><th style="width:40px;text-align:center;">வ.எண்</th><th style="width:92px;text-align:center;">மைய எண்</th><th style="min-width:200px;">12th (+2) தேர்வு மையம்</th><th style="width:62px;text-align:center;">பள்ளிகள்</th><th style="width:74px;text-align:center;">+2 மாணவர்</th><th>இணைப்புப் பள்ளிகள் (Live +2 &amp; Move)</th></tr>
          </thead>
          <tbody>${trHtml}</tbody>
        </table>
      </div>`;
  };

  window.openMoveSchoolDcs12ModalV1122 = function(fromCode, sIdx) {
    const data = window._ceosvgDcs12LiveDataV1122;
    const fromCen = data && data.centres.find(c => String(c.centreCode) === String(fromCode));
    if (!fromCen || !fromCen.schools[sIdx]) return;
    const sch = fromCen.schools[sIdx];
    const old = document.getElementById("admDcs10ActionModalV1121"); if (old) old.remove();
    const opts = data.centres.filter(c => String(c.centreCode) !== String(fromCode)).map(c => `<option value="${esc22(c.centreCode)}">${esc22(c.centreCode)} — ${esc22(c.hostNameTa || c.centreName)} (${c.totalCandidates||0})</option>`).join("");
    const m = document.createElement("div");
    m.id = "admDcs10ActionModalV1121";
    m.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:14px;";
    m.innerHTML = `<div style="background:#fff;width:100%;max-width:540px;border-radius:14px;overflow:hidden;border:2px solid #7c3aed;"><div style="background:#5b21b6;color:#fff;padding:12px 16px;font-weight:900;">⇄ 12th (+2) மையம் மாற்றம் — ${esc22(sch.nameTa || sch.schoolName)}</div><div style="padding:16px;"><select id="admDcs12MoveSelV1122" class="form-control" style="font-weight:800;margin-bottom:14px;">${opts}</select><div style="display:flex;justify-content:flex-end;gap:8px;"><button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admDcs10ActionModalV1121').remove()">✕ Cancel</button><button type="button" class="btn btn-primary btn-sm" onclick="window.confirmMoveDcs12V1122('${esc22(fromCode)}',${sIdx})" style="background:#7c3aed;border:none;font-weight:900;">⇄ Move &amp; Sync D1</button></div></div></div>`;
    document.body.appendChild(m);
  };

  window.confirmMoveDcs12V1122 = async function(fromCode, sIdx) {
    const data = window._ceosvgDcs12LiveDataV1122;
    const toCode = document.getElementById("admDcs12MoveSelV1122")?.value;
    const fc = data.centres.find(c => String(c.centreCode) === String(fromCode));
    const tc = data.centres.find(c => String(c.centreCode) === String(toCode));
    if (!fc || !tc || !fc.schools[sIdx]) return;
    const [moved] = fc.schools.splice(sIdx, 1);
    tc.schools.push(moved);
    await persistDcs12DataAndSchoolsV1122([moved.uNo]);
    document.getElementById("admDcs10ActionModalV1121")?.remove();
    if (typeof showToast === "function") showToast(`✅ ${moved.nameTa} பள்ளி 12th மையம் ${toCode}-க்கு மாற்றப்பட்டது!`, "#15803d");
  };

  window.removeSchoolFromDcs12CentreV1122 = async function(code, sIdx) {
    const data = window._ceosvgDcs12LiveDataV1122;
    const cen = data && data.centres.find(c => String(c.centreCode) === String(code));
    if (!cen || !cen.schools[sIdx]) return;
    const sch = cen.schools[sIdx];
    if (!confirm(`"${sch.nameTa}" பள்ளியை 12th மையம் ${code}-இலிருந்து நீக்கவா?`)) return;
    cen.schools.splice(sIdx, 1);
    await persistDcs12DataAndSchoolsV1122([sch.uNo]);
  };

  window.openAttachSchoolToDcs12ModalV1122 = function(code) {
    const old = document.getElementById("admDcs10ActionModalV1121"); if (old) old.remove();
    const hss = [...(Array.isArray(masterSchools) ? masterSchools : [])].sort((a,b) => Number(a.uNo||0)-Number(b.uNo||0));
    const opts = hss.map(s => `<option value="${esc22(s.uNo)}">[${esc22(s.uNo)}] ${esc22(s.nameTa || s.nameEn)}</option>`).join("");
    const m = document.createElement("div");
    m.id = "admDcs10ActionModalV1121";
    m.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:14px;";
    m.innerHTML = `<div style="background:#fff;width:100%;max-width:540px;border-radius:14px;overflow:hidden;border:2px solid #16a34a;"><div style="background:#15803d;color:#fff;padding:12px 16px;font-weight:900;">➕ 12th மையம் ${esc22(code)}-இல் பள்ளி சேர்</div><div style="padding:16px;"><select id="admDcs12AttSelV1122" class="form-control" style="font-weight:800;margin-bottom:14px;">${opts}</select><div style="display:flex;justify-content:flex-end;gap:8px;"><button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admDcs10ActionModalV1121').remove()">✕ Cancel</button><button type="button" class="btn btn-success btn-sm" onclick="window.confirmAttachDcs12V1122('${esc22(code)}')" style="font-weight:900;">➕ சேர் &amp; Sync D1</button></div></div></div>`;
    document.body.appendChild(m);
  };

  window.confirmAttachDcs12V1122 = async function(code) {
    const data = window._ceosvgDcs12LiveDataV1122;
    const uNo = String(document.getElementById("admDcs12AttSelV1122")?.value || "").trim();
    const cen = data && data.centres.find(c => String(c.centreCode) === String(code));
    const s = (Array.isArray(masterSchools) ? masterSchools : []).find(x => String(x.uNo) === uNo);
    if (!cen || !s) return;
    data.centres.forEach(c => { c.schools = (c.schools || []).filter(x => String(x.uNo) !== uNo); });
    const lc = getLive12thCountV1122(uNo, 0);
    cen.schools.push({ dgeCode: String(s.dgeNo||""), schoolName: String(s.nameEn||""), count: lc, liveCount: lc, uNo, udiseNo: String(s.udiseNo||""), nameTa: String(s.nameTa||s.nameEn||""), block: String(s.block||""), mgmt1: String(s.mgmt1||""), matched: true });
    await persistDcs12DataAndSchoolsV1122([uNo]);
    document.getElementById("admDcs10ActionModalV1121")?.remove();
  };

  window.openAddNew12thCentreModalV1122 = function() {
    if (!window._ceosvgDcs12LiveDataV1122) window._ceosvgDcs12LiveDataV1122 = { centres: [], stats: {} };
    const old = document.getElementById("admDcs10ActionModalV1121"); if (old) old.remove();
    const hss = [...(Array.isArray(masterSchools) ? masterSchools : [])].sort((a,b) => Number(a.uNo||0)-Number(b.uNo||0));
    const opts = hss.map(s => `<option value="${esc22(s.uNo)}">[${esc22(s.uNo)}] ${esc22(s.nameTa || s.nameEn)}</option>`).join("");
    const m = document.createElement("div");
    m.id = "admDcs10ActionModalV1121";
    m.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:14px;";
    m.innerHTML = `<div style="background:#fff;width:100%;max-width:540px;border-radius:14px;overflow:hidden;border:2px solid #7c3aed;"><div style="background:#4c1d95;color:#fff;padding:12px 16px;font-weight:900;">➕ புதிய 12th (+2) தேர்வு மையம் சேர்</div><div style="padding:16px;"><div class="form-group"><label class="form-label" style="font-weight:800;">மைய எண் (Centre Code) *</label><input type="text" id="admDcs12NewCodeV1122" class="form-control" placeholder="எ.கா: 208092" style="font-weight:900;"></div><div class="form-group"><label class="form-label" style="font-weight:800;">மையப் பள்ளி *</label><select id="admDcs12NewHostV1122" class="form-control" style="font-weight:800;">${opts}</select></div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;"><button type="button" class="btn btn-outline btn-sm" onclick="document.getElementById('admDcs10ActionModalV1121').remove()">✕ Cancel</button><button type="button" class="btn btn-primary btn-sm" onclick="window.saveNew12thCentreV1122()" style="background:#15803d;border:none;font-weight:900;">💾 Save &amp; Sync D1</button></div></div></div>`;
    document.body.appendChild(m);
  };

  window.saveNew12thCentreV1122 = async function() {
    const data = window._ceosvgDcs12LiveDataV1122;
    const code = String(document.getElementById("admDcs12NewCodeV1122")?.value || "").trim();
    const uNo = String(document.getElementById("admDcs12NewHostV1122")?.value || "").trim();
    const s = (Array.isArray(masterSchools) ? masterSchools : []).find(x => String(x.uNo) === uNo);
    if (!code || !s) return;
    data.centres.forEach(c => { c.schools = (c.schools || []).filter(x => String(x.uNo) !== uNo); });
    const lc = getLive12thCountV1122(uNo, 0);
    data.centres.push({ centreCode: code, centreName: s.nameEn || s.nameTa, hostUNo: uNo, hostNameTa: s.nameTa || s.nameEn, block: s.block || "", totalCandidates: lc, schools: [{ dgeCode: String(s.dgeNo||""), schoolName: String(s.nameEn||""), count: lc, liveCount: lc, uNo, udiseNo: String(s.udiseNo||""), nameTa: String(s.nameTa||s.nameEn||""), block: String(s.block||""), mgmt1: String(s.mgmt1||""), matched: true }] });
    data.centres.sort((a,b) => Number(a.centreCode) - Number(b.centreCode));
    await persistDcs12DataAndSchoolsV1122([uNo]);
    document.getElementById("admDcs10ActionModalV1121")?.remove();
  };

  window.exportAdmin12thDcsCsvV1122 = function() {
    const data = window._ceosvgDcs12LiveDataV1122;
    if (!data || !Array.isArray(data.centres) || !data.centres.length) return;
    recomputeDcs12TotalsV1122(data);
    let csv = "\uFEFFவ.எண்,மைய எண்,12th தேர்வு மையம்,ஒன்றியம்,U.NO,UDISE,DGE School Code,இணைப்புப் பள்ளி,நடப்பு +2 மாணவர்\n";
    let sn = 1;
    const esc = (v) => String(v || "").replace(/"/g, '""');
    data.centres.forEach(c => {
      const blk = typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(c.block) : c.block;
      (c.schools || []).forEach(s => {
        csv += `${sn++},"${esc(c.centreCode)}","${esc(c.hostNameTa||c.centreName)}","${esc(blk)}","${esc(s.uNo)}","${esc(s.udiseNo)}","${esc(s.dgeCode)}","${esc(s.nameTa||s.schoolName)}",${Number(s.liveCount != null ? s.liveCount : (s.count || 0))}\n`;
      });
    });
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `CEO_Sivagangai_12th_Exam_Centres_Live_${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  window.printAdmin12thDcsReportV1122 = function() {
    const data = window._ceosvgDcs12LiveDataV1122;
    const area = document.getElementById("printReportArea");
    if (!area || !data || !Array.isArray(data.centres) || !data.centres.length) return;
    recomputeDcs12TotalsV1122(data);
    const rowsHtml = data.centres.map((c, i) => `<tr><td style="text-align:center;">${i+1}</td><td style="text-align:center;"><strong>${esc22(c.centreCode)}</strong></td><td><strong>${esc22(c.hostNameTa||c.centreName)}</strong></td><td style="text-align:center;">${(c.schools||[]).length}</td><td style="text-align:center;"><strong>${c.totalCandidates||0}</strong></td><td style="font-size:0.72rem;">${(c.schools||[]).map(s => `${esc22(s.dgeCode)} ${s.uNo?'('+esc22(s.uNo)+')':''} - ${esc22(s.nameTa)} [${s.liveCount!=null?s.liveCount:s.count}]`).join("<br>")}</td></tr>`).join("");
    area.innerHTML = `<div style="padding:12px;font-family:'Mukta Malar',sans-serif;color:#000;"><div style="text-align:center;border-bottom:2px solid #000;padding-bottom:6px;margin-bottom:10px;"><h2 style="margin:0;">பள்ளிக்கல்வித்துறை – முதன்மைக் கல்வி அலுவலகம், சிவகங்கை</h2><h3 style="margin:4px 0;">🎓 12-ஆம் வகுப்பு (+2) பொதுத்தேர்வு மையங்கள் &amp; இணைப்புப் பள்ளிகள் (HSC DCS)</h3><div style="font-size:0.82rem;">மையங்கள்: <strong>${data.centres.length}</strong> | மாணவர்கள்: <strong>${Number(data.stats?.totalCandidates||0).toLocaleString("en-IN")}</strong></div></div><table border="1" cellpadding="4" style="width:100%;border-collapse:collapse;font-size:0.75rem;"><thead><tr style="background:#e2e8f0;"><th>வ.எண்</th><th>மைய எண்</th><th>12th தேர்வு மையம்</th><th>பள்ளிகள்</th><th>+2 மாணவர்</th><th>இணைப்புப் பள்ளிகள்</th></tr></thead><tbody>${rowsHtml}</tbody></table></div>`;
    window.print();
  };

  // [v11.47] Consolidated into single unified renderer window.renderSchoolAllExamCentresBannerV1147 below

  // [v11.47] Managed by event-driven initCeosvgD1HydrationCoordinatorV1147
})();


/* ============================================================================
 * CEOSVG v11.24: 12th (+2) PRACTICAL EXAM CENTRES & ATTACHED SCHOOLS MANAGER
 * - Reads 12_Practical_Centre_Master.xlsx (merged CENTRE NO => 1st row = Host,
 *   subsequent merged/blank rows = Attached Schools)
 * - Supports Zone (Z1/Z2), Live Portal +2 Strength, Duplicate U.No warning,
 *   Add Centre / Edit / Add Attached School / Move School / Remove,
 *   D1 Sync, CSV Export, A4 Print, and School Portal Practical Centre Banner
 * ============================================================================ */
(function initCeosvg12thPracticalCentresV1124() {
  const PRAC12_CLOUD_PATH = "ceosvg_live/stores/CEOSVG_PRACTICAL_12TH_MAPPING_V1";
  const PRAC12_LIST_KEY = "CEOSVG_PRACTICAL_CENTRES_12";
  const PRAC12_LOCAL_KEY = "CEOSVG_PRACTICAL_12TH_MAPPING_V1";
  window._ceosvgPrac12LiveDataV1124 = window._ceosvgPrac12LiveDataV1124 || null;
  window._ceosvgPrac12DraftV1124 = null;

  function esc24(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getMasterSchools24() {
    if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) && masterSchools.length) return masterSchools;
    if (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) return INITIAL_MASTER_SCHOOLS;
    return [];
  }

  function getLive12thCountV1124(uNo, fallbackCount) {
    if (typeof window.getPortalLiveExamStrengthV1126 === "function") {
      return window.getPortalLiveExamStrengthV1126(uNo, "12", fallbackCount);
    }
    const u = String(uNo || "").trim();
    if (u && typeof getSchoolFixedPortal10And12Strength === "function") {
      try {
        const st = getSchoolFixedPortal10And12Strength(u);
        if (st && st.hsc2 && Number(st.hsc2.grand || 0) > 0) return Number(st.hsc2.grand);
      } catch (e) {}
    }
    return Number(fallbackCount || 0);
  }

  function recomputePrac12TotalsV1124(data) {
    if (!data || !Array.isArray(data.centres)) return data;
    const msList = getMasterSchools24();
    const byUNo = {};
    msList.forEach(s => { if (s && s.uNo != null) byUNo[String(s.uNo).trim()] = s; });

    let totalSchools = 0, totalAttached = 0, mergedCentres = 0, matchedSchools = 0, totalCandidates = 0;
    const zoneCounts = {};
    data.centres.forEach(c => {
      c.zone = String(c.zone || "").trim().toUpperCase() || "Z1";
      zoneCounts[c.zone] = (zoneCounts[c.zone] || 0) + 1;
      const hostM = byUNo[String(c.hostUNo || "").trim()] || null;
      if (hostM) {
        c.hostNameTa = hostM.nameTa || hostM.nameEn || c.hostName;
        c.hostNameEn = hostM.nameEn || c.hostName;
        c.hostDge = hostM.dgeNo || "";
        c.block = hostM.block || c.block || "";
      }
      if (!Array.isArray(c.schools)) c.schools = [];
      let cTotal = 0;
      c.schools.forEach((s, idx) => {
        const m = byUNo[String(s.uNo || "").trim()] || null;
        if (m) {
          s.matched = true;
          s.nameTa = m.nameTa || m.nameEn || s.schoolName;
          s.nameEn = m.nameEn || s.schoolName;
          s.dgeCode = m.dgeNo || s.dgeCode || "";
          s.block = m.block || "";
          matchedSchools++;
        } else {
          s.matched = false;
        }
        s.isHost = (idx === 0 || String(s.uNo || "").trim() === String(c.hostUNo || "").trim());
        s.liveCount = getLive12thCountV1124(s.uNo, s.count || 0);
        cTotal += Number(s.liveCount || 0);
        totalSchools++;
        if (!s.isHost) totalAttached++;
      });
      if (c.schools.length > 1) mergedCentres++;
      c.totalCandidates = cTotal;
      totalCandidates += cTotal;
    });
    data.summary = {
      totalCentres: data.centres.length,
      mergedCentres,
      standaloneCentres: Math.max(0, data.centres.length - mergedCentres),
      totalSchools,
      totalAttached,
      matchedSchools,
      unmatchedSchools: Math.max(0, totalSchools - matchedSchools),
      totalCandidates,
      zoneCounts
    };
    return data;
  }

  // [v11.47] Consolidated into single 4-tab window.switchAdminDcsTabV1122 below

  async function persistPrac12DataAndSchoolsV1124(affectedUNos) {
    const data = window._ceosvgPrac12LiveDataV1124;
    if (!data || !Array.isArray(data.centres)) return false;
    recomputePrac12TotalsV1124(data);
    data.updatedAt = new Date().toISOString();

    try { localStorage.setItem(PRAC12_LOCAL_KEY, JSON.stringify(data)); } catch (e) {}

    let ok = false;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(PRAC12_CLOUD_PATH), {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
        });
        ok = Boolean(r && r.ok);
      }
    } catch (e) {}

    const list12Prac = data.centres.map((c, idx) => ({
      sn: idx + 1,
      zone: c.zone || "Z1",
      centreNo: c.centreCode,
      uNo: c.hostUNo || "",
      block: c.block || "-",
      centreName: c.hostNameEn || c.centreName,
      nameTa: c.hostNameTa || c.centreName,
      attachedCount: Math.max(0, (c.schools || []).length - 1),
      totalSchools: (c.schools || []).length,
      totalCandidates: c.totalCandidates || 0
    }));
    if (typeof safeSetStorage === "function") safeSetStorage(PRAC12_LIST_KEY, list12Prac, true);
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        await fetch(buildFirebaseEndpoint("ceosvg_live/stores/" + PRAC12_LIST_KEY), {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(list12Prac)
        });
      }
    } catch (e) {}

    // Update schoolExtraDataStore[uNo].prac12Link for affected schools
    const uNoSet = new Set((affectedUNos || []).map(x => String(x || "").trim()).filter(Boolean));
    if (uNoSet.size > 0) {
      const linkByUNo = {};
      data.centres.forEach(c => {
        (c.schools || []).forEach((s, idx) => {
          const u = String(s.uNo || "").trim();
          if (u && uNoSet.has(u)) {
            linkByUNo[u] = {
              centreNo: c.centreCode,
              zone: c.zone || "Z1",
              hostUNo: c.hostUNo || "",
              hostNameTa: c.hostNameTa || c.centreName,
              hostNameEn: c.hostNameEn || c.centreName,
              is12thPracHost: (idx === 0 || u === String(c.hostUNo || "").trim()),
              attachedSchoolsCount: Math.max(0, (c.schools || []).length - 1),
              updatedAt: data.updatedAt
            };
          }
        });
      });
      const listU = Array.from(uNoSet);
      for (let i = 0; i < listU.length; i += 10) {
        const chunk = listU.slice(i, i + 10);
        await Promise.all(chunk.map(async (uNo) => {
          const newLink = linkByUNo[uNo] || null;
          const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] = schoolExtraDataStore[uNo] || {});
          if (newLink) ext.prac12Link = newLink;
          else delete ext.prac12Link;
          try {
            if (typeof buildFirebaseEndpoint === "function") {
              await fetch(buildFirebaseEndpoint(`ceosvg_live/school_extra/${uNo}/prac12Link`), {
                method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newLink)
              });
            }
          } catch (e) {}
        }));
      }
    }
    return ok;
  }

  // Parse 12th Practical Centre Excel (handles merged CENTRE NO + blank carry-forward)
  function parse12thPracExcelWorkbookV1124(wb, fileName) {
    const msList = getMasterSchools24();
    const byUNo = {}, byDge = {}, byName = {};
    msList.forEach(s => {
      if (!s) return;
      if (s.uNo != null) byUNo[String(s.uNo).trim()] = s;
      if (s.dgeNo) byDge[String(s.dgeNo).toUpperCase().replace(/[^A-Z0-9]/g, "")] = s;
      if (s.nameEn) byName[String(s.nameEn).toUpperCase().replace(/[^A-Z0-9]/g, "")] = s;
    });

    const sheetName = wb.SheetNames[0];
    const ws = wb.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
    const merges = ws["!merges"] || [];

    // Build merge lookup: map (r, c) -> { sRow, eRow, topVal }
    const mergeMap = {};
    merges.forEach(mg => {
      const topCellRef = XLSX.utils.encode_cell({ r: mg.s.r, c: mg.s.c });
      const topVal = ws[topCellRef] ? ws[topCellRef].v : "";
      for (let rr = mg.s.r; rr <= mg.e.r; rr++) {
        for (let cc = mg.s.c; cc <= mg.e.c; cc++) {
          mergeMap[`${rr}:${cc}`] = { sRow: mg.s.r, eRow: mg.e.r, topVal };
        }
      }
    });

    // Find header row
    let headerIdx = 0;
    let colZone = -1, colCentre = -1, colUNo = -1, colName = -1, colDge = -1;
    for (let i = 0; i < Math.min(12, rows.length); i++) {
      const r = rows[i].map(x => String(x || "").replace(/\s+/g, " ").trim().toUpperCase());
      const cCen = r.findIndex(h => h.includes("CENTRE NO") || h.includes("CENTER NO") || h === "CENTRE");
      const cU = r.findIndex(h => h === "U.NO" || h === "U.N0" || h === "UNO" || h === "UN.NO" || h === "UN NO" || h.includes("U.N"));
      const cNm = r.findIndex(h => h.includes("CENTRE NAME") || h.includes("SCHOOL NAME") || h === "SCHOOL");
      if (cCen >= 0 && (cU >= 0 || cNm >= 0)) {
        headerIdx = i;
        colCentre = cCen;
        colUNo = cU;
        colName = cNm;
        colZone = r.findIndex(h => h.includes("ZONE"));
        colDge = r.findIndex(h => h.includes("DGE"));
        break;
      }
    }
    if (colCentre < 0) {
      // Fallback to standard 5-column layout: [S.NO, ZONE, CENTRE NO, U.N0, CENTRE NAME]
      colZone = 1; colCentre = 2; colUNo = 3; colName = 4;
    }

    const centres = [];
    let curCentre = null;
    const seenUNo = {};
    const duplicateWarnings = [];

    for (let rIdx = headerIdx + 1; rIdx < rows.length; rIdx++) {
      const row = rows[rIdx] || [];
      const rawZone = colZone >= 0 ? String(row[colZone] || "").trim().toUpperCase() : "";
      const rawCentre = colCentre >= 0 ? String(row[colCentre] || "").trim() : "";
      const rawUNo = colUNo >= 0 ? String(row[colUNo] || "").trim() : "";
      const rawName = colName >= 0 ? String(row[colName] || "").trim() : "";
      const rawDge = colDge >= 0 ? String(row[colDge] || "").trim().toUpperCase() : "";

      if (!rawCentre && !rawUNo && !rawName) continue;
      if (/^TOTAL/i.test(rawName) || /^GRAND TOTAL/i.test(rawZone)) continue;

      const mgInfo = mergeMap[`${rIdx}:${colCentre}`];
      let isHostRow = false;
      let effectiveCentreNo = rawCentre;

      if (mgInfo) {
        effectiveCentreNo = String(mgInfo.topVal != null ? mgInfo.topVal : rawCentre).trim();
        isHostRow = (rIdx === mgInfo.sRow);
      } else if (rawCentre) {
        isHostRow = true;
      } else {
        // Blank cell under previous centre -> attached school
        isHostRow = false;
        effectiveCentreNo = curCentre ? curCentre.centreCode : "";
      }

      const cleanUNo = rawUNo.replace(/[^0-9]/g, "");
      const m = (cleanUNo && byUNo[cleanUNo])
        || (rawDge && byDge[rawDge.replace(/[^A-Z0-9]/g, "")])
        || (rawName && byName[rawName.toUpperCase().replace(/[^A-Z0-9]/g, "")])
        || null;

      const resolvedUNo = m ? String(m.uNo) : cleanUNo;
      if (resolvedUNo) {
        if (seenUNo[resolvedUNo]) {
          duplicateWarnings.push({
            uNo: resolvedUNo,
            firstCentre: seenUNo[resolvedUNo].centreCode,
            firstName: seenUNo[resolvedUNo].rawName,
            secondCentre: effectiveCentreNo,
            secondName: rawName,
            rowNum: rIdx + 1
          });
        } else {
          seenUNo[resolvedUNo] = { centreCode: effectiveCentreNo, rawName, rowNum: rIdx + 1 };
        }
      }

      const schoolObj = {
        uNo: resolvedUNo,
        dgeCode: m ? (m.dgeNo || "") : rawDge,
        schoolName: rawName || (m ? m.nameEn : ""),
        nameEn: m ? m.nameEn : rawName,
        nameTa: m ? (m.nameTa || m.nameEn) : rawName,
        block: m ? (m.block || "") : "",
        zone: rawZone || (curCentre ? curCentre.zone : "Z1"),
        matched: Boolean(m),
        isHost: isHostRow,
        liveCount: getLive12thCountV1124(resolvedUNo, 0)
      };

      if (isHostRow || !curCentre) {
        curCentre = {
          centreCode: effectiveCentreNo || ("PRAC-" + (centres.length + 1)),
          zone: rawZone || "Z1",
          centreName: schoolObj.nameEn || schoolObj.schoolName,
          hostUNo: schoolObj.uNo,
          hostNameEn: schoolObj.nameEn,
          hostNameTa: schoolObj.nameTa,
          hostDge: schoolObj.dgeCode,
          block: schoolObj.block,
          schools: [schoolObj]
        };
        centres.push(curCentre);
      } else {
        curCentre.schools.push(schoolObj);
      }
    }

    const parsed = {
      sourceFile: fileName || "12_Practical_Centre_Master.xlsx",
      uploadedAt: new Date().toISOString(),
      duplicateWarnings,
      centres
    };
    return recomputePrac12TotalsV1124(parsed);
  }

  // Modal: Upload 12th Practical Centres Excel
  window.openAdmin12thPracUploadModalV1124 = function() {
    let modal = document.getElementById("admPrac12UploadModalV1124");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admPrac12UploadModalV1124";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.74);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;";
      modal.innerHTML = `
        <div style="background:#fff;width:100%;max-width:980px;max-height:92vh;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.4);">
          <div style="background:linear-gradient(135deg,#0f766e,#0891b2);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:1.02rem;font-weight:900;">🔬 12-ஆம் வகுப்பு செய்முறைத் தேர்வு மையங்கள் Excel பதிவேற்றம் (Practical Centres)</div>
              <div style="font-size:0.75rem;opacity:0.93;">CENTRE NO Merge செய்யப்பட்டிருப்பின் முதல் வரிசை = செய்முறைத் தேர்வு மையம் (Host), கீழுள்ள வரிசைகள் = இணைப்புப் பள்ளிகள் (Attached) எனத் தானாகப் பிரிக்கப்படும்.</div>
            </div>
            <button type="button" onclick="document.getElementById('admPrac12UploadModalV1124').style.display='none'" style="background:rgba(255,255,255,0.22);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;overflow-y:auto;flex:1;">
            <div style="border:2px dashed #0891b2;background:#ecfeff;border-radius:12px;padding:14px;text-align:center;">
              <div style="font-weight:900;color:#155e75;margin-bottom:6px;">📂 12th Practical Centre Excel (.xlsx / .xls / .csv) கோப்பைத் தேர்ந்தெடுக்கவும்</div>
              <div style="font-size:0.76rem;color:#0e7490;margin-bottom:8px;">எ.கா: <code>12_Practical_Centre_Master.xlsx</code> (Columns: S.NO, ZONE, CENTRE NO, U.NO, CENTRE NAME)</div>
              <input type="file" id="admPrac12FileInputV1124" accept=".xlsx,.xls,.csv" onchange="window.handleAdmin12thPracFileSelectV1124(this)" style="font-size:0.84rem;font-weight:700;padding:6px;background:#fff;border:1px solid #67e8f9;border-radius:8px;">
            </div>
            <div id="admPrac12PreviewAreaV1124" style="margin-top:12px;"></div>
          </div>
          <div style="padding:10px 16px;background:#f8fafc;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div id="admPrac12StatusMsgV1124" style="font-size:0.78rem;font-weight:800;color:#0f766e;">தயார் நிலை</div>
            <div style="display:flex;gap:8px;">
              <button type="button" onclick="document.getElementById('admPrac12UploadModalV1124').style.display='none'" class="btn btn-outline btn-sm" style="font-weight:800;">✕ Close</button>
              <button type="button" id="admPrac12SaveBtnV1124" disabled onclick="window.saveAdmin12thPracDraftToD1V1124()" class="btn btn-primary btn-sm" style="font-weight:900;background:#0f766e;border-color:#0f766e;">💾 Save &amp; Sync to D1</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(modal);
    }
    window._ceosvgPrac12DraftV1124 = null;
    const inp = document.getElementById("admPrac12FileInputV1124"); if (inp) inp.value = "";
    const prev = document.getElementById("admPrac12PreviewAreaV1124"); if (prev) prev.innerHTML = "";
    const btn = document.getElementById("admPrac12SaveBtnV1124"); if (btn) btn.disabled = true;
    const st = document.getElementById("admPrac12StatusMsgV1124"); if (st) st.textContent = "தயார் நிலை — Excel கோப்பைத் தேர்ந்தெடுக்கவும்";
    modal.style.display = "flex";
  };

  window.handleAdmin12thPracFileSelectV1124 = async function(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    const prev = document.getElementById("admPrac12PreviewAreaV1124");
    const st = document.getElementById("admPrac12StatusMsgV1124");
    const btn = document.getElementById("admPrac12SaveBtnV1124");
    if (st) st.textContent = "⏳ Excel கோப்பு படிக்கப்படுகிறது...";
    try {
      if (typeof XLSX === "undefined") throw new Error("XLSX நூலகம் கிடைக்கவில்லை.");
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const parsed = parse12thPracExcelWorkbookV1124(wb, file.name);
      if (!parsed.centres.length) throw new Error("செய்முறைத் தேர்வு மையத் தரவு கண்டறியப்படவில்லை.");
      window._ceosvgPrac12DraftV1124 = parsed;
      const sm = parsed.summary;

      let dupHtml = "";
      if (parsed.duplicateWarnings && parsed.duplicateWarnings.length) {
        dupHtml = `<div style="background:#fef3c7;border:1.5px solid #f59e0b;border-radius:8px;padding:8px 12px;margin-bottom:10px;font-size:0.78rem;color:#92400e;">
          <strong>⚠️ நகல் U.No எச்சரிக்கை (${parsed.duplicateWarnings.length}):</strong>
          ${parsed.duplicateWarnings.map(d => `<div style="margin-top:3px;">• வரிசை #${d.rowNum}: <strong>U.No ${esc24(d.uNo)}</strong> ஏற்கனவே மையம் <strong>${esc24(d.firstCentre)}</strong> (${esc24(d.firstName)})-இல் உள்ளது; மீண்டும் மையம் <strong>${esc24(d.secondCentre)}</strong> (${esc24(d.secondName)})-இல் வந்துள்ளது. (சேமித்த பிறகு எளிதாகத் திருத்தலாம்)</div>`).join("")}
        </div>`;
      }

      const zStr = Object.entries(sm.zoneCounts || {}).map(([z, n]) => `${z}: ${n}`).join(" | ");
      const sampleRows = parsed.centres.slice(0, 25).map((c, i) => {
        const att = (c.schools || []).slice(1);
        const attHtml = att.length
          ? att.map(a => `<div style="font-size:0.72rem;color:#0f766e;">↳ <strong>[U.${esc24(a.uNo)}]</strong> ${esc24(a.nameTa || a.schoolName)} (${a.liveCount || 0})</div>`).join("")
          : `<span style="font-size:0.72rem;color:#94a3b8;">தனி மையம் (இணைப்புப் பள்ளி இல்லை)</span>`;
        return `<tr>
          <td style="text-align:center;">${i + 1}</td>
          <td style="text-align:center;font-weight:900;color:#0369a1;">${esc24(c.zone)}</td>
          <td style="text-align:center;font-weight:900;color:#0f766e;">${esc24(c.centreCode)}</td>
          <td><strong>[U.${esc24(c.hostUNo)}] ${esc24(c.hostNameTa || c.centreName)}</strong></td>
          <td>${attHtml}</td>
          <td style="text-align:center;font-weight:900;">${c.totalCandidates || 0}</td>
        </tr>`;
      }).join("");

      if (prev) {
        prev.innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:10px;">
            <div style="background:#f0fdfa;border:1.5px solid #14b8a6;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#0f766e;">மொத்த செய்முறை மையங்கள்</div><div style="font-size:1.3rem;font-weight:900;color:#115e59;">${sm.totalCentres}</div><div style="font-size:0.68rem;color:#0f766e;font-weight:700;">${esc24(zStr)}</div></div>
            <div style="background:#eff6ff;border:1.5px solid #3b82f6;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#1d4ed8;">இணைப்புள்ள மையங்கள் (Merged)</div><div style="font-size:1.3rem;font-weight:900;color:#1e3a8a;">${sm.mergedCentres}</div><div style="font-size:0.68rem;color:#1d4ed8;font-weight:700;">இணைப்புப் பள்ளிகள்: ${sm.totalAttached}</div></div>
            <div style="background:#f0fdf4;border:1.5px solid #22c55e;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#15803d;">போர்டல் பொருத்தம் (U.No)</div><div style="font-size:1.3rem;font-weight:900;color:#14532d;">${sm.matchedSchools} / ${sm.totalSchools}</div></div>
            <div style="background:#faf5ff;border:1.5px solid #a855f7;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#6b21a8;">மொத்த +2 மாணவர் (Live)</div><div style="font-size:1.3rem;font-weight:900;color:#4c1d95;">${(sm.totalCandidates || 0).toLocaleString("en-IN")}</div></div>
          </div>
          ${dupHtml}
          <div style="max-height:300px;overflow:auto;border:1px solid #cbd5e1;border-radius:8px;">
            <table style="width:100%;border-collapse:collapse;font-size:0.76rem;">
              <thead style="position:sticky;top:0;background:#0f766e;color:#fff;">
                <tr><th style="padding:6px;">#</th><th style="padding:6px;">Zone</th><th style="padding:6px;">மைய எண்</th><th style="padding:6px;text-align:left;">செய்முறைத் தேர்வு மையம் (Host School)</th><th style="padding:6px;text-align:left;">இணைப்புப் பள்ளிகள் (Attached)</th><th style="padding:6px;">+2 மாணவர்</th></tr>
              </thead>
              <tbody>${sampleRows}</tbody>
            </table>
          </div>
          ${parsed.centres.length > 25 ? `<div style="font-size:0.72rem;color:#64748b;margin-top:4px;text-align:right;">முதல் 25 மையங்கள் காட்டப்பட்டுள்ளன (மொத்தம் ${parsed.centres.length} மையங்கள்).</div>` : ""}`;
      }
      if (btn) btn.disabled = false;
      if (st) st.textContent = `✅ ${sm.totalCentres} செய்முறை மையங்கள் (${sm.totalSchools} பள்ளிகள்) படிக்கப்பட்டன. Save & Sync கிளிக் செய்யவும்.`;
    } catch (err) {
      if (prev) prev.innerHTML = `<div style="background:#fef2f2;border:1px solid #fca5a5;color:#991b1b;padding:10px;border-radius:8px;font-weight:800;">⚠️ பிழை: ${esc24(err.message || err)}</div>`;
      if (st) st.textContent = "❌ கோப்பைப் படிப்பதில் பிழை";
    }
  };

  window.saveAdmin12thPracDraftToD1V1124 = async function() {
    const draft = window._ceosvgPrac12DraftV1124;
    if (!draft) return;
    const btn = document.getElementById("admPrac12SaveBtnV1124");
    const st = document.getElementById("admPrac12StatusMsgV1124");
    if (btn) btn.disabled = true;
    if (st) st.textContent = "☁️ Cloudflare D1-இல் சேமிக்கப்படுகிறது...";
    window._ceosvgPrac12LiveDataV1124 = draft;
    const allUNos = [];
    draft.centres.forEach(c => (c.schools || []).forEach(s => { if (s.uNo) allUNos.push(s.uNo); }));
    const ok = await persistPrac12DataAndSchoolsV1124(allUNos);
    if (st) st.textContent = ok ? "✅ வெற்றிகரமாக D1-இல் சேமிக்கப்பட்டது!" : "⚠️ உலாவியில் சேமிக்கப்பட்டது (D1 இணைப்பைச் சரிபார்க்கவும்)";
    if (typeof showToast === "function") showToast(`✅ ${draft.centres.length} 12th செய்முறைத் தேர்வு மையங்கள் D1-இல் சேமிக்கப்பட்டன!`, "#0f766e");
    window.switchAdminDcsTabV1122("12prac");
    setTimeout(() => {
      const m = document.getElementById("admPrac12UploadModalV1124");
      if (m) m.style.display = "none";
      if (btn) btn.disabled = false;
    }, 600);
  };

  window.loadAdmin12thPracFromD1V1124 = async function(showMsg) {
    let loaded = null;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(PRAC12_CLOUD_PATH));
        if (r && r.ok) {
          const j = await r.json();
          if (j && Array.isArray(j.centres) && j.centres.length) loaded = j;
        }
      }
    } catch (e) {}
    if (!loaded) {
      try {
        const raw = localStorage.getItem(PRAC12_LOCAL_KEY);
        if (raw) {
          const j = JSON.parse(raw);
          if (j && Array.isArray(j.centres) && j.centres.length) loaded = j;
        }
      } catch (e) {}
    }
    if (loaded) {
      window._ceosvgPrac12LiveDataV1124 = recomputePrac12TotalsV1124(loaded);
      if (showMsg && typeof showToast === "function") showToast(`✅ ${loaded.centres.length} 12th செய்முறை மையங்கள் D1-இலிருந்து புதுப்பிக்கப்பட்டன.`, "#0f766e");
    } else if (showMsg && typeof showToast === "function") {
      showToast("ℹ️ 12th செய்முறை மையத் தரவு இன்னும் பதிவேற்றப்படவில்லை.", "#d97706");
    }
    window.renderAdmin12thPracPanelV1124();
    if (typeof window.renderSchool10thExamCentreBannerV1121 === "function") window.renderSchool10thExamCentreBannerV1121();
  };

  window.renderAdmin12thPracPanelV1124 = function() {
    const body = document.getElementById("admDcs12PracBodyV1124");
    const meta = document.getElementById("admDcs12PracSummaryMetaV1124");
    if (!body) return;
    const data = window._ceosvgPrac12LiveDataV1124;
    if (!data || !Array.isArray(data.centres) || !data.centres.length) {
      body.innerHTML = `<div style="padding:18px;background:#f0fdfa;border:1.5px dashed #14b8a6;border-radius:10px;color:#115e59;font-weight:700;">
        🔬 12-ஆம் வகுப்பு செய்முறைத் தேர்வு மையங்கள் இன்னும் பதிவேற்றப்படவில்லை.<br>
        மேலுள்ள <strong>🔬 12th செய்முறை Excel பதிவேற்று</strong> பொத்தானைக் கிளிக் செய்து <code>12_Practical_Centre_Master.xlsx</code> கோப்பைப் பதிவேற்றவும்.
      </div>`;
      return;
    }

    recomputePrac12TotalsV1124(data);
    const sm = data.summary;
    const zStr = Object.entries(sm.zoneCounts || {}).map(([z, n]) => `${z}: ${n}`).join(" • ");
    if (meta) {
      meta.innerHTML = `மொத்த செய்முறை மையங்கள்: <strong style="color:#0f766e;">${sm.totalCentres}</strong> (${esc24(zStr)}) &nbsp;|&nbsp; இணைப்புப் பள்ளிகள் உள்ள மையங்கள்: <strong style="color:#1d4ed8;">${sm.mergedCentres}</strong> (${sm.totalAttached} இணைப்புப் பள்ளிகள்) &nbsp;|&nbsp; மொத்தப் பள்ளிகள்: <strong>${sm.totalSchools}</strong> &nbsp;|&nbsp; +2 மாணவர்கள் (Live): <strong style="color:#6d28d9;">${(sm.totalCandidates || 0).toLocaleString("en-IN")}</strong>`;
    }

    const q = (document.getElementById("admPrac12SearchV1124")?.value || "").trim().toLowerCase();
    const fMode = document.getElementById("admPrac12FilterV1124")?.value || "ALL";

    const filtered = data.centres.filter(c => {
      if (fMode === "Z1" && c.zone !== "Z1") return false;
      if (fMode === "Z2" && c.zone !== "Z2") return false;
      if (fMode === "MERGED" && (c.schools || []).length <= 1) return false;
      if (fMode === "SINGLE" && (c.schools || []).length > 1) return false;
      if (!q) return true;
      const blob = [c.zone, c.centreCode, c.hostUNo, c.hostNameTa, c.hostNameEn, c.block,
        ...(c.schools || []).map(s => `${s.uNo} ${s.nameTa} ${s.nameEn} ${s.schoolName}`)
      ].join(" ").toLowerCase();
      return blob.includes(q);
    });

    const rowsHtml = filtered.map((c, idx) => {
      const host = (c.schools && c.schools[0]) ? c.schools[0] : { uNo: c.hostUNo, nameTa: c.hostNameTa, liveCount: 0 };
      const attached = (c.schools || []).slice(1);
      const attHtml = attached.length
        ? attached.map(a => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 6px;margin-top:4px;background:#f0fdfa;border:1px solid #99f6e4;border-radius:6px;">
            <div style="font-size:0.75rem;color:#115e59;">
              <span style="background:#0f766e;color:#fff;font-size:0.66rem;font-weight:900;padding:1px 5px;border-radius:4px;">U.${esc24(a.uNo)}</span>
              <strong>${esc24(a.nameTa || a.nameEn || a.schoolName)}</strong>
              <span style="color:#0369a1;font-weight:800;">(${a.liveCount || 0})</span>
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0;">
              <button type="button" onclick="window.openMove12thPracSchoolModalV1124('${esc24(c.centreCode)}','${esc24(a.uNo)}')" title="வேறொரு மையத்திற்கு மாற்று" style="border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;border-radius:5px;padding:1px 6px;font-size:0.69rem;font-weight:900;cursor:pointer;">⇄ Move</button>
              <button type="button" onclick="window.remove12thPracSchoolV1124('${esc24(c.centreCode)}','${esc24(a.uNo)}')" title="இணைப்பை நீக்கு" style="border:1px solid #fca5a5;background:#fef2f2;color:#b91c1c;border-radius:5px;padding:1px 6px;font-size:0.69rem;font-weight:900;cursor:pointer;">✕</button>
            </div>
          </div>`).join("")
        : `<span style="font-size:0.74rem;color:#94a3b8;font-style:italic;">இணைப்புப் பள்ளிகள் இல்லை (தனி மையம்)</span>`;

      return `<tr style="border-bottom:1px solid #e2e8f0;background:${attached.length ? "#ffffff" : "#f8fafc"};">
        <td style="padding:7px 6px;text-align:center;font-weight:800;color:#64748b;">${idx + 1}</td>
        <td style="padding:7px 6px;text-align:center;"><span style="background:${c.zone === "Z1" ? "#dbeafe" : "#fae8ff"};color:${c.zone === "Z1" ? "#1d4ed8" : "#7e22ce"};font-weight:900;font-size:0.74rem;padding:2px 8px;border-radius:999px;">${esc24(c.zone)}</span></td>
        <td style="padding:7px 6px;text-align:center;font-weight:900;font-size:0.9rem;color:#0f766e;">${esc24(c.centreCode)}</td>
        <td style="padding:7px 8px;">
          <div style="font-weight:900;color:#0f294a;font-size:0.8rem;">
            <span style="background:#fef08a;color:#0f294a;padding:1px 6px;border-radius:4px;font-size:0.71rem;margin-right:4px;">U.${esc24(host.uNo || c.hostUNo)}</span>
            ${esc24(c.hostNameTa || c.hostNameEn || c.centreName)}
          </div>
          <div style="font-size:0.71rem;color:#475569;margin-top:2px;">${esc24(c.block || "")} &nbsp;•&nbsp; மையப் பள்ளி +2: <strong>${host.liveCount || 0}</strong></div>
        </td>
        <td style="padding:7px 8px;">${attHtml}</td>
        <td style="padding:7px 6px;text-align:center;font-weight:900;color:#4c1d95;">${c.totalCandidates || 0}</td>
        <td style="padding:7px 6px;text-align:center;white-space:nowrap;">
          <button type="button" onclick="window.openEdit12thPracCentreModalV1124('${esc24(c.centreCode)}')" style="border:1px solid #0891b2;background:#ecfeff;color:#155e75;border-radius:6px;padding:3px 7px;font-size:0.71rem;font-weight:900;cursor:pointer;margin-right:3px;">✏️ Edit</button>
          <button type="button" onclick="window.openAddAttached12thPracSchoolModalV1124('${esc24(c.centreCode)}')" style="border:1px solid #16a34a;background:#f0fdf4;color:#15803d;border-radius:6px;padding:3px 7px;font-size:0.71rem;font-weight:900;cursor:pointer;margin-right:3px;">➕ பள்ளி</button>
          <button type="button" onclick="window.delete12thPracCentreV1124('${esc24(c.centreCode)}')" style="border:1px solid #fca5a5;background:#fef2f2;color:#b91c1c;border-radius:6px;padding:3px 7px;font-size:0.71rem;font-weight:900;cursor:pointer;">🗑️</button>
        </td>
      </tr>`;
    }).join("");

    const ctrlBar = document.getElementById("admPrac12ControlsV1124");
    if (!ctrlBar) {
      body.innerHTML = `
        <div id="admPrac12ControlsV1124" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;text-align:left;">
          <input type="text" id="admPrac12SearchV1124" placeholder="🔍 மைய எண், Zone, U.No அல்லது பள்ளிப் பெயர் தேடு..." oninput="window.renderAdmin12thPracPanelV1124()" style="flex:1;min-width:220px;padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.82rem;font-weight:700;">
          <select id="admPrac12FilterV1124" onchange="window.renderAdmin12thPracPanelV1124()" style="padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.82rem;font-weight:800;color:#0f294a;">
            <option value="ALL">அனைத்து மையங்கள் (${sm.totalCentres})</option>
            <option value="Z1">Zone Z1 மட்டும் (${(sm.zoneCounts && sm.zoneCounts.Z1) || 0})</option>
            <option value="Z2">Zone Z2 மட்டும் (${(sm.zoneCounts && sm.zoneCounts.Z2) || 0})</option>
            <option value="MERGED">இணைப்புப் பள்ளிகள் உள்ளவை (${sm.mergedCentres})</option>
            <option value="SINGLE">தனி மையங்கள் மட்டும் (${sm.standaloneCentres})</option>
          </select>
        </div>
        <div id="admPrac12TableWrapV1124" style="max-height:540px;overflow:auto;border:1.5px solid #99f6e4;border-radius:10px;text-align:left;"></div>`;
    }
    const tw = document.getElementById("admPrac12TableWrapV1124");
    if (tw) {
      tw.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:0.79rem;">
          <thead style="position:sticky;top:0;z-index:2;background:linear-gradient(135deg,#0f766e,#0891b2);color:#fff;">
            <tr>
              <th style="padding:8px 6px;width:40px;">#</th>
              <th style="padding:8px 6px;width:64px;">Zone</th>
              <th style="padding:8px 6px;width:84px;">மைய எண்</th>
              <th style="padding:8px 8px;text-align:left;">செய்முறைத் தேர்வு மையம் (Host School)</th>
              <th style="padding:8px 8px;text-align:left;">இணைப்புப் பள்ளிகள் (Attached Schools)</th>
              <th style="padding:8px 6px;width:85px;">+2 மாணவர்</th>
              <th style="padding:8px 6px;width:155px;">செயல்கள்</th>
            </tr>
          </thead>
          <tbody>${rowsHtml || `<tr><td colspan="7" style="padding:18px;text-align:center;color:#64748b;">பொருந்தும் மையங்கள் இல்லை.</td></tr>`}</tbody>
        </table>`;
    }
  };

  function getHssOptionsHtmlV1124(selectedUNo) {
    const ms = getMasterSchools24().filter(s => String(s.level || "").toUpperCase() === "HSS" || String(s.uNo) === String(selectedUNo));
    return ms.sort((a, b) => Number(a.uNo) - Number(b.uNo)).map(s =>
      `<option value="${esc24(s.uNo)}" ${String(s.uNo) === String(selectedUNo) ? "selected" : ""}>U.${esc24(s.uNo)} — ${esc24(s.nameTa || s.nameEn)} (${esc24(s.block || "")})</option>`
    ).join("");
  }

  window.openAddNew12thPracCentreModalV1124 = function() {
    const html = `
      <div id="admPrac12CrudModalV1124" style="position:fixed;inset:0;background:rgba(15,23,42,0.7);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;">
        <div style="background:#fff;width:100%;max-width:520px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
          <div style="background:#0f766e;color:#fff;padding:12px 16px;font-weight:900;display:flex;justify-content:space-between;align-items:center;">
            <span>➕ புதிய 12th செய்முறைத் தேர்வு மையம் சேர்</span>
            <button type="button" onclick="document.getElementById('admPrac12CrudModalV1124').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:900;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;">
            <div style="display:flex;gap:10px;">
              <div style="flex:1;"><label style="font-size:0.78rem;font-weight:800;">Zone *</label><select id="prac12AddZoneV1124" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:800;"><option value="Z1">Z1</option><option value="Z2">Z2</option></select></div>
              <div style="flex:1;"><label style="font-size:0.78rem;font-weight:800;">செய்முறை மைய எண் (Centre No) *</label><input id="prac12AddCodeV1124" placeholder="எ.கா: 267" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:800;"></div>
            </div>
            <div><label style="font-size:0.78rem;font-weight:800;">செய்முறைத் தேர்வு மையப் பள்ளி (Host School) *</label><select id="prac12AddHostV1124" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:700;">${getHssOptionsHtmlV1124("")}</select></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
              <button type="button" onclick="document.getElementById('admPrac12CrudModalV1124').remove()" class="btn btn-outline btn-sm">✕ Close</button>
              <button type="button" onclick="window.submitAddNew12thPracCentreV1124()" class="btn btn-primary btn-sm" style="background:#0f766e;border-color:#0f766e;font-weight:900;">💾 Save</button>
            </div>
          </div>
        </div>
      </div>`;
    const old = document.getElementById("admPrac12CrudModalV1124"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", html);
  };

  window.submitAddNew12thPracCentreV1124 = async function() {
    const zone = document.getElementById("prac12AddZoneV1124").value;
    const code = (document.getElementById("prac12AddCodeV1124").value || "").trim();
    const hostUNo = document.getElementById("prac12AddHostV1124").value;
    if (!code || !hostUNo) return showPortalAlertToastV1131("மைய எண் மற்றும் பள்ளியைத் தேர்ந்தெடுக்கவும்.");
    if (!window._ceosvgPrac12LiveDataV1124) window._ceosvgPrac12LiveDataV1124 = { sourceFile: "Manual", centres: [] };
    const data = window._ceosvgPrac12LiveDataV1124;
    if (data.centres.some(c => String(c.centreCode) === code)) return showPortalAlertToastV1131("இந்த மைய எண் ஏற்கனவே உள்ளது!");
    const m = getMasterSchools24().find(s => String(s.uNo) === String(hostUNo));
    data.centres.push({
      centreCode: code, zone, hostUNo,
      centreName: m ? m.nameEn : hostUNo,
      hostNameEn: m ? m.nameEn : hostUNo,
      hostNameTa: m ? (m.nameTa || m.nameEn) : hostUNo,
      block: m ? m.block : "",
      schools: [{ uNo: hostUNo, schoolName: m ? m.nameEn : hostUNo, nameEn: m ? m.nameEn : hostUNo, nameTa: m ? (m.nameTa || m.nameEn) : hostUNo, isHost: true, matched: Boolean(m) }]
    });
    const mod = document.getElementById("admPrac12CrudModalV1124"); if (mod) mod.remove();
    await persistPrac12DataAndSchoolsV1124([hostUNo]);
    window.renderAdmin12thPracPanelV1124();
    if (typeof showToast === "function") showToast(`✅ செய்முறை மையம் ${code} சேர்க்கப்பட்டது.`, "#0f766e");
  };

  window.openEdit12thPracCentreModalV1124 = function(code) {
    const data = window._ceosvgPrac12LiveDataV1124;
    const c = data && data.centres.find(x => String(x.centreCode) === String(code));
    if (!c) return;
    const html = `
      <div id="admPrac12CrudModalV1124" style="position:fixed;inset:0;background:rgba(15,23,42,0.7);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;">
        <div style="background:#fff;width:100%;max-width:520px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
          <div style="background:#0891b2;color:#fff;padding:12px 16px;font-weight:900;display:flex;justify-content:space-between;align-items:center;">
            <span>✏️ செய்முறை மையம் திருத்தம் (${esc24(code)})</span>
            <button type="button" onclick="document.getElementById('admPrac12CrudModalV1124').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:900;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;">
            <div style="display:flex;gap:10px;">
              <div style="flex:1;"><label style="font-size:0.78rem;font-weight:800;">Zone</label><select id="prac12EditZoneV1124" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:800;"><option value="Z1" ${c.zone==="Z1"?"selected":""}>Z1</option><option value="Z2" ${c.zone==="Z2"?"selected":""}>Z2</option></select></div>
              <div style="flex:1;"><label style="font-size:0.78rem;font-weight:800;">மைய எண்</label><input id="prac12EditCodeV1124" value="${esc24(c.centreCode)}" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:800;"></div>
            </div>
            <div><label style="font-size:0.78rem;font-weight:800;">செய்முறைத் தேர்வு மையப் பள்ளி (Host School)</label><select id="prac12EditHostV1124" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:700;">${getHssOptionsHtmlV1124(c.hostUNo)}</select></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
              <button type="button" onclick="document.getElementById('admPrac12CrudModalV1124').remove()" class="btn btn-outline btn-sm">✕ Close</button>
              <button type="button" onclick="window.submitEdit12thPracCentreV1124('${esc24(code)}')" class="btn btn-primary btn-sm" style="background:#0891b2;border-color:#0891b2;font-weight:900;">💾 Save</button>
            </div>
          </div>
        </div>
      </div>`;
    const old = document.getElementById("admPrac12CrudModalV1124"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", html);
  };

  window.submitEdit12thPracCentreV1124 = async function(oldCode) {
    const data = window._ceosvgPrac12LiveDataV1124;
    const c = data && data.centres.find(x => String(x.centreCode) === String(oldCode));
    if (!c) return;
    const oldHost = c.hostUNo;
    const newZone = document.getElementById("prac12EditZoneV1124").value;
    const newCode = (document.getElementById("prac12EditCodeV1124").value || "").trim();
    const newHost = document.getElementById("prac12EditHostV1124").value;
    if (!newCode || !newHost) return;
    const m = getMasterSchools24().find(s => String(s.uNo) === String(newHost));
    c.zone = newZone;
    c.centreCode = newCode;
    c.hostUNo = newHost;
    if (m) { c.centreName = m.nameEn; c.hostNameEn = m.nameEn; c.hostNameTa = m.nameTa || m.nameEn; c.block = m.block || ""; }
    if (Array.isArray(c.schools) && c.schools.length) {
      c.schools[0] = Object.assign({}, c.schools[0], { uNo: newHost, schoolName: m ? m.nameEn : newHost, nameEn: m ? m.nameEn : newHost, nameTa: m ? (m.nameTa || m.nameEn) : newHost, isHost: true });
    }
    const mod = document.getElementById("admPrac12CrudModalV1124"); if (mod) mod.remove();
    const affected = [oldHost, newHost, ...(c.schools || []).map(s => s.uNo)];
    await persistPrac12DataAndSchoolsV1124(affected);
    window.renderAdmin12thPracPanelV1124();
    if (typeof showToast === "function") showToast(`✅ மையம் ${newCode} புதுப்பிக்கப்பட்டது.`, "#0f766e");
  };

  window.openAddAttached12thPracSchoolModalV1124 = function(code) {
    const html = `
      <div id="admPrac12CrudModalV1124" style="position:fixed;inset:0;background:rgba(15,23,42,0.7);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;">
        <div style="background:#fff;width:100%;max-width:520px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
          <div style="background:#15803d;color:#fff;padding:12px 16px;font-weight:900;display:flex;justify-content:space-between;align-items:center;">
            <span>➕ இணைப்புப் பள்ளி சேர் (மையம்: ${esc24(code)})</span>
            <button type="button" onclick="document.getElementById('admPrac12CrudModalV1124').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:900;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;">
            <div><label style="font-size:0.78rem;font-weight:800;">இணைக்க வேண்டிய மேல்நிலைப்பள்ளி</label><select id="prac12AttSchoolV1124" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:700;">${getHssOptionsHtmlV1124("")}</select></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
              <button type="button" onclick="document.getElementById('admPrac12CrudModalV1124').remove()" class="btn btn-outline btn-sm">✕ Close</button>
              <button type="button" onclick="window.submitAddAttached12thPracSchoolV1124('${esc24(code)}')" class="btn btn-primary btn-sm" style="background:#15803d;border-color:#15803d;font-weight:900;">💾 Save</button>
            </div>
          </div>
        </div>
      </div>`;
    const old = document.getElementById("admPrac12CrudModalV1124"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", html);
  };

  window.submitAddAttached12thPracSchoolV1124 = async function(code) {
    const data = window._ceosvgPrac12LiveDataV1124;
    const c = data && data.centres.find(x => String(x.centreCode) === String(code));
    const uNo = document.getElementById("prac12AttSchoolV1124").value;
    if (!c || !uNo) return;
    if ((c.schools || []).some(s => String(s.uNo) === String(uNo))) return showPortalAlertToastV1131("இப்பள்ளி ஏற்கனவே இம்மையத்தில் உள்ளது.");
    const m = getMasterSchools24().find(s => String(s.uNo) === String(uNo));
    c.schools.push({ uNo, schoolName: m ? m.nameEn : uNo, nameEn: m ? m.nameEn : uNo, nameTa: m ? (m.nameTa || m.nameEn) : uNo, isHost: false, matched: Boolean(m) });
    const mod = document.getElementById("admPrac12CrudModalV1124"); if (mod) mod.remove();
    await persistPrac12DataAndSchoolsV1124([uNo]);
    window.renderAdmin12thPracPanelV1124();
    if (typeof showToast === "function") showToast(`✅ U.${uNo} இணைப்புப் பள்ளியாகச் சேர்க்கப்பட்டது.`, "#15803d");
  };

  window.openMove12thPracSchoolModalV1124 = function(fromCode, uNo) {
    const data = window._ceosvgPrac12LiveDataV1124;
    if (!data) return;
    const opts = data.centres.filter(c => String(c.centreCode) !== String(fromCode)).map(c =>
      `<option value="${esc24(c.centreCode)}">${esc24(c.zone)} • மையம் ${esc24(c.centreCode)} — ${esc24(c.hostNameTa || c.centreName)}</option>`
    ).join("");
    const html = `
      <div id="admPrac12CrudModalV1124" style="position:fixed;inset:0;background:rgba(15,23,42,0.7);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;">
        <div style="background:#fff;width:100%;max-width:520px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
          <div style="background:#0284c7;color:#fff;padding:12px 16px;font-weight:900;display:flex;justify-content:space-between;align-items:center;">
            <span>⇄ பள்ளியை வேறொரு செய்முறை மையத்திற்கு மாற்று (U.${esc24(uNo)})</span>
            <button type="button" onclick="document.getElementById('admPrac12CrudModalV1124').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:900;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;">
            <div style="font-size:0.8rem;color:#334155;">தற்போதைய மையம்: <strong>${esc24(fromCode)}</strong></div>
            <div><label style="font-size:0.78rem;font-weight:800;">புதிய செய்முறைத் தேர்வு மையம்</label><select id="prac12MoveTargetV1124" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:700;">${opts}</select></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
              <button type="button" onclick="document.getElementById('admPrac12CrudModalV1124').remove()" class="btn btn-outline btn-sm">✕ Close</button>
              <button type="button" onclick="window.submitMove12thPracSchoolV1124('${esc24(fromCode)}','${esc24(uNo)}')" class="btn btn-primary btn-sm" style="background:#0284c7;border-color:#0284c7;font-weight:900;">⇄ Move &amp; Save</button>
            </div>
          </div>
        </div>
      </div>`;
    const old = document.getElementById("admPrac12CrudModalV1124"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", html);
  };

  window.submitMove12thPracSchoolV1124 = async function(fromCode, uNo) {
    const data = window._ceosvgPrac12LiveDataV1124;
    const toCode = document.getElementById("prac12MoveTargetV1124").value;
    const src = data && data.centres.find(c => String(c.centreCode) === String(fromCode));
    const dst = data && data.centres.find(c => String(c.centreCode) === String(toCode));
    if (!src || !dst) return;
    const idx = (src.schools || []).findIndex((s, i) => i > 0 && String(s.uNo) === String(uNo));
    if (idx < 0) return;
    const [moved] = src.schools.splice(idx, 1);
    moved.isHost = false;
    dst.schools.push(moved);
    const mod = document.getElementById("admPrac12CrudModalV1124"); if (mod) mod.remove();
    await persistPrac12DataAndSchoolsV1124([uNo]);
    window.renderAdmin12thPracPanelV1124();
    if (typeof showToast === "function") showToast(`✅ U.${uNo} மையம் ${toCode}-க்கு மாற்றப்பட்டது.`, "#0284c7");
  };

  window.remove12thPracSchoolV1124 = async function(code, uNo) {
    if (!confirm(`U.${uNo} பள்ளியை மையம் ${code}-இலிருந்து நீக்கவா?`)) return;
    const data = window._ceosvgPrac12LiveDataV1124;
    const c = data && data.centres.find(x => String(x.centreCode) === String(code));
    if (!c) return;
    c.schools = (c.schools || []).filter((s, i) => i === 0 || String(s.uNo) !== String(uNo));
    await persistPrac12DataAndSchoolsV1124([uNo]);
    window.renderAdmin12thPracPanelV1124();
    if (typeof showToast === "function") showToast(`✅ U.${uNo} இணைப்பு நீக்கப்பட்டது.`, "#d97706");
  };

  window.delete12thPracCentreV1124 = async function(code) {
    if (!confirm(`செய்முறை மையம் ${code}-ஐ முழுமையாக நீக்கவா?`)) return;
    const data = window._ceosvgPrac12LiveDataV1124;
    const c = data && data.centres.find(x => String(x.centreCode) === String(code));
    if (!c) return;
    const affected = (c.schools || []).map(s => s.uNo);
    data.centres = data.centres.filter(x => String(x.centreCode) !== String(code));
    await persistPrac12DataAndSchoolsV1124(affected);
    window.renderAdmin12thPracPanelV1124();
    if (typeof showToast === "function") showToast(`✅ செய்முறை மையம் ${code} நீக்கப்பட்டது.`, "#b91c1c");
  };

  window.exportAdmin12thPracCsvV1124 = function() {
    const data = window._ceosvgPrac12LiveDataV1124;
    if (!data || !data.centres || !data.centres.length) return showPortalAlertToastV1131("தரவு இல்லை.");
    recomputePrac12TotalsV1124(data);
    const lines = [["S.No", "Zone", "Centre No", "Role", "U.No", "School Name", "Block", "Live +2 Students"]];
    let sn = 1;
    data.centres.forEach(c => {
      (c.schools || []).forEach((s, idx) => {
        lines.push([sn++, c.zone, c.centreCode, idx === 0 ? "Practical Centre (Host)" : "Attached School", s.uNo, s.nameEn || s.schoolName, s.block || "", s.liveCount || 0]);
      });
    });
    const csv = "\uFEFF" + lines.map(r => r.map(v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = "SIVAGANGAI_12th_Practical_Centres.csv";
    a.click();
  };

  window.printAdmin12thPracReportV1124 = function() {
    const data = window._ceosvgPrac12LiveDataV1124;
    if (!data || !data.centres || !data.centres.length) return showPortalAlertToastV1131("தரவு இல்லை.");
    recomputePrac12TotalsV1124(data);
    const area = document.getElementById("printReportArea") || document.getElementById("printArea");
    if (!area) return;
    const rowsHtml = data.centres.map((c, i) => {
      const att = (c.schools || []).slice(1).map(s => `[U.${esc24(s.uNo)}] ${esc24(s.nameTa || s.schoolName)} (${s.liveCount || 0})`).join("<br>");
      return `<tr><td style="text-align:center;">${i + 1}</td><td style="text-align:center;font-weight:700;">${esc24(c.zone)}</td><td style="text-align:center;font-weight:900;">${esc24(c.centreCode)}</td><td><strong>[U.${esc24(c.hostUNo)}] ${esc24(c.hostNameTa || c.centreName)}</strong></td><td>${att || "-"}</td><td style="text-align:center;font-weight:800;">${c.totalCandidates || 0}</td></tr>`;
    }).join("");
    area.innerHTML = `<div style="font-family:sans-serif;padding:12px;">
      <div style="text-align:center;margin-bottom:10px;">
        <div style="font-size:1.05rem;font-weight:900;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை மாவட்டம்</div>
        <div style="font-size:0.9rem;font-weight:800;color:#0f766e;">12-ஆம் வகுப்பு செய்முறைத் தேர்வு மையங்கள் &amp; இணைப்புப் பள்ளிகள் பட்டியல்</div>
        <div style="font-size:0.75rem;color:#475569;">மொத்த மையங்கள்: ${data.summary.totalCentres} | இணைப்புள்ள மையங்கள்: ${data.summary.mergedCentres} | மொத்தப் பள்ளிகள்: ${data.summary.totalSchools} | +2 மாணவர்: ${(data.summary.totalCandidates||0).toLocaleString("en-IN")}</div>
      </div>
      <table border="1" cellpadding="4" style="width:100%;border-collapse:collapse;font-size:0.74rem;">
        <thead><tr style="background:#e2e8f0;"><th>வ.எண்</th><th>Zone</th><th>மைய எண்</th><th>செய்முறைத் தேர்வு மையம் (Host)</th><th>இணைப்புப் பள்ளிகள் (Attached)</th><th>+2 மாணவர்</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
    window.print();
  };

  // [v11.47] Consolidated into single unified renderer window.renderSchoolAllExamCentresBannerV1147 below

  // [v11.47] Managed by event-driven initCeosvgD1HydrationCoordinatorV1147
})();


/* ============================================================================
 * CEOSVG v11.25: 10th (SSLC) SCIENCE PRACTICAL EXAM CENTRES MANAGER
 * - Reads SIVAGANGAI_10th_Practical_Centres_2026.xlsx (merged CENTRE NO =>
 *   1st row = Practical Centre Host, subsequent rows = Attached Schools)
 * - Live Portal 10th Strength (with Excel Strength fallback), Add Centre /
 *   Edit / Add Attached School / Move School / Remove, D1 Sync, CSV, Print A4,
 *   and School Portal 10th Practical Centre Banner
 * ============================================================================ */
(function initCeosvg10thPracticalCentresV1125() {
  const PRAC10_CLOUD_PATH = "ceosvg_live/stores/CEOSVG_PRACTICAL_10TH_MAPPING_V1";
  const PRAC10_LIST_KEY = "CEOSVG_PRACTICAL_CENTRES_10";
  const PRAC10_LOCAL_KEY = "CEOSVG_PRACTICAL_10TH_MAPPING_V1";
  window._ceosvgPrac10LiveDataV1125 = window._ceosvgPrac10LiveDataV1125 || null;
  window._ceosvgPrac10DraftV1125 = null;

  function esc25(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getMasterSchools25() {
    if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) && masterSchools.length) return masterSchools;
    if (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) return INITIAL_MASTER_SCHOOLS;
    return [];
  }

  function getLive10thCountV1125(uNo, fallbackCount) {
    if (typeof window.getPortalLiveExamStrengthV1126 === "function") {
      return window.getPortalLiveExamStrengthV1126(uNo, "10", fallbackCount);
    }
    const u = String(uNo || "").trim();
    if (u && typeof getSchoolFixedPortal10And12Strength === "function") {
      try {
        const st = getSchoolFixedPortal10And12Strength(u);
        if (st && st.sslc && Number(st.sslc.grand || 0) > 0) return Number(st.sslc.grand);
      } catch (e) {}
    }
    return Number(fallbackCount || 0);
  }

  function recomputePrac10TotalsV1125(data) {
    if (!data || !Array.isArray(data.centres)) return data;
    const msList = getMasterSchools25();
    const byUNo = {};
    msList.forEach(s => { if (s && s.uNo != null) byUNo[String(s.uNo).trim()] = s; });

    let totalSchools = 0, totalAttached = 0, mergedCentres = 0, matchedSchools = 0, totalCandidates = 0;
    data.centres.forEach(c => {
      const hostM = byUNo[String(c.hostUNo || "").trim()] || null;
      if (hostM) {
        c.hostNameTa = hostM.nameTa || hostM.nameEn || c.hostNameEn || c.centreName;
        c.hostNameEn = hostM.nameEn || c.centreName;
        c.hostDge = hostM.dgeNo || c.hostDge || "";
        c.block = hostM.block || c.block || "";
      }
      if (!Array.isArray(c.schools)) c.schools = [];
      let cTotal = 0;
      c.schools.forEach((s, idx) => {
        const m = byUNo[String(s.uNo || "").trim()] || null;
        if (m) {
          s.matched = true;
          s.nameTa = m.nameTa || m.nameEn || s.schoolName;
          s.nameEn = m.nameEn || s.schoolName;
          s.dgeCode = m.dgeNo || s.dgeCode || "";
          s.block = m.block || "";
          matchedSchools++;
        } else {
          s.matched = false;
        }
        s.isHost = (idx === 0 || (s.uNo && String(s.uNo).trim() === String(c.hostUNo || "").trim()));
        s.liveCount = getLive10thCountV1125(s.uNo, s.count || 0);
        cTotal += Number(s.liveCount || 0);
        totalSchools++;
        if (!s.isHost) totalAttached++;
      });
      if (c.schools.length > 1) mergedCentres++;
      c.totalCandidates = cTotal;
      totalCandidates += cTotal;
    });
    data.summary = {
      totalCentres: data.centres.length,
      mergedCentres,
      standaloneCentres: Math.max(0, data.centres.length - mergedCentres),
      totalSchools,
      totalAttached,
      matchedSchools,
      unmatchedSchools: Math.max(0, totalSchools - matchedSchools),
      totalCandidates
    };
    return data;
  }

  // [v11.47] Unified Single 4-Tab Switcher (10th DCS | 12th DCS | 10th Practical | 12th Practical)
  window.switchAdminDcsTabV1122 = function(tab) {
    window._ebsLiveEnrollMapCacheV1118 = null;
    if (typeof window.syncAll4LiveCentresToEbsDropdownsV1126 === "function") {
      try { window.syncAll4LiveCentresToEbsDropdownsV1126(); } catch (e) {}
    }
    const p10 = document.getElementById("admDcs10PaneWrapV1122");
    const p12 = document.getElementById("admDcs12PaneWrapV1122");
    const p10Prac = document.getElementById("admDcs10PracPaneWrapV1125");
    const p12Prac = document.getElementById("admDcs12PracPaneWrapV1124");
    const b10 = document.getElementById("admDcsTabBtn10V1122");
    const b12 = document.getElementById("admDcsTabBtn12V1122");
    const b10Prac = document.getElementById("admDcsTabBtn10PracV1125");
    const b12Prac = document.getElementById("admDcsTabBtn12PracV1124");
    const mode = (tab === "10prac" || tab === "12prac" || tab === "12") ? tab : "10";

    if (p10) p10.style.display = mode === "10" ? "block" : "none";
    if (p12) p12.style.display = mode === "12" ? "block" : "none";
    if (p10Prac) p10Prac.style.display = mode === "10prac" ? "block" : "none";
    if (p12Prac) p12Prac.style.display = mode === "12prac" ? "block" : "none";

    if (b10) {
      b10.style.background = mode === "10" ? "linear-gradient(135deg,#ea580c,#c2410c)" : "#fff";
      b10.style.color = mode === "10" ? "#fff" : "#9a3412";
      b10.style.borderColor = mode === "10" ? "#ea580c" : "#cbd5e1";
    }
    if (b12) {
      b12.style.background = mode === "12" ? "linear-gradient(135deg,#6d28d9,#7c3aed)" : "#fff";
      b12.style.color = mode === "12" ? "#fff" : "#4c1d95";
      b12.style.borderColor = mode === "12" ? "#7c3aed" : "#cbd5e1";
    }
    if (b10Prac) {
      b10Prac.style.background = mode === "10prac" ? "linear-gradient(135deg,#0284c7,#0369a1)" : "#fff";
      b10Prac.style.color = mode === "10prac" ? "#fff" : "#0369a1";
      b10Prac.style.borderColor = mode === "10prac" ? "#0284c7" : "#cbd5e1";
    }
    if (b12Prac) {
      b12Prac.style.background = mode === "12prac" ? "linear-gradient(135deg,#0f766e,#0891b2)" : "#fff";
      b12Prac.style.color = mode === "12prac" ? "#fff" : "#0f766e";
      b12Prac.style.borderColor = mode === "12prac" ? "#0891b2" : "#cbd5e1";
    }

    if (mode === "10prac") window.renderAdmin10thPracPanelV1125();
    else if (mode === "12prac") { if (typeof window.renderAdmin12thPracPanelV1124 === "function") window.renderAdmin12thPracPanelV1124(); }
    else if (mode === "12") { if (typeof window.renderAdmin12thDcsMappingPanelV1122 === "function") window.renderAdmin12thDcsMappingPanelV1122(); }
    else { if (typeof window.renderAdmin10thDcsMappingPanelV1119 === "function") window.renderAdmin10thDcsMappingPanelV1119(); }
  };

  async function persistPrac10DataAndSchoolsV1125(affectedUNos) {
    const data = window._ceosvgPrac10LiveDataV1125;
    if (!data || !Array.isArray(data.centres)) return false;
    recomputePrac10TotalsV1125(data);
    data.updatedAt = new Date().toISOString();

    try { localStorage.setItem(PRAC10_LOCAL_KEY, JSON.stringify(data)); } catch (e) {}

    let ok = false;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(PRAC10_CLOUD_PATH), {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
        });
        ok = Boolean(r && r.ok);
      }
    } catch (e) {}

    const list10Prac = data.centres.map((c, idx) => ({
      sn: idx + 1,
      centreNo: c.centreCode,
      uNo: c.hostUNo || "",
      block: c.block || "-",
      centreName: c.hostNameEn || c.centreName,
      nameTa: c.hostNameTa || c.centreName,
      attachedCount: Math.max(0, (c.schools || []).length - 1),
      totalSchools: (c.schools || []).length,
      totalCandidates: c.totalCandidates || 0
    }));
    if (typeof safeSetStorage === "function") safeSetStorage(PRAC10_LIST_KEY, list10Prac, true);
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        await fetch(buildFirebaseEndpoint("ceosvg_live/stores/" + PRAC10_LIST_KEY), {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(list10Prac)
        });
      }
    } catch (e) {}

    const uNoSet = new Set((affectedUNos || []).map(x => String(x || "").trim()).filter(Boolean));
    if (uNoSet.size > 0) {
      const linkByUNo = {};
      data.centres.forEach(c => {
        (c.schools || []).forEach((s, idx) => {
          const u = String(s.uNo || "").trim();
          if (u && uNoSet.has(u)) {
            linkByUNo[u] = {
              centreNo: c.centreCode,
              hostUNo: c.hostUNo || "",
              hostNameTa: c.hostNameTa || c.centreName,
              hostNameEn: c.hostNameEn || c.centreName,
              is10thPracHost: (idx === 0 || u === String(c.hostUNo || "").trim()),
              attachedSchoolsCount: Math.max(0, (c.schools || []).length - 1),
              updatedAt: data.updatedAt
            };
          }
        });
      });
      const listU = Array.from(uNoSet);
      for (let i = 0; i < listU.length; i += 10) {
        const chunk = listU.slice(i, i + 10);
        await Promise.all(chunk.map(async (uNo) => {
          const newLink = linkByUNo[uNo] || null;
          const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : (schoolExtraDataStore[uNo] = schoolExtraDataStore[uNo] || {});
          if (newLink) ext.prac10Link = newLink;
          else delete ext.prac10Link;
          try {
            if (typeof buildFirebaseEndpoint === "function") {
              await fetch(buildFirebaseEndpoint(`ceosvg_live/school_extra/${uNo}/prac10Link`), {
                method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(newLink)
              });
            }
          } catch (e) {}
        }));
      }
    }
    return ok;
  }

  function parse10thPracExcelWorkbookV1125(wb, fileName) {
    const msList = getMasterSchools25();
    const byUNo = {}, byDge = {}, byName = {};
    msList.forEach(s => {
      if (!s) return;
      if (s.uNo != null) byUNo[String(s.uNo).trim()] = s;
      if (s.dgeNo) byDge[String(s.dgeNo).toUpperCase().replace(/[^A-Z0-9]/g, "")] = s;
      if (s.nameEn) byName[String(s.nameEn).toUpperCase().replace(/[^A-Z0-9]/g, "")] = s;
    });

    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
    const merges = ws["!merges"] || [];
    const mergeMap = {};
    merges.forEach(mg => {
      const topRef = XLSX.utils.encode_cell({ r: mg.s.r, c: mg.s.c });
      const topVal = ws[topRef] ? ws[topRef].v : "";
      for (let rr = mg.s.r; rr <= mg.e.r; rr++) {
        for (let cc = mg.s.c; cc <= mg.e.c; cc++) {
          mergeMap[`${rr}:${cc}`] = { sRow: mg.s.r, eRow: mg.e.r, topVal };
        }
      }
    });

    let headerIdx = 0;
    let colCentre = -1, colUNo = -1, colDge = -1, colName = -1, colStrength = -1;
    for (let i = 0; i < Math.min(12, rows.length); i++) {
      const r = rows[i].map(x => String(x || "").replace(/\s+/g, " ").trim().toUpperCase());
      const cCen = r.findIndex(h => h.includes("CENTRE NO") || h.includes("CENTRE NUM") || h.includes("CENTER NO") || h === "CENTRE");
      const cU = r.findIndex(h => h === "U.NO" || h === "U.N0" || h === "UNO" || h.includes("UNIQUE") || h.includes("UN.NO"));
      const cNm = r.findIndex(h => h.includes("NAME OF THE SCHOOL") || h.includes("CENTRE NAME") || h.includes("SCHOOL NAME"));
      if (cCen >= 0 && (cU >= 0 || cNm >= 0)) {
        headerIdx = i;
        colCentre = cCen;
        colUNo = cU;
        colName = cNm;
        colDge = r.findIndex(h => h.includes("SCHOOL NO") || h.includes("DGE"));
        colStrength = r.findIndex(h => h === "STRENGTH" || h.includes("CANDIDATE") || h === "TOTAL");
        break;
      }
    }
    if (colCentre < 0) {
      colCentre = 1; colUNo = 2; colDge = 3; colName = 4; colStrength = 7;
    }

    const centres = [];
    let curCentre = null;
    for (let rIdx = headerIdx + 1; rIdx < rows.length; rIdx++) {
      const row = rows[rIdx] || [];
      const rawCentre = colCentre >= 0 ? String(row[colCentre] || "").trim() : "";
      const rawUNo = colUNo >= 0 ? String(row[colUNo] || "").trim() : "";
      const rawDge = colDge >= 0 ? String(row[colDge] || "").trim().toUpperCase() : "";
      const rawName = colName >= 0 ? String(row[colName] || "").trim() : "";
      const rawStr = colStrength >= 0 ? Number(row[colStrength] || 0) : 0;

      if (!rawCentre && !rawUNo && !rawName) continue;
      if (/^TOTAL$/i.test(rawName) || /^GRAND TOTAL/i.test(rawName)) continue;

      const mgInfo = mergeMap[`${rIdx}:${colCentre}`];
      let isHostRow = false;
      let effectiveCentreNo = rawCentre;
      if (mgInfo) {
        effectiveCentreNo = String(mgInfo.topVal != null ? mgInfo.topVal : rawCentre).trim();
        isHostRow = (rIdx === mgInfo.sRow);
      } else if (rawCentre) {
        isHostRow = true;
      } else {
        isHostRow = false;
        effectiveCentreNo = curCentre ? curCentre.centreCode : "";
      }

      const cleanUNo = rawUNo.replace(/[^0-9]/g, "");
      const m = (cleanUNo && byUNo[cleanUNo])
        || (rawDge && byDge[rawDge.replace(/[^A-Z0-9]/g, "")])
        || (rawName && byName[rawName.toUpperCase().replace(/[^A-Z0-9]/g, "")])
        || null;

      const resolvedUNo = m ? String(m.uNo) : cleanUNo;
      const schoolObj = {
        uNo: resolvedUNo,
        dgeCode: m ? (m.dgeNo || rawDge) : rawDge,
        schoolName: rawName || (m ? m.nameEn : ""),
        nameEn: m ? m.nameEn : rawName,
        nameTa: m ? (m.nameTa || m.nameEn) : rawName,
        block: m ? (m.block || "") : "",
        count: Number.isFinite(rawStr) ? rawStr : 0,
        matched: Boolean(m),
        isHost: isHostRow,
        liveCount: getLive10thCountV1125(resolvedUNo, Number.isFinite(rawStr) ? rawStr : 0)
      };

      if (isHostRow || !curCentre) {
        curCentre = {
          centreCode: effectiveCentreNo || ("P10-" + (centres.length + 1)),
          centreName: schoolObj.nameEn || schoolObj.schoolName,
          hostUNo: schoolObj.uNo,
          hostNameEn: schoolObj.nameEn,
          hostNameTa: schoolObj.nameTa,
          hostDge: schoolObj.dgeCode,
          block: schoolObj.block,
          schools: [schoolObj]
        };
        centres.push(curCentre);
      } else {
        curCentre.schools.push(schoolObj);
      }
    }

    return recomputePrac10TotalsV1125({
      sourceFile: fileName || "SIVAGANGAI_10th_Practical_Centres_2026.xlsx",
      uploadedAt: new Date().toISOString(),
      centres
    });
  }

  window.openAdmin10thPracUploadModalV1125 = function() {
    let modal = document.getElementById("admPrac10UploadModalV1125");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admPrac10UploadModalV1125";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.74);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;";
      modal.innerHTML = `
        <div style="background:#fff;width:100%;max-width:980px;max-height:92vh;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.4);">
          <div style="background:linear-gradient(135deg,#0284c7,#0369a1);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:1.02rem;font-weight:900;">🧪 10-ஆம் வகுப்பு அறிவியல் செய்முறைத் தேர்வு மையங்கள் Excel பதிவேற்றம் (SSLC Practical)</div>
              <div style="font-size:0.75rem;opacity:0.93;">CENTRE NO Merge செய்யப்பட்டிருப்பின் முதல் வரிசை = செய்முறைத் தேர்வு மையம் (Host), கீழுள்ள வரிசைகள் = இணைப்புப் பள்ளிகள் (Attached) எனத் தானாகப் பிரிக்கப்படும்.</div>
            </div>
            <button type="button" onclick="document.getElementById('admPrac10UploadModalV1125').style.display='none'" style="background:rgba(255,255,255,0.22);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;overflow-y:auto;flex:1;">
            <div style="border:2px dashed #0284c7;background:#f0f9ff;border-radius:12px;padding:14px;text-align:center;">
              <div style="font-weight:900;color:#075985;margin-bottom:6px;">📂 10th Practical Centre Excel (.xlsx / .xls / .csv) கோப்பைத் தேர்ந்தெடுக்கவும்</div>
              <div style="font-size:0.76rem;color:#0369a1;margin-bottom:8px;">எ.கா: <code>SIVAGANGAI_10th_Practical_Centres_2026.xlsx</code></div>
              <input type="file" id="admPrac10FileInputV1125" accept=".xlsx,.xls,.csv" onchange="window.handleAdmin10thPracFileSelectV1125(this)" style="font-size:0.84rem;font-weight:700;padding:6px;background:#fff;border:1px solid #7dd3fc;border-radius:8px;">
            </div>
            <div id="admPrac10PreviewAreaV1125" style="margin-top:12px;"></div>
          </div>
          <div style="padding:10px 16px;background:#f8fafc;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div id="admPrac10StatusMsgV1125" style="font-size:0.78rem;font-weight:800;color:#0369a1;">தயார் நிலை</div>
            <div style="display:flex;gap:8px;">
              <button type="button" onclick="document.getElementById('admPrac10UploadModalV1125').style.display='none'" class="btn btn-outline btn-sm" style="font-weight:800;">✕ Close</button>
              <button type="button" id="admPrac10SaveBtnV1125" disabled onclick="window.saveAdmin10thPracDraftToD1V1125()" class="btn btn-primary btn-sm" style="font-weight:900;background:#0284c7;border-color:#0284c7;">💾 Save &amp; Sync to D1</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(modal);
    }
    window._ceosvgPrac10DraftV1125 = null;
    const inp = document.getElementById("admPrac10FileInputV1125"); if (inp) inp.value = "";
    const prev = document.getElementById("admPrac10PreviewAreaV1125"); if (prev) prev.innerHTML = "";
    const btn = document.getElementById("admPrac10SaveBtnV1125"); if (btn) btn.disabled = true;
    const st = document.getElementById("admPrac10StatusMsgV1125"); if (st) st.textContent = "தயார் நிலை — Excel கோப்பைத் தேர்ந்தெடுக்கவும்";
    modal.style.display = "flex";
  };

  window.handleAdmin10thPracFileSelectV1125 = async function(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    const prev = document.getElementById("admPrac10PreviewAreaV1125");
    const st = document.getElementById("admPrac10StatusMsgV1125");
    const btn = document.getElementById("admPrac10SaveBtnV1125");
    if (st) st.textContent = "⏳ Excel கோப்பு படிக்கப்படுகிறது...";
    try {
      if (typeof XLSX === "undefined") throw new Error("XLSX நூலகம் கிடைக்கவில்லை.");
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const parsed = parse10thPracExcelWorkbookV1125(wb, file.name);
      if (!parsed.centres.length) throw new Error("10th செய்முறைத் தேர்வு மையத் தரவு கண்டறியப்படவில்லை.");
      window._ceosvgPrac10DraftV1125 = parsed;
      const sm = parsed.summary;

      const sampleRows = parsed.centres.slice(0, 25).map((c, i) => {
        const att = (c.schools || []).slice(1);
        const attHtml = att.length
          ? att.map(a => `<div style="font-size:0.72rem;color:#0369a1;">↳ <strong>[U.${esc25(a.uNo || "-")}]</strong> ${esc25(a.nameTa || a.schoolName)} (${a.liveCount || 0})</div>`).join("")
          : `<span style="font-size:0.72rem;color:#94a3b8;">தனி மையம் (இணைப்புப் பள்ளி இல்லை)</span>`;
        return `<tr>
          <td style="text-align:center;">${i + 1}</td>
          <td style="text-align:center;font-weight:900;color:#0369a1;">${esc25(c.centreCode)}</td>
          <td><strong>[U.${esc25(c.hostUNo)}] ${esc25(c.hostNameTa || c.centreName)}</strong></td>
          <td>${attHtml}</td>
          <td style="text-align:center;font-weight:900;">${c.totalCandidates || 0}</td>
        </tr>`;
      }).join("");

      if (prev) {
        prev.innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:10px;">
            <div style="background:#f0f9ff;border:1.5px solid #0284c7;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#0369a1;">மொத்த 10th செய்முறை மையங்கள்</div><div style="font-size:1.3rem;font-weight:900;color:#0c4a6e;">${sm.totalCentres}</div></div>
            <div style="background:#eff6ff;border:1.5px solid #3b82f6;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#1d4ed8;">இணைப்புள்ள மையங்கள் (Merged)</div><div style="font-size:1.3rem;font-weight:900;color:#1e3a8a;">${sm.mergedCentres}</div><div style="font-size:0.68rem;color:#1d4ed8;font-weight:700;">இணைப்புப் பள்ளிகள்: ${sm.totalAttached}</div></div>
            <div style="background:#f0fdf4;border:1.5px solid #22c55e;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#15803d;">போர்டல் பொருத்தம் (U.No)</div><div style="font-size:1.3rem;font-weight:900;color:#14532d;">${sm.matchedSchools} / ${sm.totalSchools}</div></div>
            <div style="background:#fff7ed;border:1.5px solid #f97316;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#c2410c;">மொத்த 10th மாணவர் (Live)</div><div style="font-size:1.3rem;font-weight:900;color:#9a3412;">${(sm.totalCandidates || 0).toLocaleString("en-IN")}</div></div>
          </div>
          <div style="max-height:300px;overflow:auto;border:1px solid #cbd5e1;border-radius:8px;">
            <table style="width:100%;border-collapse:collapse;font-size:0.76rem;">
              <thead style="position:sticky;top:0;background:#0369a1;color:#fff;">
                <tr><th style="padding:6px;">#</th><th style="padding:6px;">மைய எண்</th><th style="padding:6px;text-align:left;">செய்முறைத் தேர்வு மையம் (Host School)</th><th style="padding:6px;text-align:left;">இணைப்புப் பள்ளிகள் (Attached)</th><th style="padding:6px;">10th மாணவர்</th></tr>
              </thead>
              <tbody>${sampleRows}</tbody>
            </table>
          </div>
          ${parsed.centres.length > 25 ? `<div style="font-size:0.72rem;color:#64748b;margin-top:4px;text-align:right;">முதல் 25 மையங்கள் காட்டப்பட்டுள்ளன (மொத்தம் ${parsed.centres.length} மையங்கள்).</div>` : ""}`;
      }
      if (btn) btn.disabled = false;
      if (st) st.textContent = `✅ ${sm.totalCentres} செய்முறை மையங்கள் (${sm.totalSchools} பள்ளிகள்) படிக்கப்பட்டன. Save & Sync கிளிக் செய்யவும்.`;
    } catch (err) {
      if (prev) prev.innerHTML = `<div style="background:#fef2f2;border:1px solid #fca5a5;color:#991b1b;padding:10px;border-radius:8px;font-weight:800;">⚠️ பிழை: ${esc25(err.message || err)}</div>`;
      if (st) st.textContent = "❌ கோப்பைப் படிப்பதில் பிழை";
    }
  };

  window.saveAdmin10thPracDraftToD1V1125 = async function() {
    const draft = window._ceosvgPrac10DraftV1125;
    if (!draft) return;
    const btn = document.getElementById("admPrac10SaveBtnV1125");
    const st = document.getElementById("admPrac10StatusMsgV1125");
    if (btn) btn.disabled = true;
    if (st) st.textContent = "☁️ Cloudflare D1-இல் சேமிக்கப்படுகிறது...";
    window._ceosvgPrac10LiveDataV1125 = draft;
    const allUNos = [];
    draft.centres.forEach(c => (c.schools || []).forEach(s => { if (s.uNo) allUNos.push(s.uNo); }));
    const ok = await persistPrac10DataAndSchoolsV1125(allUNos);
    if (st) st.textContent = ok ? "✅ வெற்றிகரமாக D1-இல் சேமிக்கப்பட்டது!" : "⚠️ உலாவியில் சேமிக்கப்பட்டது (D1 இணைப்பைச் சரிபார்க்கவும்)";
    if (typeof showToast === "function") showToast(`✅ ${draft.centres.length} 10th செய்முறைத் தேர்வு மையங்கள் D1-இல் சேமிக்கப்பட்டன!`, "#0284c7");
    window.switchAdminDcsTabV1122("10prac");
    setTimeout(() => {
      const m = document.getElementById("admPrac10UploadModalV1125");
      if (m) m.style.display = "none";
      if (btn) btn.disabled = false;
    }, 600);
  };

  window.loadAdmin10thPracFromD1V1125 = async function(showMsg) {
    let loaded = null;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(PRAC10_CLOUD_PATH));
        if (r && r.ok) {
          const j = await r.json();
          if (j && Array.isArray(j.centres) && j.centres.length) loaded = j;
        }
      }
    } catch (e) {}
    if (!loaded) {
      try {
        const raw = localStorage.getItem(PRAC10_LOCAL_KEY);
        if (raw) {
          const j = JSON.parse(raw);
          if (j && Array.isArray(j.centres) && j.centres.length) loaded = j;
        }
      } catch (e) {}
    }
    if (loaded) {
      window._ceosvgPrac10LiveDataV1125 = recomputePrac10TotalsV1125(loaded);
      if (showMsg && typeof showToast === "function") showToast(`✅ ${loaded.centres.length} 10th செய்முறை மையங்கள் D1-இலிருந்து புதுப்பிக்கப்பட்டன.`, "#0284c7");
    } else if (showMsg && typeof showToast === "function") {
      showToast("ℹ️ 10th செய்முறை மையத் தரவு இன்னும் பதிவேற்றப்படவில்லை.", "#d97706");
    }
    window.renderAdmin10thPracPanelV1125();
    if (typeof window.renderSchool10thExamCentreBannerV1121 === "function") window.renderSchool10thExamCentreBannerV1121();
  };

  window.renderAdmin10thPracPanelV1125 = function() {
    const body = document.getElementById("admDcs10PracBodyV1125");
    const meta = document.getElementById("admDcs10PracSummaryMetaV1125");
    if (!body) return;
    const data = window._ceosvgPrac10LiveDataV1125;
    if (!data || !Array.isArray(data.centres) || !data.centres.length) {
      body.innerHTML = `<div style="padding:18px;background:#f0f9ff;border:1.5px dashed #0284c7;border-radius:10px;color:#075985;font-weight:700;">
        🧪 10-ஆம் வகுப்பு அறிவியல் செய்முறைத் தேர்வு மையங்கள் இன்னும் பதிவேற்றப்படவில்லை.<br>
        மேலுள்ள <strong>🧪 10th செய்முறை Excel பதிவேற்று</strong> பொத்தானைக் கிளிக் செய்து <code>SIVAGANGAI_10th_Practical_Centres_2026.xlsx</code> கோப்பைப் பதிவேற்றவும்.
      </div>`;
      return;
    }

    recomputePrac10TotalsV1125(data);
    const sm = data.summary;
    if (meta) {
      meta.innerHTML = `மொத்த செய்முறை மையங்கள்: <strong style="color:#0369a1;">${sm.totalCentres}</strong> &nbsp;|&nbsp; இணைப்புப் பள்ளிகள் உள்ள மையங்கள்: <strong style="color:#1d4ed8;">${sm.mergedCentres}</strong> (${sm.totalAttached} இணைப்புப் பள்ளிகள்) &nbsp;|&nbsp; மொத்தப் பள்ளிகள்: <strong>${sm.totalSchools}</strong> &nbsp;|&nbsp; 10th மாணவர்கள் (Live): <strong style="color:#c2410c;">${(sm.totalCandidates || 0).toLocaleString("en-IN")}</strong>`;
    }

    const q = (document.getElementById("admPrac10SearchV1125")?.value || "").trim().toLowerCase();
    const fMode = document.getElementById("admPrac10FilterV1125")?.value || "ALL";

    const filtered = data.centres.filter(c => {
      if (fMode === "MERGED" && (c.schools || []).length <= 1) return false;
      if (fMode === "SINGLE" && (c.schools || []).length > 1) return false;
      if (!q) return true;
      const blob = [c.centreCode, c.hostUNo, c.hostDge, c.hostNameTa, c.hostNameEn, c.block,
        ...(c.schools || []).map(s => `${s.uNo} ${s.dgeCode} ${s.nameTa} ${s.nameEn} ${s.schoolName}`)
      ].join(" ").toLowerCase();
      return blob.includes(q);
    });

    const rowsHtml = filtered.map((c, idx) => {
      const host = (c.schools && c.schools[0]) ? c.schools[0] : { uNo: c.hostUNo, nameTa: c.hostNameTa, liveCount: 0 };
      const attached = (c.schools || []).slice(1);
      const attHtml = attached.length
        ? attached.map(a => `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:4px 6px;margin-top:4px;background:#f0f9ff;border:1px solid #bae6fd;border-radius:6px;">
            <div style="font-size:0.75rem;color:#0c4a6e;">
              <span style="background:#0284c7;color:#fff;font-size:0.66rem;font-weight:900;padding:1px 5px;border-radius:4px;">U.${esc25(a.uNo || "-")}</span>
              <strong>${esc25(a.nameTa || a.nameEn || a.schoolName)}</strong>
              <span style="color:#c2410c;font-weight:800;">(${a.liveCount || 0})</span>
            </div>
            <div style="display:flex;gap:4px;flex-shrink:0;">
              <button type="button" onclick="window.openMove10thPracSchoolModalV1125('${esc25(c.centreCode)}','${esc25(a.uNo || a.schoolName)}')" title="வேறொரு மையத்திற்கு மாற்று" style="border:1px solid #0284c7;background:#e0f2fe;color:#0369a1;border-radius:5px;padding:1px 6px;font-size:0.69rem;font-weight:900;cursor:pointer;">⇄ Move</button>
              <button type="button" onclick="window.remove10thPracSchoolV1125('${esc25(c.centreCode)}','${esc25(a.uNo || a.schoolName)}')" title="இணைப்பை நீக்கு" style="border:1px solid #fca5a5;background:#fef2f2;color:#b91c1c;border-radius:5px;padding:1px 6px;font-size:0.69rem;font-weight:900;cursor:pointer;">✕</button>
            </div>
          </div>`).join("")
        : `<span style="font-size:0.74rem;color:#94a3b8;font-style:italic;">இணைப்புப் பள்ளிகள் இல்லை (தனி மையம்)</span>`;

      return `<tr style="border-bottom:1px solid #e2e8f0;background:${attached.length ? "#ffffff" : "#f8fafc"};">
        <td style="padding:7px 6px;text-align:center;font-weight:800;color:#64748b;">${idx + 1}</td>
        <td style="padding:7px 6px;text-align:center;font-weight:900;font-size:0.9rem;color:#0369a1;">${esc25(c.centreCode)}</td>
        <td style="padding:7px 8px;">
          <div style="font-weight:900;color:#0f294a;font-size:0.8rem;">
            <span style="background:#fef08a;color:#0f294a;padding:1px 6px;border-radius:4px;font-size:0.71rem;margin-right:4px;">U.${esc25(host.uNo || c.hostUNo)}</span>
            ${esc25(c.hostNameTa || c.hostNameEn || c.centreName)}
          </div>
          <div style="font-size:0.71rem;color:#475569;margin-top:2px;">${esc25(c.hostDge || "")} ${c.block ? "• " + esc25(c.block) : ""} &nbsp;•&nbsp; மையப் பள்ளி 10th: <strong>${host.liveCount || 0}</strong></div>
        </td>
        <td style="padding:7px 8px;">${attHtml}</td>
        <td style="padding:7px 6px;text-align:center;font-weight:900;color:#c2410c;">${c.totalCandidates || 0}</td>
        <td style="padding:7px 6px;text-align:center;white-space:nowrap;">
          <button type="button" onclick="window.openEdit10thPracCentreModalV1125('${esc25(c.centreCode)}')" style="border:1px solid #0284c7;background:#f0f9ff;color:#0369a1;border-radius:6px;padding:3px 7px;font-size:0.71rem;font-weight:900;cursor:pointer;margin-right:3px;">✏️ Edit</button>
          <button type="button" onclick="window.openAddAttached10thPracSchoolModalV1125('${esc25(c.centreCode)}')" style="border:1px solid #16a34a;background:#f0fdf4;color:#15803d;border-radius:6px;padding:3px 7px;font-size:0.71rem;font-weight:900;cursor:pointer;margin-right:3px;">➕ பள்ளி</button>
          <button type="button" onclick="window.delete10thPracCentreV1125('${esc25(c.centreCode)}')" style="border:1px solid #fca5a5;background:#fef2f2;color:#b91c1c;border-radius:6px;padding:3px 7px;font-size:0.71rem;font-weight:900;cursor:pointer;">🗑️</button>
        </td>
      </tr>`;
    }).join("");

    const ctrlBar = document.getElementById("admPrac10ControlsV1125");
    if (!ctrlBar) {
      body.innerHTML = `
        <div id="admPrac10ControlsV1125" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;text-align:left;">
          <input type="text" id="admPrac10SearchV1125" placeholder="🔍 மைய எண், U.No, DGE எண் அல்லது பள்ளிப் பெயர் தேடு..." oninput="window.renderAdmin10thPracPanelV1125()" style="flex:1;min-width:220px;padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.82rem;font-weight:700;">
          <select id="admPrac10FilterV1125" onchange="window.renderAdmin10thPracPanelV1125()" style="padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.82rem;font-weight:800;color:#0f294a;">
            <option value="ALL">அனைத்து மையங்கள் (${sm.totalCentres})</option>
            <option value="MERGED">இணைப்புப் பள்ளிகள் உள்ளவை (${sm.mergedCentres})</option>
            <option value="SINGLE">தனி மையங்கள் மட்டும் (${sm.standaloneCentres})</option>
          </select>
        </div>
        <div id="admPrac10TableWrapV1125" style="max-height:540px;overflow:auto;border:1.5px solid #bae6fd;border-radius:10px;text-align:left;"></div>`;
    }
    const tw = document.getElementById("admPrac10TableWrapV1125");
    if (tw) {
      tw.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:0.79rem;">
          <thead style="position:sticky;top:0;z-index:2;background:linear-gradient(135deg,#0284c7,#0369a1);color:#fff;">
            <tr>
              <th style="padding:8px 6px;width:40px;">#</th>
              <th style="padding:8px 6px;width:84px;">மைய எண்</th>
              <th style="padding:8px 8px;text-align:left;">10th செய்முறைத் தேர்வு மையம் (Host School)</th>
              <th style="padding:8px 8px;text-align:left;">இணைப்புப் பள்ளிகள் (Attached Schools)</th>
              <th style="padding:8px 6px;width:85px;">10th மாணவர்</th>
              <th style="padding:8px 6px;width:155px;">செயல்கள்</th>
            </tr>
          </thead>
          <tbody>${rowsHtml || `<tr><td colspan="6" style="padding:18px;text-align:center;color:#64748b;">பொருந்தும் மையங்கள் இல்லை.</td></tr>`}</tbody>
        </table>`;
    }
  };

  function getAllSchoolsOptionsHtmlV1125(selectedUNo) {
    return getMasterSchools25().slice().sort((a, b) => Number(a.uNo) - Number(b.uNo)).map(s =>
      `<option value="${esc25(s.uNo)}" ${String(s.uNo) === String(selectedUNo) ? "selected" : ""}>U.${esc25(s.uNo)} — ${esc25(s.nameTa || s.nameEn)} (${esc25(s.block || "")})</option>`
    ).join("");
  }

  window.openAddNew10thPracCentreModalV1125 = function() {
    const html = `
      <div id="admPrac10CrudModalV1125" style="position:fixed;inset:0;background:rgba(15,23,42,0.7);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;">
        <div style="background:#fff;width:100%;max-width:520px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
          <div style="background:#0284c7;color:#fff;padding:12px 16px;font-weight:900;display:flex;justify-content:space-between;align-items:center;">
            <span>➕ புதிய 10th செய்முறைத் தேர்வு மையம் சேர்</span>
            <button type="button" onclick="document.getElementById('admPrac10CrudModalV1125').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:900;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;">
            <div><label style="font-size:0.78rem;font-weight:800;">செய்முறை மைய எண் (Centre No) *</label><input id="prac10AddCodeV1125" placeholder="எ.கா: 306" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:800;"></div>
            <div><label style="font-size:0.78rem;font-weight:800;">செய்முறைத் தேர்வு மையப் பள்ளி (Host School) *</label><select id="prac10AddHostV1125" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:700;">${getAllSchoolsOptionsHtmlV1125("")}</select></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
              <button type="button" onclick="document.getElementById('admPrac10CrudModalV1125').remove()" class="btn btn-outline btn-sm">✕ Close</button>
              <button type="button" onclick="window.submitAddNew10thPracCentreV1125()" class="btn btn-primary btn-sm" style="background:#0284c7;border-color:#0284c7;font-weight:900;">💾 Save</button>
            </div>
          </div>
        </div>
      </div>`;
    const old = document.getElementById("admPrac10CrudModalV1125"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", html);
  };

  window.submitAddNew10thPracCentreV1125 = async function() {
    const code = (document.getElementById("prac10AddCodeV1125").value || "").trim();
    const hostUNo = document.getElementById("prac10AddHostV1125").value;
    if (!code || !hostUNo) return showPortalAlertToastV1131("மைய எண் மற்றும் பள்ளியைத் தேர்ந்தெடுக்கவும்.");
    if (!window._ceosvgPrac10LiveDataV1125) window._ceosvgPrac10LiveDataV1125 = { sourceFile: "Manual", centres: [] };
    const data = window._ceosvgPrac10LiveDataV1125;
    if (data.centres.some(c => String(c.centreCode) === code)) return showPortalAlertToastV1131("இந்த மைய எண் ஏற்கனவே உள்ளது!");
    const m = getMasterSchools25().find(s => String(s.uNo) === String(hostUNo));
    data.centres.push({
      centreCode: code, hostUNo,
      centreName: m ? m.nameEn : hostUNo,
      hostNameEn: m ? m.nameEn : hostUNo,
      hostNameTa: m ? (m.nameTa || m.nameEn) : hostUNo,
      hostDge: m ? (m.dgeNo || "") : "",
      block: m ? m.block : "",
      schools: [{ uNo: hostUNo, dgeCode: m ? (m.dgeNo || "") : "", schoolName: m ? m.nameEn : hostUNo, nameEn: m ? m.nameEn : hostUNo, nameTa: m ? (m.nameTa || m.nameEn) : hostUNo, isHost: true, matched: Boolean(m) }]
    });
    const mod = document.getElementById("admPrac10CrudModalV1125"); if (mod) mod.remove();
    await persistPrac10DataAndSchoolsV1125([hostUNo]);
    window.renderAdmin10thPracPanelV1125();
    if (typeof showToast === "function") showToast(`✅ 10th செய்முறை மையம் ${code} சேர்க்கப்பட்டது.`, "#0284c7");
  };

  window.openEdit10thPracCentreModalV1125 = function(code) {
    const data = window._ceosvgPrac10LiveDataV1125;
    const c = data && data.centres.find(x => String(x.centreCode) === String(code));
    if (!c) return;
    const html = `
      <div id="admPrac10CrudModalV1125" style="position:fixed;inset:0;background:rgba(15,23,42,0.7);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;">
        <div style="background:#fff;width:100%;max-width:520px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
          <div style="background:#0369a1;color:#fff;padding:12px 16px;font-weight:900;display:flex;justify-content:space-between;align-items:center;">
            <span>✏️ 10th செய்முறை மையம் திருத்தம் (${esc25(code)})</span>
            <button type="button" onclick="document.getElementById('admPrac10CrudModalV1125').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:900;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;">
            <div><label style="font-size:0.78rem;font-weight:800;">மைய எண்</label><input id="prac10EditCodeV1125" value="${esc25(c.centreCode)}" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:800;"></div>
            <div><label style="font-size:0.78rem;font-weight:800;">செய்முறைத் தேர்வு மையப் பள்ளி (Host School)</label><select id="prac10EditHostV1125" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:700;">${getAllSchoolsOptionsHtmlV1125(c.hostUNo)}</select></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
              <button type="button" onclick="document.getElementById('admPrac10CrudModalV1125').remove()" class="btn btn-outline btn-sm">✕ Close</button>
              <button type="button" onclick="window.submitEdit10thPracCentreV1125('${esc25(code)}')" class="btn btn-primary btn-sm" style="background:#0369a1;border-color:#0369a1;font-weight:900;">💾 Save</button>
            </div>
          </div>
        </div>
      </div>`;
    const old = document.getElementById("admPrac10CrudModalV1125"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", html);
  };

  window.submitEdit10thPracCentreV1125 = async function(oldCode) {
    const data = window._ceosvgPrac10LiveDataV1125;
    const c = data && data.centres.find(x => String(x.centreCode) === String(oldCode));
    if (!c) return;
    const oldHost = c.hostUNo;
    const newCode = (document.getElementById("prac10EditCodeV1125").value || "").trim();
    const newHost = document.getElementById("prac10EditHostV1125").value;
    if (!newCode || !newHost) return;
    const m = getMasterSchools25().find(s => String(s.uNo) === String(newHost));
    c.centreCode = newCode;
    c.hostUNo = newHost;
    if (m) { c.centreName = m.nameEn; c.hostNameEn = m.nameEn; c.hostNameTa = m.nameTa || m.nameEn; c.hostDge = m.dgeNo || ""; c.block = m.block || ""; }
    if (Array.isArray(c.schools) && c.schools.length) {
      c.schools[0] = Object.assign({}, c.schools[0], { uNo: newHost, dgeCode: m ? (m.dgeNo || "") : "", schoolName: m ? m.nameEn : newHost, nameEn: m ? m.nameEn : newHost, nameTa: m ? (m.nameTa || m.nameEn) : newHost, isHost: true });
    }
    const mod = document.getElementById("admPrac10CrudModalV1125"); if (mod) mod.remove();
    await persistPrac10DataAndSchoolsV1125([oldHost, newHost, ...(c.schools || []).map(s => s.uNo)]);
    window.renderAdmin10thPracPanelV1125();
    if (typeof showToast === "function") showToast(`✅ 10th மையம் ${newCode} புதுப்பிக்கப்பட்டது.`, "#0284c7");
  };

  window.openAddAttached10thPracSchoolModalV1125 = function(code) {
    const html = `
      <div id="admPrac10CrudModalV1125" style="position:fixed;inset:0;background:rgba(15,23,42,0.7);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;">
        <div style="background:#fff;width:100%;max-width:520px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
          <div style="background:#15803d;color:#fff;padding:12px 16px;font-weight:900;display:flex;justify-content:space-between;align-items:center;">
            <span>➕ இணைப்புப் பள்ளி சேர் (10th மையம்: ${esc25(code)})</span>
            <button type="button" onclick="document.getElementById('admPrac10CrudModalV1125').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:900;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;">
            <div><label style="font-size:0.78rem;font-weight:800;">இணைக்க வேண்டிய பள்ளி</label><select id="prac10AttSchoolV1125" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:700;">${getAllSchoolsOptionsHtmlV1125("")}</select></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
              <button type="button" onclick="document.getElementById('admPrac10CrudModalV1125').remove()" class="btn btn-outline btn-sm">✕ Close</button>
              <button type="button" onclick="window.submitAddAttached10thPracSchoolV1125('${esc25(code)}')" class="btn btn-primary btn-sm" style="background:#15803d;border-color:#15803d;font-weight:900;">💾 Save</button>
            </div>
          </div>
        </div>
      </div>`;
    const old = document.getElementById("admPrac10CrudModalV1125"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", html);
  };

  window.submitAddAttached10thPracSchoolV1125 = async function(code) {
    const data = window._ceosvgPrac10LiveDataV1125;
    const c = data && data.centres.find(x => String(x.centreCode) === String(code));
    const uNo = document.getElementById("prac10AttSchoolV1125").value;
    if (!c || !uNo) return;
    if ((c.schools || []).some(s => String(s.uNo) === String(uNo))) return showPortalAlertToastV1131("இப்பள்ளி ஏற்கனவே இம்மையத்தில் உள்ளது.");
    const m = getMasterSchools25().find(s => String(s.uNo) === String(uNo));
    c.schools.push({ uNo, dgeCode: m ? (m.dgeNo || "") : "", schoolName: m ? m.nameEn : uNo, nameEn: m ? m.nameEn : uNo, nameTa: m ? (m.nameTa || m.nameEn) : uNo, isHost: false, matched: Boolean(m) });
    const mod = document.getElementById("admPrac10CrudModalV1125"); if (mod) mod.remove();
    await persistPrac10DataAndSchoolsV1125([uNo]);
    window.renderAdmin10thPracPanelV1125();
    if (typeof showToast === "function") showToast(`✅ U.${uNo} இணைப்புப் பள்ளியாகச் சேர்க்கப்பட்டது.`, "#15803d");
  };

  window.openMove10thPracSchoolModalV1125 = function(fromCode, key) {
    const data = window._ceosvgPrac10LiveDataV1125;
    if (!data) return;
    const opts = data.centres.filter(c => String(c.centreCode) !== String(fromCode)).map(c =>
      `<option value="${esc25(c.centreCode)}">மையம் ${esc25(c.centreCode)} — ${esc25(c.hostNameTa || c.centreName)}</option>`
    ).join("");
    const html = `
      <div id="admPrac10CrudModalV1125" style="position:fixed;inset:0;background:rgba(15,23,42,0.7);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;">
        <div style="background:#fff;width:100%;max-width:520px;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.35);">
          <div style="background:#0284c7;color:#fff;padding:12px 16px;font-weight:900;display:flex;justify-content:space-between;align-items:center;">
            <span>⇄ பள்ளியை வேறொரு 10th செய்முறை மையத்திற்கு மாற்று</span>
            <button type="button" onclick="document.getElementById('admPrac10CrudModalV1125').remove()" style="background:rgba(255,255,255,0.2);color:#fff;border:none;border-radius:6px;padding:4px 10px;cursor:pointer;font-weight:900;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;">
            <div style="font-size:0.8rem;color:#334155;">தற்போதைய மையம்: <strong>${esc25(fromCode)}</strong> (${esc25(key)})</div>
            <div><label style="font-size:0.78rem;font-weight:800;">புதிய 10th செய்முறைத் தேர்வு மையம்</label><select id="prac10MoveTargetV1125" style="width:100%;padding:7px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:700;">${opts}</select></div>
            <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
              <button type="button" onclick="document.getElementById('admPrac10CrudModalV1125').remove()" class="btn btn-outline btn-sm">✕ Close</button>
              <button type="button" onclick="window.submitMove10thPracSchoolV1125('${esc25(fromCode)}','${esc25(key)}')" class="btn btn-primary btn-sm" style="background:#0284c7;border-color:#0284c7;font-weight:900;">⇄ Move &amp; Save</button>
            </div>
          </div>
        </div>
      </div>`;
    const old = document.getElementById("admPrac10CrudModalV1125"); if (old) old.remove();
    document.body.insertAdjacentHTML("beforeend", html);
  };

  window.submitMove10thPracSchoolV1125 = async function(fromCode, key) {
    const data = window._ceosvgPrac10LiveDataV1125;
    const toCode = document.getElementById("prac10MoveTargetV1125").value;
    const src = data && data.centres.find(c => String(c.centreCode) === String(fromCode));
    const dst = data && data.centres.find(c => String(c.centreCode) === String(toCode));
    if (!src || !dst) return;
    const idx = (src.schools || []).findIndex((s, i) => i > 0 && (String(s.uNo) === String(key) || String(s.schoolName) === String(key)));
    if (idx < 0) return;
    const [moved] = src.schools.splice(idx, 1);
    moved.isHost = false;
    dst.schools.push(moved);
    const mod = document.getElementById("admPrac10CrudModalV1125"); if (mod) mod.remove();
    await persistPrac10DataAndSchoolsV1125(moved.uNo ? [moved.uNo] : []);
    window.renderAdmin10thPracPanelV1125();
    if (typeof showToast === "function") showToast(`✅ பள்ளி மையம் ${toCode}-க்கு மாற்றப்பட்டது.`, "#0284c7");
  };

  window.remove10thPracSchoolV1125 = async function(code, key) {
    if (!confirm(`இப்பள்ளியை (${key}) 10th செய்முறை மையம் ${code}-இலிருந்து நீக்கவா?`)) return;
    const data = window._ceosvgPrac10LiveDataV1125;
    const c = data && data.centres.find(x => String(x.centreCode) === String(code));
    if (!c) return;
    const target = (c.schools || []).find((s, i) => i > 0 && (String(s.uNo) === String(key) || String(s.schoolName) === String(key)));
    c.schools = (c.schools || []).filter((s, i) => i === 0 || (String(s.uNo) !== String(key) && String(s.schoolName) !== String(key)));
    await persistPrac10DataAndSchoolsV1125(target && target.uNo ? [target.uNo] : []);
    window.renderAdmin10thPracPanelV1125();
    if (typeof showToast === "function") showToast(`✅ இணைப்பு நீக்கப்பட்டது.`, "#d97706");
  };

  window.delete10thPracCentreV1125 = async function(code) {
    if (!confirm(`10th செய்முறை மையம் ${code}-ஐ முழுமையாக நீக்கவா?`)) return;
    const data = window._ceosvgPrac10LiveDataV1125;
    const c = data && data.centres.find(x => String(x.centreCode) === String(code));
    if (!c) return;
    const affected = (c.schools || []).map(s => s.uNo).filter(Boolean);
    data.centres = data.centres.filter(x => String(x.centreCode) !== String(code));
    await persistPrac10DataAndSchoolsV1125(affected);
    window.renderAdmin10thPracPanelV1125();
    if (typeof showToast === "function") showToast(`✅ 10th செய்முறை மையம் ${code} நீக்கப்பட்டது.`, "#b91c1c");
  };

  window.exportAdmin10thPracCsvV1125 = function() {
    const data = window._ceosvgPrac10LiveDataV1125;
    if (!data || !data.centres || !data.centres.length) return showPortalAlertToastV1131("தரவு இல்லை.");
    recomputePrac10TotalsV1125(data);
    const lines = [["S.No", "Centre No", "Role", "U.No", "DGE Code", "School Name", "Block", "Live 10th Students"]];
    let sn = 1;
    data.centres.forEach(c => {
      (c.schools || []).forEach((s, idx) => {
        lines.push([sn++, c.centreCode, idx === 0 ? "Practical Centre (Host)" : "Attached School", s.uNo, s.dgeCode || "", s.nameEn || s.schoolName, s.block || "", s.liveCount || 0]);
      });
    });
    const csv = "\uFEFF" + lines.map(r => r.map(v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = "SIVAGANGAI_10th_Practical_Centres.csv";
    a.click();
  };

  window.printAdmin10thPracReportV1125 = function() {
    const data = window._ceosvgPrac10LiveDataV1125;
    if (!data || !data.centres || !data.centres.length) return showPortalAlertToastV1131("தரவு இல்லை.");
    recomputePrac10TotalsV1125(data);
    const area = document.getElementById("printReportArea") || document.getElementById("printArea");
    if (!area) return;
    const rowsHtml = data.centres.map((c, i) => {
      const att = (c.schools || []).slice(1).map(s => `[U.${esc25(s.uNo || "-")}] ${esc25(s.nameTa || s.schoolName)} (${s.liveCount || 0})`).join("<br>");
      return `<tr><td style="text-align:center;">${i + 1}</td><td style="text-align:center;font-weight:900;">${esc25(c.centreCode)}</td><td><strong>[U.${esc25(c.hostUNo)}] ${esc25(c.hostNameTa || c.centreName)}</strong></td><td>${att || "-"}</td><td style="text-align:center;font-weight:800;">${c.totalCandidates || 0}</td></tr>`;
    }).join("");
    area.innerHTML = `<div style="font-family:sans-serif;padding:12px;">
      <div style="text-align:center;margin-bottom:10px;">
        <div style="font-size:1.05rem;font-weight:900;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை மாவட்டம்</div>
        <div style="font-size:0.9rem;font-weight:800;color:#0369a1;">10-ஆம் வகுப்பு அறிவியல் செய்முறைத் தேர்வு மையங்கள் &amp; இணைப்புப் பள்ளிகள் பட்டியல்</div>
        <div style="font-size:0.75rem;color:#475569;">மொத்த மையங்கள்: ${data.summary.totalCentres} | இணைப்புள்ள மையங்கள்: ${data.summary.mergedCentres} | மொத்தப் பள்ளிகள்: ${data.summary.totalSchools} | 10th மாணவர்: ${(data.summary.totalCandidates||0).toLocaleString("en-IN")}</div>
      </div>
      <table border="1" cellpadding="4" style="width:100%;border-collapse:collapse;font-size:0.74rem;">
        <thead><tr style="background:#e2e8f0;"><th>வ.எண்</th><th>மைய எண்</th><th>10th செய்முறைத் தேர்வு மையம் (Host)</th><th>இணைப்புப் பள்ளிகள் (Attached)</th><th>10th மாணவர்</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
    window.print();
  };

  // [v11.47] Consolidated into single unified renderer window.renderSchoolAllExamCentresBannerV1147 below

  // [v11.47] Managed by event-driven initCeosvgD1HydrationCoordinatorV1147
})();


/* ============================================================================
 * CEOSVG v11.26: UNIFIED LIVE PORTAL STRENGTH (ALL 4 CENTRE TABS) +
 * DIRECT LIVE SYNC OF ALL 4 CENTRE LISTS INTO EBS FORM 3 & FORM 4 DROPDOWNS
 * ============================================================================ */
(function initCeosvgCentresLiveStrengthAndEbsDropdownSyncV1126() {
  // 1. Authoritative Live Portal 10th / 12th Student Strength Lookup
  window.getPortalLiveExamStrengthV1126 = function(uNo, classLevel, fallbackCount) {
    const u = String(uNo || "").trim();
    const is12 = String(classLevel) === "12";
    if (!u) return Number(fallbackCount || 0);
    try {
      if (typeof getSchoolFixedPortal10And12Strength === "function") {
        const st = getSchoolFixedPortal10And12Strength(u);
        if (st) {
          const val = is12 ? Number(st.hsc2 && st.hsc2.grand || 0) : Number(st.sslc && st.sslc.grand || 0);
          if (val > 0) return val;
        }
      }
    } catch (e) {}
    // Direct fallback to schoolExtraDataStore[uNo] live classes / hssGroups
    try {
      const ext = (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore) ? schoolExtraDataStore[u] : null;
      if (ext) {
        if (is12 && ext.hssGroups && Array.isArray(ext.hssGroups["12"]) && ext.hssGroups["12"].length) {
          let sum12 = 0;
          ext.hssGroups["12"].forEach(gr => {
            sum12 += Number(gr.tm_b || 0) + Number(gr.tm_g || 0) + Number(gr.em_b || 0) + Number(gr.em_g || 0);
          });
          if (sum12 > 0) return sum12;
        }
        const cls = ext.students && ext.students[is12 ? "12" : "10"];
        if (cls && typeof cls === "object") {
          const tot = Number(cls.tm_b || 0) + Number(cls.tm_g || 0) + Number(cls.em_b || 0) + Number(cls.em_g || 0);
          if (tot > 0) return tot;
          const bg = Number(cls.boys || 0) + Number(cls.girls || 0);
          if (bg > 0) return bg;
          if (Number(cls.total || 0) > 0) return Number(cls.total);
        }
      }
    } catch (e) {}
    return Number(fallbackCount || 0);
  };

  // 2. Sync ALL 4 Live Uploaded Exam Centre Lists directly into EBS Form 3 & Form 4 Dropdowns
  function formatCentreOptionV1126(c, includeZone) {
    if (!c) return "";
    const code = String(c.centreCode || c.centreNo || "").trim();
    const zone = (includeZone && c.zone) ? (String(c.zone).trim().toUpperCase() + "-") : "";
    const name = String(c.hostNameEn || c.centreName || c.hostNameTa || "").trim();
    const uNo = String(c.hostUNo || c.uNo || "").trim();
    if (!code && !name) return "";
    return `${zone}${code}${code && name ? " - " : ""}${name}${uNo ? " (U.NO:" + uNo + ")" : ""}`.trim();
  }

  window.syncAll4LiveCentresToEbsDropdownsV1126 = function() {
    try {
      const dd = (typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA) ? EBS_DROPDOWN_DATA : null;

      // (A) 10th Public Exam Centres -> EBS_DROPDOWN_DATA.sslcExamCentres
      const d10 = window._ceosvgDcs10LiveDataV1119;
      if (d10 && Array.isArray(d10.centres) && d10.centres.length > 0 && dd) {
        const list10 = Array.from(new Set(d10.centres.map(c => formatCentreOptionV1126(c, false)).filter(Boolean)));
        if (list10.length) dd.sslcExamCentres = list10;
      }

      // (B) 12th Public Exam Centres -> EBS_DROPDOWN_DATA.hseExamCentres
      const d12 = window._ceosvgDcs12LiveDataV1122;
      if (d12 && Array.isArray(d12.centres) && d12.centres.length > 0 && dd) {
        const list12 = Array.from(new Set(d12.centres.map(c => formatCentreOptionV1126(c, false)).filter(Boolean)));
        if (list12.length) dd.hseExamCentres = list12;
      }

      // (C) 10th Science Practical Centres -> EBS_DROPDOWN_DATA.practicalCentres10 + CEOSVG_PRACTICAL_CENTRES_10_V1
      const p10 = window._ceosvgPrac10LiveDataV1125;
      if (p10 && Array.isArray(p10.centres) && p10.centres.length > 0) {
        const listP10 = Array.from(new Set(p10.centres.map(c => formatCentreOptionV1126(c, false)).filter(Boolean)));
        if (listP10.length) {
          if (dd) dd.practicalCentres10 = listP10;
          if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_PRACTICAL_CENTRES_10_V1", listP10, true);
        }
      }

      // (D) 12th Practical Centres -> EBS_DROPDOWN_DATA.practicalCentres12 + CEOSVG_PRACTICAL_CENTRES_12_V1
      const p12 = window._ceosvgPrac12LiveDataV1124;
      if (p12 && Array.isArray(p12.centres) && p12.centres.length > 0) {
        const listP12 = Array.from(new Set(p12.centres.map(c => formatCentreOptionV1126(c, true)).filter(Boolean)));
        if (listP12.length) {
          if (dd) dd.practicalCentres12 = listP12;
          if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_PRACTICAL_CENTRES_12_V1", listP12, true);
        }
      }

      if (dd && typeof safeSetStorage === "function") {
        safeSetStorage("CEOSVG_EBS_DROPDOWN_LIVE_V5", dd, true);
      }
    } catch (e) {}
  };

  // Override practical centre dropdown getters so EBS Form 3 & 4 ALWAYS read the live uploaded lists first!
  window.getUpdatedPracticalCentres10List = function() {
    const p10 = window._ceosvgPrac10LiveDataV1125;
    if (p10 && Array.isArray(p10.centres) && p10.centres.length > 0) {
      return Array.from(new Set(p10.centres.map(c => formatCentreOptionV1126(c, false)).filter(Boolean)));
    }
    const saved = (typeof safeGetStorage === "function") ? safeGetStorage("CEOSVG_PRACTICAL_CENTRES_10_V1", null) : null;
    if (Array.isArray(saved) && saved.length > 0) return saved.slice();
    return (typeof EBS_DROPDOWN_DATA === "object" && Array.isArray(EBS_DROPDOWN_DATA.practicalCentres10)) ? EBS_DROPDOWN_DATA.practicalCentres10.slice() : [];
  };

  window.getUpdatedPracticalCentres12List = function() {
    const p12 = window._ceosvgPrac12LiveDataV1124;
    if (p12 && Array.isArray(p12.centres) && p12.centres.length > 0) {
      return Array.from(new Set(p12.centres.map(c => formatCentreOptionV1126(c, true)).filter(Boolean)));
    }
    const saved = (typeof safeGetStorage === "function") ? safeGetStorage("CEOSVG_PRACTICAL_CENTRES_12_V1", null) : null;
    if (Array.isArray(saved) && saved.length > 0) return saved.slice();
    return (typeof EBS_DROPDOWN_DATA === "object" && Array.isArray(EBS_DROPDOWN_DATA.practicalCentres12)) ? EBS_DROPDOWN_DATA.practicalCentres12.slice() : [];
  };

  // Also ensure legacy syncAllPortalCentreDropdownsFromManagers delegates to our 4-list sync
  window.syncAllPortalCentreDropdownsFromManagers = function() {
    window.syncAll4LiveCentresToEbsDropdownsV1126();
  };

  // [v11.47] Cache invalidation & EBS sync merged directly into single 4-tab switchAdminDcsTabV1122

  // [v11.47] Replaced by event-driven initCeosvgD1HydrationCoordinatorV1147 (zero polling delays)
})();


/* ============================================================================
 * CEOSVG v11.27: CLEAN FOCUSED HEADER MODE ON #admin/centres (MOD 13)
 * - Hides bulky Master Control Panel, Maintenance Bar, Role Strip, and
 *   Single-Window button ONLY when Exam Centres (#admPaneCentres) is active
 * - Shows only Back/Home + Title + Logout right under the main blue banner
 * - Restores all Admin chrome cleanly when returning to Dashboard or other tabs
 * ============================================================================ */
(function initCeosvgCentresCleanHeaderV1127() {
  window.applyCentresCleanHeaderModeV1127 = function(activeTab) {
    try {
      const pane = document.getElementById("admPaneCentres");
      const isCentres = (activeTab === "centres") || Boolean(pane && pane.style.display !== "none");
      const hideIds = ["admSuperAdminMasterHeaderBox", "admMaintenanceMasterBoxV1032", "admActiveOfficerRoleBanner"];
      hideIds.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (isCentres) {
          if (el.dataset.v1127OrigDisplay === undefined) el.dataset.v1127OrigDisplay = el.style.display || "";
          el.style.display = "none";
        } else if (el.dataset.v1127OrigDisplay !== undefined) {
          el.style.display = el.dataset.v1127OrigDisplay;
          delete el.dataset.v1127OrigDisplay;
        }
      });
      const swBtn = document.getElementById("admBreadcrumbSingleWinBtnV1127");
      const homeBtn = document.getElementById("admCentresQuickHomeBtnV1127");
      const logoutBtn = document.getElementById("admCentresQuickLogoutBtnV1127");
      if (swBtn) swBtn.style.display = isCentres ? "none" : "";
      if (homeBtn) homeBtn.style.display = isCentres ? "inline-flex" : "none";
      if (logoutBtn) logoutBtn.style.display = isCentres ? "inline-flex" : "none";
    } catch (e) {}
  };

  if (typeof window.switchAdminTab === "function" && !window._ceosvgSwitchAdminTabWrappedV1127) {
    window._ceosvgSwitchAdminTabWrappedV1127 = true;
    const _origSwitchTab27 = window.switchAdminTab;
    window.switchAdminTab = function(tab) {
      const res = _origSwitchTab27.apply(this, arguments);
      window.applyCentresCleanHeaderModeV1127(tab);
      return res;
    };
  }

  if (typeof window.returnToAdminDashboard === "function" && !window._ceosvgRetDashWrappedV1127) {
    window._ceosvgRetDashWrappedV1127 = true;
    const _origRet27 = window.returnToAdminDashboard;
    window.returnToAdminDashboard = function() {
      const res = _origRet27.apply(this, arguments);
      window.applyCentresCleanHeaderModeV1127("home");
      return res;
    };
  }

  window.addEventListener("hashchange", () => setTimeout(() => window.applyCentresCleanHeaderModeV1127(), 80));
  // [v11.47] Clean header mode applied synchronously & on ceosvg:d1-hydrated
})();


/* ============================================================================
 * CEOSVG v11.29: PASSWORD RESET VIA REGISTERED SCHOOL EMAIL OTP
 * (Placed in lightweight portal-infra-modules.js so 2MB portal-core.js stays untouched)
 * ============================================================================ */
(function initCeosvgEmailPasswordResetOtpV1129() {
  window.onResetIdType = function(val) {
    const s = (typeof findSchoolByUNoOrUdise === "function") ? findSchoolByUNoOrUdise(val) : null;
    const el = document.getElementById("resetSchoolPreview");
    const otpWrap = document.getElementById("resetOtpSectionWrap");
    const passWrap = document.getElementById("resetNewPassWrap");
    if (typeof _resetOtpSession !== "undefined") {
      _resetOtpSession = { uNo: "", otpCode: "", channel: "email", target: "", verified: false, sentAt: 0 };
    }
    if (passWrap) { passWrap.style.opacity = "1"; passWrap.style.pointerEvents = "auto"; }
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
    const authRec = (typeof schoolAuthStore !== "undefined" && schoolAuthStore[s.uNo]) ? schoolAuthStore[s.uNo] : {};
    const phone = authRec.phone || s.mobile || "";
    const rawEmail = (typeof getSchoolRegisteredEmailAddress === "function" ? getSchoolRegisteredEmailAddress(s) : "") || authRec.email || s.email || "";
    const email = (typeof normalizeAndRepairSchoolEmail === "function") ? normalizeAndRepairSchoolEmail(rawEmail) : String(rawEmail || "").trim();
    const phSpan = document.getElementById("resetMaskedPhone");
    const emSpan = document.getElementById("resetMaskedEmail");
    if (phSpan) phSpan.textContent = phone && typeof maskPhoneForDisplay === "function" ? maskPhoneForDisplay(phone) : "பதிவு செய்யப்படவில்லை";
    if (emSpan) emSpan.textContent = email && typeof maskEmailForDisplay === "function" ? maskEmailForDisplay(email) : (email || "பதிவு செய்யப்படவில்லை");
    if (otpWrap) otpWrap.style.display = "block";
  };

  window.sendPasswordResetOtp = async function() {
    const q = (document.getElementById("resetSchoolIdInput")?.value || "").trim();
    const s = (typeof findSchoolByUNoOrUdise === "function") ? findSchoolByUNoOrUdise(q) : null;
    if (!s) {
      if (typeof showToast === "function") showToast("⚠️ முதலில் பள்ளியின் U.NO அல்லது UDISE எண்ணை உள்ளிடவும்!", "#f59e0b");
      return;
    }
    const authRec = (typeof schoolAuthStore !== "undefined" && schoolAuthStore[s.uNo]) ? schoolAuthStore[s.uNo] : {};
    const rawEmail = (typeof getSchoolRegisteredEmailAddress === "function" ? getSchoolRegisteredEmailAddress(s) : "") || authRec.email || s.email || "";
    const resetEmail = (typeof normalizeAndRepairSchoolEmail === "function") ? normalizeAndRepairSchoolEmail(rawEmail) : String(rawEmail || "").trim().toLowerCase();
    if (!resetEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resetEmail)) {
      if (typeof showToast === "function") showToast("⚠️ இப்பள்ளிக்கு மின்னஞ்சல் முகவரி (Email) இன்னும் பதிவு செய்யப்படவில்லை! முதலில் 'Sign Up / புதிய பதிவு' அல்லது மாவட்ட நிர்வாகியை அணுகவும்.", "#ef4444");
      return;
    }
    const otp = (typeof generateSixDigitOtp === "function") ? generateSixDigitOtp() : String(Math.floor(100000 + Math.random() * 900000));
    if (typeof _resetOtpSession !== "undefined") {
      _resetOtpSession = { uNo: s.uNo, otpCode: otp, channel: "email", target: resetEmail, verified: false, sentAt: Date.now() };
    }
    const inpBox = document.getElementById("resetOtpInputBox");
    if (inpBox) inpBox.style.display = "flex";
    const msgEl = document.getElementById("resetOtpStatusMsg");
    const targetDesc = (typeof maskEmailForDisplay === "function") ? maskEmailForDisplay(resetEmail) : resetEmail;
    const renderResetMsg = (prefixText, suffixText) => {
      if (!msgEl) return;
      msgEl.style.display = "block";
      msgEl.innerHTML = `${prefixText} <strong>${targetDesc}</strong> ${suffixText}`;
    };
    renderResetMsg("📡 உங்கள் பள்ளி மின்னஞ்சல்", "முகவரிக்கு 6-இலக்க Email OTP அனுப்பப்படுகிறது...");
    document.getElementById("resetOtpCodeInput")?.focus();
    if (typeof showToast === "function") showToast("📧 கடவுச்சொல் மீட்பு Email OTP அனுப்பப்படுகிறது!", "#2563eb");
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
      if (typeof showToast === "function") showToast("⚠️ Email OTP அனுப்புவதில் பிழை! மீண்டும் முயற்சிக்கவும்.", "#dc2626");
    } else {
      renderResetMsg("✅ உங்கள் பள்ளி மின்னஞ்சல்", "முகவரிக்கு 6-இலக்க Email OTP அனுப்பப்பட்டுள்ளது! Inbox / Spam-ஐச் சரிபார்த்து கீழே உள்ளிடவும்.");
      if (typeof showToast === "function") showToast("✅ Email OTP வெற்றிகரமாக அனுப்பப்பட்டது!", "#16a34a");
    }
  };

  window.verifyPasswordResetOtp = function() {
    const code = (document.getElementById("resetOtpCodeInput")?.value || "").replace(/\D/g, "").trim();
    if (typeof _resetOtpSession === "undefined" || !_resetOtpSession.otpCode || code !== _resetOtpSession.otpCode) {
      if (typeof showToast === "function") showToast("❌ Email OTP எண் தவறானது! மீண்டும் சரிபார்க்கவும்.", "#ef4444");
      return;
    }
    if (_resetOtpSession.sentAt && (Date.now() - _resetOtpSession.sentAt) > 10 * 60 * 1000) {
      if (typeof showToast === "function") showToast("⚠️ OTP காலாவதியாகிவிட்டது (10 நிமிடங்கள்)! மீண்டும் புதிய Email OTP பெறவும்.", "#f59e0b");
      return;
    }
    _resetOtpSession.verified = true;
    const inpBox = document.getElementById("resetOtpInputBox");
    if (inpBox) inpBox.style.display = "none";
    const vBadge = document.getElementById("resetOtpVerifiedBadge");
    if (vBadge) vBadge.style.display = "block";
    const passWrap = document.getElementById("resetNewPassWrap");
    if (passWrap) { passWrap.style.opacity = "1"; passWrap.style.pointerEvents = "auto"; }
    document.getElementById("resetNewPassInput")?.focus();
    if (typeof showToast === "function") showToast("✅ Email OTP சரிபார்க்கப்பட்டது! புதிய கடவுச்சொல்லை உள்ளிடவும்.", "#22c55e");
  };
})();


/* ============================================================================
 * CEOSVG v11.30: ADMIN WHATSAPP OTP LIVE DIAGNOSTIC TESTER MODAL
 * - Tests every configured WhatsApp OTP route step-by-step (Config, Cloudflare
 *   Worker Proxy, Apps Script POST Relay, Apps Script GET Relay)
 * - Captures exact HTTP status, raw JSON/text error, Meta error code (190,
 *   131030, 131042, 132001, etc.) + plain-Tamil root-cause diagnosis
 * ============================================================================ */
(function initAdminWhatsappOtpDiagnosticTesterV1130() {
  function esc30(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function diagnoseMetaErrorV1130(rawText) {
    const s = String(rawText || "");
    if (/\"code\"\s*:\s*190\b|OAuthException|Session has expired|Error validating access token/i.test(s)) {
      return "🔴 Meta Access Token காலாவதியாகிவிட்டது (Error 190)! Cloudflare Worker / Apps Script-இல் புதிய Permanent System User Token-ஐப் புதுப்பிக்க வேண்டும்.";
    }
    if (/\"code\"\s*:\s*131042\b|payment|billing|business eligibility/i.test(s)) {
      return "🔴 Meta WhatsApp கணக்கில் கட்டண/Billing சிக்கல் (Error 131042)! Meta Business Manager-இல் Payment Method சரிபார்க்க வேண்டும்.";
    }
    if (/\"code\"\s*:\s*132001\b|Template name does not exist/i.test(s)) {
      return "🔴 WhatsApp Template பெயர் / மொழி பொருந்தவில்லை (Error 132001)! Meta-இல் template approved ஆகியுள்ளதா மற்றும் language (en / en_US) சரியாக உள்ளதா எனப் பார்க்கவும்.";
    }
    if (/\"code\"\s*:\s*131030\b|Recipient phone number not in allowed list/i.test(s)) {
      return "🟡 இந்த எண் Meta Test Allowed List-இல் இல்லை (Error 131030)! Meta App Live mode-இல் உள்ளதா எனச் சரிபார்க்கவும்.";
    }
    if (/\"code\"\s*:\s*131047\b|Re-engagement/i.test(s)) {
      return "🟡 24 மணி நேர விண்டோ முடிந்ததால் சாதாரண Text அனுப்ப முடியாது (Error 131047) — Approved Template வழியே மட்டுமே அனுப்ப முடியும்.";
    }
    if (/\"code\"\s*:\s*100\b|Unsupported post request|does not exist/i.test(s)) {
      return "🔴 Phone Number ID தவறானது அல்லது அனுமதி இல்லை (Error 100)!";
    }
    if (/401|403|Unauthorized|Forbidden/i.test(s)) {
      return "🔴 அங்கீகாரப் பிழை (401/403) — Cloudflare Worker அல்லது Meta API Token / Signature சரிபார்க்கவும்.";
    }
    if (/404|Not Found/i.test(s)) {
      return "🔴 Endpoint முகவரி கிடைக்கவில்லை (404 Not Found) — Worker URL அல்லது Apps Script URL-ஐச் சரிபார்க்கவும்.";
    }
    if (/Failed to fetch|NetworkError|CORS|Timeout|AbortError/i.test(s)) {
      return "🟠 நெட்வொர்க் / CORS / Timeout பிழை — சேவையகம் பதிலளிக்கவில்லை அல்லது CORS அனுமதி இல்லை.";
    }
    return "";
  }

  window.openAdminWhatsappOtpTestModalV1130 = function() {
    let modal = document.getElementById("admWaOtpDiagModalV1130");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admWaOtpDiagModalV1130";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.78);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;";
      modal.innerHTML = `
        <div style="background:#fff;width:100%;max-width:860px;max-height:92vh;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.45);">
          <div style="background:linear-gradient(135deg,#15803d,#0f766e);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:1.02rem;font-weight:900;">🧪 WhatsApp OTP Live Diagnostic Tester (பிழைக் கண்டறிதல் கருவி)</div>
              <div style="font-size:0.75rem;opacity:0.93;">Cloudflare Worker Proxy, Google Apps Script POST/GET Relay மற்றும் Meta Cloud API பதில்களை நேரடியாகச் சோதித்து துல்லியமான பிழைச் செய்தியைக் காட்டும்.</div>
            </div>
            <button type="button" onclick="document.getElementById('admWaOtpDiagModalV1130').style.display='none'" style="background:rgba(255,255,255,0.22);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;overflow-y:auto;flex:1;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:flex-end;background:#f0fdf4;border:1.5px solid #86efac;border-radius:10px;padding:12px;margin-bottom:12px;">
              <div style="flex:1;min-width:210px;">
                <label style="font-size:0.76rem;font-weight:900;color:#14532d;display:block;margin-bottom:4px;">📱 சோதனை WhatsApp எண் (10 இலக்க எண்)</label>
                <input type="tel" id="admWaTestPhoneInputV1130" value="9626471025" maxlength="13" placeholder="எ.கா: 9626471025" style="width:100%;padding:8px 10px;border:1.5px solid #22c55e;border-radius:8px;font-size:0.9rem;font-weight:900;letter-spacing:1px;">
              </div>
              <div style="width:150px;">
                <label style="font-size:0.76rem;font-weight:900;color:#14532d;display:block;margin-bottom:4px;">🔢 சோதனை OTP</label>
                <input type="text" id="admWaTestOtpInputV1130" value="" maxlength="6" placeholder="தானாக வரும்" style="width:100%;padding:8px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.9rem;font-weight:900;text-align:center;letter-spacing:2px;">
              </div>
              <button type="button" id="admWaTestRunBtnV1130" onclick="window.runAdminWhatsappOtpDiagnosticTestV1130()" class="btn btn-success btn-sm" style="padding:9px 16px;font-weight:900;background:#16a34a;border-color:#15803d;">🚀 Run WhatsApp OTP Test</button>
            </div>
            <div id="admWaTestDiagOutputV1130" style="font-size:0.8rem;color:#334155;">
              <div style="padding:14px;background:#f8fafc;border:1px dashed #cbd5e1;border-radius:10px;text-align:center;color:#64748b;font-weight:700;">
                மேலே உங்கள் 10-இலக்க WhatsApp எண்ணை உள்ளிட்டு <strong>🚀 Run WhatsApp OTP Test</strong> பொத்தானைக் கிளிக் செய்யவும்.
              </div>
            </div>
          </div>
          <div style="padding:10px 16px;background:#f8fafc;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button" onclick="window.copyAdminWhatsappDiagReportV1130()" class="btn btn-outline btn-sm" style="font-weight:800;border-color:#0284c7;color:#0369a1;background:#f0f9ff;">📋 பிழை அறிக்கையை நகலெடு (Copy Report)</button>
            <button type="button" onclick="document.getElementById('admWaOtpDiagModalV1130').style.display='none'" class="btn btn-outline btn-sm" style="font-weight:800;">✕ Close</button>
          </div>
        </div>`;
      document.body.appendChild(modal);
    }
    const otpInp = document.getElementById("admWaTestOtpInputV1130");
    if (otpInp) otpInp.value = String(Math.floor(100000 + Math.random() * 900000));
    modal.style.display = "flex";
  };

  window._lastWaDiagPlainTextV1130 = "";

  window.copyAdminWhatsappDiagReportV1130 = function() {
    const txt = window._lastWaDiagPlainTextV1130 || "";
    if (!txt) return showPortalAlertToastV1131("முதலில் Run WhatsApp OTP Test இயக்கவும்.");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => {
        if (typeof showToast === "function") showToast("📋 WhatsApp OTP பிழை அறிக்கை நகலெடுக்கப்பட்டது!", "#0284c7");
      }).catch(() => prompt("Copy report:", txt));
    } else {
      prompt("Copy report:", txt);
    }
  };

  window.runAdminWhatsappOtpDiagnosticTestV1130 = async function() {
    const out = document.getElementById("admWaTestDiagOutputV1130");
    const runBtn = document.getElementById("admWaTestRunBtnV1130");
    const rawPhone = (document.getElementById("admWaTestPhoneInputV1130")?.value || "").replace(/\D/g, "");
    const otpCode = ((document.getElementById("admWaTestOtpInputV1130")?.value || "").replace(/\D/g, "") || String(Math.floor(100000 + Math.random() * 900000))).slice(0, 6);
    if (rawPhone.length < 10) return showPortalAlertToastV1131("சரியான 10-இலக்க WhatsApp எண்ணை உள்ளிடவும்!");

    const toPhone = (typeof formatIndianWhatsappRecipient === "function") ? formatIndianWhatsappRecipient(rawPhone) : ("91" + rawPhone.slice(-10));
    const creds = (typeof getWhatsappApiCredentials === "function") ? getWhatsappApiCredentials() : {};
    const targetAppsUrl = (typeof appsScriptUrl === "string" && appsScriptUrl.trim().startsWith("http"))
      ? appsScriptUrl.trim()
      : "https://script.google.com/macros/s/AKfycbzuu9CZez1T8Sam8ofLAJHIF8Jp-jgkgd3ErxuhiD9OtiFrSd-RbInw9393pWaqKPFC/exec";
    const cfWorkerUrl = (creds.cloudflareWorkerUrl || "").trim();
    const primaryTpl = (creds.templateName || "ceosivagangai").trim();
    const tplLang = (creds.templateLang || "en_US").trim();
    const pid = (creds.phoneNumberId || "1307132059159317").trim();

    if (runBtn) { runBtn.disabled = true; runBtn.textContent = "⏳ சோதிக்கப்படுகிறது..."; }
    const steps = [];
    const renderSteps = () => {
      const diagLines = [];
      const cardsHtml = steps.map(st => {
        const bg = st.status === "OK" ? "#f0fdf4" : (st.status === "ERR" ? "#fef2f2" : "#fffbeb");
        const bd = st.status === "OK" ? "#22c55e" : (st.status === "ERR" ? "#ef4444" : "#f59e0b");
        const badge = st.status === "OK" ? "✅ SUCCESS" : (st.status === "ERR" ? "❌ FAILED" : "ℹ️ INFO");
        const hint = st.hint ? `<div style="margin-top:6px;padding:6px 8px;background:#fff;border-left:4px solid ${bd};border-radius:4px;font-weight:900;color:#7f1d1d;">${esc30(st.hint)}</div>` : "";
        diagLines.push(`[${st.title}] ${badge} (${st.ms || 0}ms)\n${st.detail}\n${st.raw ? "RAW: " + st.raw : ""}\n${st.hint || ""}\n`);
        return `<div style="background:${bg};border:1.5px solid ${bd};border-radius:10px;padding:10px 12px;margin-bottom:8px;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <strong style="color:#0f294a;font-size:0.84rem;">${esc30(st.title)}</strong>
            <span style="font-size:0.72rem;font-weight:900;color:#0f294a;">${badge} ${st.ms != null ? "(" + st.ms + " ms)" : ""}</span>
          </div>
          <div style="font-size:0.76rem;color:#334155;margin-top:4px;">${esc30(st.detail)}</div>
          ${st.raw ? `<pre style="margin:6px 0 0;padding:8px;background:#0f172a;color:#e2e8f0;border-radius:6px;font-size:0.72rem;overflow:auto;max-height:160px;white-space:pre-wrap;word-break:break-all;">${esc30(st.raw)}</pre>` : ""}
          ${hint}
        </div>`;
      }).join("");
      window._lastWaDiagPlainTextV1130 = `=== CEOSVG WhatsApp OTP Diagnostic (${new Date().toLocaleString("en-IN")}) ===\nTo: ${toPhone} | OTP: ${otpCode}\n\n` + diagLines.join("\n");
      if (out) out.innerHTML = cardsHtml;
    };

    // STEP 1: Configuration Snapshot
    steps.push({
      title: "1. கட்டமைப்பு விவரம் (Active Config)",
      status: "INFO",
      detail: `Recipient: ${toPhone} | PhoneNumberID: ${pid} | Template: ${primaryTpl} (${tplLang}) | ClientToken: ${creds.accessToken ? "Present" : "None (Server Proxy Only)"} | CF Worker: ${cfWorkerUrl || "NOT SET"} | Apps Script: ${targetAppsUrl.slice(0, 62)}...`
    });
    renderSteps();

    // STEP 2: Cloudflare Worker Proxy Test
    if (cfWorkerUrl && cfWorkerUrl.startsWith("http")) {
      const t0 = Date.now();
      try {
        const nowIso = new Date().toISOString();
        const clientSig = (typeof computeClientProxySignature === "function") ? await computeClientProxySignature(toPhone, otpCode, nowIso) : "";
        const res = await fetch(cfWorkerUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "send_whatsapp_otp",
            toPhone, otp: otpCode,
            supportContact: creds.supportContact || "04575-240408",
            phoneNumberId: pid, templateName: primaryTpl, templateLang: tplLang,
            uNo: "ADMIN_TEST", schoolName: "CEO Sivagangai Admin Test",
            purpose: "ADMIN_DIAGNOSTIC_TEST", timestamp: nowIso, clientSignature: clientSig
          })
        });
        const raw = await res.text();
        const ok = res.ok && /\"whatsappSent\"\s*:\s*true|\"messages\"\s*:\s*\[/i.test(raw);
        steps.push({
          title: "2. Cloudflare Worker Proxy சோதனை",
          status: ok ? "OK" : "ERR",
          ms: Date.now() - t0,
          detail: `HTTP ${res.status} ${res.statusText} (${cfWorkerUrl})`,
          raw: raw.slice(0, 1200),
          hint: ok ? "" : diagnoseMetaErrorV1130(raw + " HTTP " + res.status)
        });
      } catch (e) {
        const msg = String(e && e.message || e);
        steps.push({
          title: "2. Cloudflare Worker Proxy சோதனை",
          status: "ERR",
          ms: Date.now() - t0,
          detail: `URL: ${cfWorkerUrl}`,
          raw: msg,
          hint: diagnoseMetaErrorV1130(msg)
        });
      }
    } else {
      steps.push({
        title: "2. Cloudflare Worker Proxy சோதனை",
        status: "INFO",
        detail: "Cloudflare Worker URL கட்டமைக்கப்படவில்லை — Apps Script Relay வழியே சோதிக்கப்படுகிறது."
      });
    }
    renderSteps();

    // STEP 3: Google Apps Script GET Relay Test (returns full readable JSON!)
    const t1 = Date.now();
    try {
      const effectiveMasterId = (typeof masterSheetId === "string" && masterSheetId.trim()) ? masterSheetId.trim() : "1ZOJdxEqJbsxb5pRnkWOgczB0iWBLIo3ZYX0jXnnesmQ";
      const sep = targetAppsUrl.includes("?") ? "&" : "?";
      const waGetUrl = `${targetAppsUrl}${sep}action=send_whatsapp_otp&masterSheetId=${encodeURIComponent(effectiveMasterId)}&phone=${encodeURIComponent(toPhone)}&otp=${encodeURIComponent(otpCode)}&whatsappOtp=${encodeURIComponent(otpCode)}&uNo=ADMIN_TEST&schoolNameEn=${encodeURIComponent("CEO Sivagangai Admin Test")}&purpose=ADMIN_DIAGNOSTIC_TEST&t=${Date.now()}`;
      const gRes = await fetch(waGetUrl, { method: "GET", redirect: "follow" });
      const gRaw = await gRes.text();
      const gOk = gRes.ok && /\"whatsappSent\"\s*:\s*true/i.test(gRaw);
      steps.push({
        title: "3. Google Apps Script Relay சோதனை (Live Meta Response)",
        status: gOk ? "OK" : "ERR",
        ms: Date.now() - t1,
        detail: `HTTP ${gRes.status} ${gRes.statusText}`,
        raw: gRaw.slice(0, 1500),
        hint: gOk ? "" : diagnoseMetaErrorV1130(gRaw + " HTTP " + gRes.status)
      });
    } catch (e) {
      const msg = String(e && e.message || e);
      steps.push({
        title: "3. Google Apps Script Relay சோதனை",
        status: "ERR",
        ms: Date.now() - t1,
        detail: "Apps Script GET அழைப்பு தோல்வி",
        raw: msg,
        hint: diagnoseMetaErrorV1130(msg)
      });
    }
    renderSteps();

    if (runBtn) { runBtn.disabled = false; runBtn.textContent = "🚀 Run WhatsApp OTP Test"; }
  };
})();


/* ============================================================================
 * CEOSVG v11.30: BULLETPROOF SAME-ORIGIN BLOB-WORKER SCANNED PDF OCR ENGINE
 * - Fixes Tesseract.js v5 corePath directory bug & cross-origin Worker errors
 * - Fetches pdf.worker.min.js & tesseract worker.min.js into same-origin Blob
 *   URLs with multi-CDN fallback (jsdelivr -> unpkg -> cdnjs)
 * - Supports BOTH 10th DCS & 12th DCS Scanned PDF direct uploads in-browser!
 * ============================================================================ */
(function initCeosvgBulletproofPdfOcrV1130() {
  async function loadScriptMultiCdnV1130(urls, checkFn) {
    if (checkFn()) return true;
    let lastErr = null;
    for (const url of urls) {
      try {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = url;
          s.async = true;
          s.onload = () => resolve(true);
          s.onerror = () => reject(new Error("Script load failed: " + url));
          document.head.appendChild(s);
        });
        if (checkFn()) return true;
      } catch (e) { lastErr = e; }
    }
    throw lastErr || new Error("OCR நூலகம் ஏற்ற முடியவில்லை.");
  }

  async function fetchWorkerAsSameOriginBlobUrlV1130(urls) {
    for (const url of urls) {
      try {
        const res = await fetch(url, { mode: "cors", credentials: "omit" });
        if (res && res.ok) {
          const code = await res.text();
          if (code && code.length > 500) {
            return URL.createObjectURL(new Blob([code], { type: "application/javascript" }));
          }
        }
      } catch (e) {}
    }
    return null;
  }

  window.extractTextFromPdfWithBulletproofOcrV1130 = async function(file, onProgress) {
    const progress = (msg) => { try { if (typeof onProgress === "function") onProgress(msg); } catch (e) {} };

    // Step 1: Load PDF.js + Same-origin Blob Worker
    progress("⏳ PDF.js நூலகம் ஏற்றப்படுகிறது...");
    await loadScriptMultiCdnV1130([
      "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
      "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js"
    ], () => typeof window.pdfjsLib !== "undefined");

    if (!window._ceosvgPdfWorkerBlobUrlV1130) {
      window._ceosvgPdfWorkerBlobUrlV1130 = await fetchWorkerAsSameOriginBlobUrlV1130([
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
        "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js"
      ]);
    }
    if (window._ceosvgPdfWorkerBlobUrlV1130) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = window._ceosvgPdfWorkerBlobUrlV1130;
    }

    const arrayBuf = await file.arrayBuffer();
    let pdf = null;
    try {
      pdf = await window.pdfjsLib.getDocument({ data: arrayBuf.slice(0) }).promise;
    } catch (e) {
      // Fallback without web worker if browser blocks workers
      pdf = await window.pdfjsLib.getDocument({ data: arrayBuf.slice(0), disableWorker: true }).promise;
    }
    const numPages = pdf.numPages;
    progress(`⏳ PDF (${numPages} பக்கங்கள்) உரை பரிசோதிக்கப்படுகிறது...`);

    // Step 2: Try fast native text extraction first
    let combinedText = "";
    for (let p = 1; p <= numPages; p++) {
      const page = await pdf.getPage(p);
      const tc = await page.getTextContent();
      const byY = {};
      (tc.items || []).forEach(it => {
        const y = Math.round((it.transform && it.transform[5]) || 0);
        if (!byY[y]) byY[y] = [];
        byY[y].push({ x: (it.transform && it.transform[4]) || 0, str: it.str || "" });
      });
      const ys = Object.keys(byY).map(Number).sort((a, b) => b - a);
      ys.forEach(y => {
        const line = byY[y].sort((a, b) => a.x - b.x).map(i => i.str).join(" ").trim();
        if (line) combinedText += line + "\n";
      });
    }

    if (combinedText.replace(/\s+/g, "").length >= 60) {
      return { text: combinedText, numPages, usedOcr: false };
    }

    // Step 3: Scanned PDF -> Bulletproof Same-Origin Blob Worker Tesseract.js v5!
    progress(`🔍 Scanned PDF (${numPages} பக்கங்கள்) கண்டறியப்பட்டது — Blob OCR இயந்திரம் தயாராகிறது...`);
    await loadScriptMultiCdnV1130([
      "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js",
      "https://unpkg.com/tesseract.js@5.1.1/dist/tesseract.min.js"
    ], () => typeof window.Tesseract !== "undefined");

    if (!window._ceosvgTessWorkerBlobUrlV1130) {
      window._ceosvgTessWorkerBlobUrlV1130 = await fetchWorkerAsSameOriginBlobUrlV1130([
        "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js",
        "https://unpkg.com/tesseract.js@5.1.1/dist/worker.min.js"
      ]);
    }

    let currentPageLabel = "";
    const loggerFn = (m) => {
      if (m && m.status === "recognizing text" && typeof m.progress === "number" && currentPageLabel) {
        const pct = Math.round(m.progress * 100);
        progress(`🔍 OCR ${currentPageLabel} — ${pct}% படிக்கப்படுகிறது...`);
      }
    };

    // Try fast traineddata + base corePath directory (NOT a single .wasm.js file!)
    const workerConfigs = [
      {
        workerPath: window._ceosvgTessWorkerBlobUrlV1130 || "https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js",
        corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.0",
        langPath: "https://tessdata.projectnaptha.com/4.0.0_fast",
        workerBlobURL: true,
        logger: loggerFn
      },
      {
        workerPath: window._ceosvgTessWorkerBlobUrlV1130 || "https://unpkg.com/tesseract.js@5.1.1/dist/worker.min.js",
        corePath: "https://unpkg.com/tesseract.js-core@5.1.0",
        langPath: "https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng/4.0.0_fast",
        workerBlobURL: true,
        logger: loggerFn
      }
    ];

    let worker = null;
    let initErr = null;
    for (const cfg of workerConfigs) {
      try {
        worker = await window.Tesseract.createWorker("eng", 1, cfg);
        if (worker) break;
      } catch (e) { initErr = e; }
    }
    if (!worker) {
      throw new Error("Tesseract OCR தொடங்க முடியவில்லை: " + (initErr && initErr.message ? initErr.message : String(initErr || "CDN blocked")));
    }

    try {
      combinedText = "";
      for (let p = 1; p <= numPages; p++) {
        currentPageLabel = `பக்கம் ${p} / ${numPages}`;
        progress(`🔍 OCR ${currentPageLabel} தயாராகிறது...`);
        const page = await pdf.getPage(p);
        const viewport = page.getViewport({ scale: 2.3 });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;
        const res = await worker.recognize(canvas);
        combinedText += "\n" + ((res && res.data && res.data.text) || "");
      }
    } finally {
      try { await worker.terminate(); } catch (e) {}
    }

    return { text: combinedText, numPages, usedOcr: true };
  };

  // Also upgrade 12th DCS file selector so it accepts Scanned PDFs directly via our v11.30 OCR engine!
  const _origDcs12FileSelect = window.handleAdmin12thDcsFileSelectV1122;
  window.handleAdmin12thDcsFileSelectV1122 = async function(ev) {
    const file = ev && ev.target && ev.target.files && ev.target.files[0];
    if (!file || !/\.pdf$/i.test(file.name || "")) {
      if (typeof _origDcs12FileSelect === "function") return _origDcs12FileSelect.apply(this, arguments);
      return;
    }
    const prev = document.getElementById("admDcs12PreviewAreaV1122");
    const foot = document.getElementById("admDcs12FooterProgV1122");
    const saveBtn = document.getElementById("admDcs12SaveBtnV1122");
    const setF = (m) => { if (foot) foot.textContent = m; };
    if (saveBtn) saveBtn.disabled = true;
    if (prev) prev.innerHTML = `<div style="padding:18px;text-align:center;color:#4c1d95;font-weight:800;">⏳ 12th Scanned PDF படிக்கப்படுகிறது... (தயவுசெய்து காத்திருக்கவும்)</div>`;

    try {
      const ocrRes = await window.extractTextFromPdfWithBulletproofOcrV1130(file, setF);
      const lines = (ocrRes.text || "").split(/\r?\n/).map(x => x.trim()).filter(Boolean);
      const msList = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools : [];
      const byDge = {};
      msList.forEach(s => { if (s && s.dgeNo) byDge[String(s.dgeNo).toUpperCase().replace(/[^A-Z0-9]/g, "")] = s; });

      const centres = [];
      let cur = null;
      lines.forEach(ln => {
        const cm = ln.match(/\b(208\d{3})\b/);
        const dm = ln.match(/\b(208[A-Z]{4}\d{4})\b/i);
        if (cm && !dm) {
          const code = cm[1];
          const cname = ln.replace(code, "").replace(/^\s*[-:.)]+\s*/, "").trim() || ("Centre " + code);
          cur = { centreCode: code, centreName: cname, hostUNo: "", hostNameTa: cname, block: "", schools: [] };
          centres.push(cur);
        } else if (dm) {
          const dge = dm[1].toUpperCase();
          if (!cur) {
            cur = { centreCode: "208000", centreName: "Detected Centre", hostUNo: "", hostNameTa: "Detected Centre", block: "", schools: [] };
            centres.push(cur);
          }
          const m = byDge[dge] || null;
          const cntM = ln.match(/\b(\d{1,4})\s*$/);
          const cnt = cntM ? Number(cntM[1]) : 0;
          const sObj = {
            dgeCode: dge,
            uNo: m ? String(m.uNo) : "",
            schoolName: m ? m.nameEn : ln.replace(dm[0], "").trim(),
            nameTa: m ? (m.nameTa || m.nameEn) : ln.replace(dm[0], "").trim(),
            count: cnt,
            liveCount: typeof window.getPortalLiveExamStrengthV1126 === "function" ? window.getPortalLiveExamStrengthV1126(m ? m.uNo : "", "12", cnt) : cnt,
            matched: Boolean(m)
          };
          if (!cur.hostUNo && m) { cur.hostUNo = String(m.uNo); cur.hostNameTa = m.nameTa || m.nameEn; cur.block = m.block || ""; }
          cur.schools.push(sObj);
        }
      });

      if (!centres.length) throw new Error("PDF-இல் 12th தேர்வு மையம் (208xxx) அல்லது DGE பள்ளி எண் கண்டறியப்படவில்லை.");
      let totalAtt = 0, matchedAtt = 0, totalCand = 0;
      const unmatchedList = [];
      centres.forEach(c => {
        let cTot = 0;
        (c.schools || []).forEach(sc => {
          totalAtt++;
          if (sc.matched) matchedAtt++;
          else unmatchedList.push({ dgeCode: sc.dgeCode || "", schoolName: sc.nameTa || "", centreCode: c.centreCode || "" });
          cTot += Number(sc.liveCount || sc.count || 0);
        });
        c.totalCandidates = cTot;
        totalCand += cTot;
      });
      const parsedOcrDraftV1154 = {
        sourceFile: file.name,
        uploadedAt: new Date().toISOString(),
        centres,
        stats: {
          totalCentres: centres.length,
          totalAttached: totalAtt,
          matchedAttached: matchedAtt,
          unmatchedAttached: totalAtt - matchedAtt,
          totalCandidates: totalCand,
          unmatchedList
        }
      };
      window._ceosvgDcs12ParsedDraftV1122 = parsedOcrDraftV1154;
      window._ceosvgDcs12DraftV1122 = parsedOcrDraftV1154;
      setF(`✅ ${ocrRes.numPages} பக்கங்களும் படிக்கப்பட்டன — ${centres.length} மையங்கள், ${matchedAtt}/${totalAtt} பள்ளிகள் பொருந்தின!`);
      if (prev) {
        prev.innerHTML = `<div style="background:#f0fdf4;border:1.5px solid #22c55e;border-radius:10px;padding:12px;text-align:left;font-size:0.82rem;color:#14532d;font-weight:800;">
          ✅ Scanned PDF OCR முடிந்தது: <strong>${centres.length}</strong> 12th தேர்வு மையங்கள், <strong>${matchedAtt} / ${totalAtt}</strong> பள்ளிகள் போர்டலில் பொருந்தின. <strong>💾 Save &amp; Link to Schools</strong> கிளிக் செய்யவும்.
        </div>`;
      }
      if (saveBtn) saveBtn.disabled = false;
    } catch (err) {
      const msg = err && err.message ? err.message : String(err || "Unknown OCR Error");
      setF("❌ PDF OCR பிழை");
      if (prev) prev.innerHTML = `<div style="background:#fef2f2;border:1.5px solid #fca5a5;color:#991b1b;padding:12px;border-radius:10px;font-weight:800;">⚠️ PDF OCR பிழை: ${msg}</div>`;
    }
  };
})();


/* ============================================================================
 * CEOSVG v11.30: BULK EMAIL REMINDER FOR PENDING ALTERNATE CLASSROOMS SCHOOLS
 * - Automatically detects all 1G Govt High/HSS schools that have NOT submitted
 *   the Alternate Arrangement Classrooms form (altClassroomForm2026)
 * - Resolves official registered school emails via getSchoolRegisteredEmailAddress()
 * - Supports Block filter, checkboxes, editable official Tamil reminder,
 *   Direct Batched Bulk Send via Apps Script (send_circular_emails),
 *   Copy All Emails, and Open in Gmail BCC fallback
 * ============================================================================ */
(function initAltClsPendingBulkEmailV1130() {
  function esc30(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function isSchoolAltSubmittedV1130(uNo) {
    const u = String(uNo || "").trim();
    if (window._altClassroomLiveD1MapV1101 && window._altClassroomLiveD1MapV1101[u] && window._altClassroomLiveD1MapV1101[u].updatedAt) return true;
    if (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore && schoolExtraDataStore[u] && schoolExtraDataStore[u].altClassroomForm2026 && schoolExtraDataStore[u].altClassroomForm2026.updatedAt) return true;
    return false;
  }

  function getPendingAltSchoolsV1130(blockFilter) {
    const list = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools))
      ? masterSchools.filter(s => s && String(s.mgmt1 || "").trim().toUpperCase() === "1G")
      : [];
    const pending = [];
    list.forEach(s => {
      const uNo = String(s.uNo || "").trim();
      if (!uNo || isSchoolAltSubmittedV1130(uNo)) return;
      const blk = String(s.block || "-").trim();
      if (blockFilter && blockFilter !== "ALL" && blk !== blockFilter) return;
      let email = "";
      try {
        if (typeof getSchoolRegisteredEmailAddress === "function") email = getSchoolRegisteredEmailAddress(s) || "";
      } catch (e) {}
      if (!email) {
        const auth = (typeof schoolAuthStore !== "undefined" && schoolAuthStore[uNo]) ? schoolAuthStore[uNo] : {};
        email = String(auth.email || s.email || "").trim();
      }
      if (email && typeof normalizeAndRepairSchoolEmail === "function") email = normalizeAndRepairSchoolEmail(email);
      const validEmail = Boolean(email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
      pending.push({
        uNo,
        udiseNo: s.udiseNo || "-",
        block: blk,
        nameTa: s.nameTa || s.nameEn || "-",
        nameEn: s.nameEn || "",
        mobile: (typeof schoolAuthStore !== "undefined" && schoolAuthStore[uNo] && schoolAuthStore[uNo].phone) || s.mobile || "-",
        email: validEmail ? email : "",
        hasEmail: validEmail
      });
    });
    return pending.sort((a, b) => a.block.localeCompare(b.block) || Number(a.uNo) - Number(b.uNo));
  }

  window._altClsBulkEmailBlockV1130 = "ALL";

  window.openAdminAltClsPendingBulkEmailModalV1130 = function() {
    window._altClsBulkEmailBlockV1130 = window._admAltClsBlockFilterV1098 || "ALL";
    const old = document.getElementById("admAltClsBulkEmailModalV1130");
    if (old) old.remove();

    const allPending = getPendingAltSchoolsV1130("ALL");
    const blocks = Array.from(new Set(allPending.map(p => p.block))).sort();
    const blkOpts = [`<option value="ALL">அனைத்து வட்டாரங்களும் (${allPending.length} நிலுவை)</option>`]
      .concat(blocks.map(b => {
        const cnt = allPending.filter(p => p.block === b).length;
        const lbl = typeof window.formatBlockBilingualV1104 === "function" ? window.formatBlockBilingualV1104(b) : b;
        return `<option value="${esc30(b)}" ${window._altClsBulkEmailBlockV1130 === b ? "selected" : ""}>${esc30(lbl)} (${cnt})</option>`;
      })).join("");

    const defaultSubject = "அவசரம்: போதிய வகுப்பறைகள் இல்லாமல் மாற்று ஏற்பாட்டில் வகுப்புகள் நடைபெறும் விவரம் உடனடியாகப் பதிவு செய்ய அறிவுறுத்தல் – CEO சிவகங்கை";
    const defaultBody = `அன்புள்ள தலைமையாசிரியர் அவர்களுக்கு,\n\nசிவகங்கை மாவட்ட அரசு உயர்நிலை மற்றும் மேல்நிலைப்பள்ளிகளில் போதிய வகுப்பறைகள் இல்லாமல் மாற்று ஏற்பாட்டில் (மரத்தடி / வராந்தா / கூட்டு வகுப்பு / சமுதாயக் கூடம் முதலியன) வகுப்புகள் நடைபெறும் விவரங்களை https://portal.ceosvg.in இணையதளத்தில் உடனடியாகப் பதிவு செய்ய அறிவுறுத்தப்படுகிறது.\n\nதங்கள் பள்ளி இதுவரை இவ்விவரத்தைப் பதிவு செய்யாமல் நிலுவையில் உள்ளது. மாற்று ஏற்பாடு இல்லாத பள்ளிகளும் '0' (இல்லை) எனப் பதிவு செய்து உடனடியாகச் சமர்ப்பிக்குமாறு கேட்டுக்கொள்ளப்படுகிறது.\n\nஇணையதள முகவரி: https://portal.ceosvg.in\n\nஇப்படிக்கு,\nமுதன்மைக் கல்வி அலுவலர்,\nசிவகங்கை மாவட்டம்.`;

    const ov = document.createElement("div");
    ov.id = "admAltClsBulkEmailModalV1130";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.78);z-index:100001;display:flex;align-items:center;justify-content:center;padding:12px;";
    ov.innerHTML = `
      <div style="background:#fff;width:100%;max-width:960px;max-height:92vh;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.45);border-top:5px solid #dc2626;">
        <div style="background:linear-gradient(135deg,#991b1b,#dc2626);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
          <div>
            <div style="font-size:1.02rem;font-weight:900;">📧 மாற்று ஏற்பாட்டு வகுப்பறைகள் — பதிவு செய்யாத பள்ளிகளுக்கு Bulk Email அனுப்புதல்</div>
            <div style="font-size:0.75rem;opacity:0.93;">நிலுவையில் உள்ள அரசுப்பள்ளிகளின் பதிவு செய்யப்பட்ட மின்னஞ்சல்களுக்கு ஒரே கிளிக்கில் நினைவூட்டல் மின்னஞ்சல் அனுப்பலாம்.</div>
          </div>
          <button type="button" onclick="document.getElementById('admAltClsBulkEmailModalV1130').remove()" style="background:rgba(255,255,255,0.22);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>
        <div style="padding:14px 16px;overflow-y:auto;flex:1;display:flex;flex-direction:column;gap:12px;">
          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fef2f2;border:1.5px solid #fecaca;border-radius:10px;padding:10px 12px;">
            <label style="font-size:0.8rem;font-weight:900;color:#991b1b;">வட்டாரம் (Block):</label>
            <select id="altClsBulkBlkSelV1130" onchange="window._altClsBulkEmailBlockV1130=this.value; window.renderAltClsBulkEmailListV1130();" style="padding:6px 10px;border:1.5px solid #fca5a5;border-radius:8px;font-weight:800;font-size:0.8rem;">${blkOpts}</select>
            <div id="altClsBulkCountsBadgeV1130" style="font-size:0.8rem;font-weight:800;color:#0f294a;margin-left:auto;"></div>
          </div>

          <div style="display:grid;grid-template-columns:1fr;gap:8px;">
            <div>
              <label style="font-size:0.78rem;font-weight:900;color:#0f294a;">மின்னஞ்சல் தலைப்பு (Subject) *</label>
              <input type="text" id="altClsBulkSubjV1130" value="${esc30(defaultSubject)}" style="width:100%;padding:8px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-weight:800;font-size:0.82rem;margin-top:3px;">
            </div>
            <div>
              <label style="font-size:0.78rem;font-weight:900;color:#0f294a;">மின்னஞ்சல் செய்தி (Message Body) *</label>
              <textarea id="altClsBulkBodyV1130" rows="5" style="width:100%;padding:8px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.81rem;line-height:1.45;margin-top:3px;">${esc30(defaultBody)}</textarea>
            </div>
          </div>

          <div id="altClsBulkRecipientsWrapV1130"></div>
          <div id="altClsBulkSendProgressV1130" style="display:none;padding:10px 12px;border-radius:8px;font-size:0.82rem;font-weight:800;"></div>
        </div>
        <div style="padding:10px 16px;background:#f8fafc;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" onclick="window.copyAltClsPendingEmailsV1130()" class="btn btn-outline btn-sm" style="font-weight:800;border-color:#0284c7;color:#0369a1;background:#f0f9ff;">📋 அனைத்து Email Copy</button>
            <button type="button" onclick="window.openAltClsPendingGmailBccV1130()" class="btn btn-outline btn-sm" style="font-weight:800;border-color:#ea580c;color:#c2410c;background:#fff7ed;">✉️ Gmail BCC-இல் திற</button>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="document.getElementById('admAltClsBulkEmailModalV1130').remove()" class="btn btn-outline btn-sm" style="font-weight:800;">✕ Close</button>
            <button type="button" id="altClsBulkSendNowBtnV1130" onclick="window.executeAltClsPendingBulkEmailV1130()" class="btn btn-primary btn-sm" style="font-weight:900;background:#dc2626;border-color:#b91c1c;">🚀 தேர்ந்தெடுத்த பள்ளிகளுக்கு Bulk Email அனுப்புக</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(ov);
    window.renderAltClsBulkEmailListV1130();
  };

  window.renderAltClsBulkEmailListV1130 = function() {
    const wrap = document.getElementById("altClsBulkRecipientsWrapV1130");
    const badge = document.getElementById("altClsBulkCountsBadgeV1130");
    const sendBtn = document.getElementById("altClsBulkSendNowBtnV1130");
    if (!wrap) return;

    const rows = getPendingAltSchoolsV1130(window._altClsBulkEmailBlockV1130);
    const withEm = rows.filter(r => r.hasEmail);
    const noEm = rows.filter(r => !r.hasEmail);

    if (badge) {
      badge.innerHTML = `மொத்த நிலுவை: <strong style="color:#dc2626;">${rows.length}</strong> &nbsp;|&nbsp; Email உள்ளவை: <strong style="color:#15803d;">${withEm.length}</strong> &nbsp;|&nbsp; Email இல்லாதவை: <strong style="color:#d97706;">${noEm.length}</strong>`;
    }
    if (sendBtn) sendBtn.disabled = withEm.length === 0;

    if (!rows.length) {
      wrap.innerHTML = `<div style="padding:18px;text-align:center;background:#f0fdf4;border:1.5px solid #86efac;border-radius:10px;color:#15803d;font-weight:900;">🎉 இந்தப் பிரிவில் உள்ள அனைத்து அரசுப்பள்ளிகளும் மாற்று ஏற்பாட்டு வகுப்பறை விவரங்களைப் பதிவு செய்துவிட்டன!</div>`;
      return;
    }

    const withEmRows = withEm.map((r, i) => `
      <tr style="border-bottom:1px solid #e2e8f0;">
        <td style="padding:5px 6px;text-align:center;"><input type="checkbox" class="altClsEmailChkV1130" value="${esc30(r.email)}" data-uno="${esc30(r.uNo)}" checked></td>
        <td style="padding:5px 6px;text-align:center;font-weight:800;color:#64748b;">${i + 1}</td>
        <td style="padding:5px 6px;font-weight:700;">${esc30(typeof window.getBlockTamilNameV1104 === "function" ? window.getBlockTamilNameV1104(r.block) : r.block)}</td>
        <td style="padding:5px 6px;font-weight:800;color:#0f294a;">[U.${esc30(r.uNo)}] ${esc30(r.nameTa)}</td>
        <td style="padding:5px 6px;font-weight:700;color:#0369a1;">${esc30(r.email)}</td>
      </tr>`).join("");

    const noEmHtml = noEm.length ? `
      <div style="margin-top:10px;background:#fffbeb;border:1.5px solid #fcd34d;border-radius:8px;padding:8px 12px;">
        <div style="font-size:0.78rem;font-weight:900;color:#92400e;margin-bottom:4px;">⚠️ மின்னஞ்சல் பதிவு இல்லாத நிலுவைப் பள்ளிகள் (${noEm.length}) — தொலைபேசியில் தொடர்பு கொள்ளவும்:</div>
        <div style="font-size:0.74rem;color:#78350f;line-height:1.5;">
          ${noEm.map(r => `• <strong>[U.${esc30(r.uNo)}]</strong> ${esc30(r.nameTa)} (${esc30(r.block)}) — 📞 ${esc30(r.mobile)}`).join("<br>")}
        </div>
      </div>` : "";

    wrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
        <div style="font-size:0.8rem;font-weight:900;color:#15803d;">✅ மின்னஞ்சல் அனுப்பத் தயாராக உள்ள நிலுவைப் பள்ளிகள் (${withEm.length})</div>
        <div style="display:flex;gap:8px;font-size:0.74rem;font-weight:800;">
          <a href="javascript:void(0)" onclick="document.querySelectorAll('.altClsEmailChkV1130').forEach(c=>c.checked=true)" style="color:#0284c7;">அனைத்தும் தேர்வு</a> |
          <a href="javascript:void(0)" onclick="document.querySelectorAll('.altClsEmailChkV1130').forEach(c=>c.checked=false)" style="color:#dc2626;">தேர்வு நீக்கு</a>
        </div>
      </div>
      <div style="max-height:240px;overflow:auto;border:1.5px solid #cbd5e1;border-radius:8px;">
        <table style="width:100%;border-collapse:collapse;font-size:0.76rem;">
          <thead style="position:sticky;top:0;background:#1e293b;color:#fff;">
            <tr><th style="padding:6px;width:32px;">✓</th><th style="padding:6px;width:38px;">#</th><th style="padding:6px;text-align:left;">வட்டாரம்</th><th style="padding:6px;text-align:left;">பள்ளியின் பெயர்</th><th style="padding:6px;text-align:left;">மின்னஞ்சல் (Email)</th></tr>
          </thead>
          <tbody>${withEmRows || '<tr><td colspan="5" style="padding:12px;text-align:center;color:#64748b;">மின்னஞ்சல் உள்ள நிலுவைப் பள்ளிகள் இல்லை.</td></tr>'}</tbody>
        </table>
      </div>
      ${noEmHtml}`;
  };

  function getSelectedAltClsEmailsV1130() {
    return Array.from(new Set(
      Array.from(document.querySelectorAll(".altClsEmailChkV1130:checked"))
        .map(c => String(c.value || "").trim())
        .filter(Boolean)
    ));
  }

  window.copyAltClsPendingEmailsV1130 = function() {
    const emails = getSelectedAltClsEmailsV1130();
    if (!emails.length) return alert("தேர்ந்தெடுக்கப்பட்ட மின்னஞ்சல்கள் இல்லை.");
    const txt = emails.join(", ");
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(() => {
        if (typeof showToast === "function") showToast(`📋 ${emails.length} மின்னஞ்சல் முகவரிகள் Copy செய்யப்பட்டன!`, "#0284c7");
      });
    } else {
      prompt("மின்னஞ்சல் முகவரிகளை Copy செய்யவும்:", txt);
    }
  };

  window.openAltClsPendingGmailBccV1130 = function() {
    const emails = getSelectedAltClsEmailsV1130();
    if (!emails.length) return alert("தேர்ந்தெடுக்கப்பட்ட மின்னஞ்சல்கள் இல்லை.");
    const subj = (document.getElementById("altClsBulkSubjV1130")?.value || "").trim();
    const body = (document.getElementById("altClsBulkBodyV1130")?.value || "").trim();
    const url = `https://mail.google.com/mail/?view=cm&fs=1&bcc=${encodeURIComponent(emails.join(","))}&su=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`;
    window.open(url, "_blank");
  };

  window.executeAltClsPendingBulkEmailV1130 = async function() {
    const emails = getSelectedAltClsEmailsV1130();
    const subj = (document.getElementById("altClsBulkSubjV1130")?.value || "").trim();
    const body = (document.getElementById("altClsBulkBodyV1130")?.value || "").trim();
    if (!emails.length) return alert("குறைந்தது ஒரு பள்ளியையாவது தேர்ந்தெடுக்கவும்.");
    if (!subj || !body) return alert("மின்னஞ்சல் தலைப்பு மற்றும் செய்தியை உள்ளிடவும்.");
    if (!confirm(`தேர்ந்தெடுக்கப்பட்ட ${emails.length} நிலுவைப் பள்ளிகளின் மின்னஞ்சல்களுக்கு நினைவூட்டல் அனுப்பவா?`)) return;

    const btn = document.getElementById("altClsBulkSendNowBtnV1130");
    const prog = document.getElementById("altClsBulkSendProgressV1130");
    if (btn) btn.disabled = true;
    if (prog) {
      prog.style.display = "block";
      prog.style.background = "#eff6ff";
      prog.style.border = "1.5px solid #93c5fd";
      prog.style.color = "#1e40af";
    }

    const batchSize = 25;
    const totalBatches = Math.ceil(emails.length / batchSize);
    let sentCount = 0;
    let failedBatches = 0;

    for (let b = 0; b < totalBatches; b++) {
      const chunk = emails.slice(b * batchSize, (b + 1) * batchSize);
      if (prog) prog.textContent = `📡 தொகுப்பு ${b + 1} / ${totalBatches} (${chunk.length} பள்ளிகள்) அனுப்பப்படுகிறது...`;
      try {
        if (typeof sendToAppsScript !== "function") throw new Error("Apps Script இணைப்பு கிடைக்கவில்லை.");
        await sendToAppsScript({
          action: "send_circular_emails",
          circular: {
            id: "ALT-REM-" + Date.now(),
            category: "மாற்று ஏற்பாட்டு வகுப்பறைகள் – அவசர நினைவூட்டல்",
            headline: subj,
            desc: body,
            link: "https://portal.ceosvg.in",
            createdAt: new Date().toLocaleString("en-IN")
          },
          recipients: chunk
        });
        sentCount += chunk.length;
      } catch (e) {
        failedBatches++;
      }
      if (b < totalBatches - 1) await new Promise(r => setTimeout(r, 700));
    }

    if (btn) btn.disabled = false;
    if (prog) {
      if (failedBatches === 0) {
        prog.style.background = "#f0fdf4";
        prog.style.border = "1.5px solid #86efac";
        prog.style.color = "#15803d";
        prog.textContent = `✅ மொத்தம் ${sentCount} நிலுவைப் பள்ளிகளின் மின்னஞ்சல்களுக்கு நினைவூட்டல் வெற்றிகரமாக அனுப்பப்பட்டது!`;
        if (typeof showToast === "function") showToast(`✅ ${sentCount} நிலுவைப் பள்ளிகளுக்கு Bulk Email அனுப்பப்பட்டது!`, "#15803d");
      } else {
        prog.style.background = "#fef2f2";
        prog.style.border = "1.5px solid #fca5a5";
        prog.style.color = "#991b1b";
        prog.textContent = `⚠️ ${sentCount} பள்ளிகளுக்கு அனுப்பப்பட்டது; ${failedBatches} தொகுப்பில் தாமதம்/பிழை. தேவைப்பட்டால் 'Gmail BCC-இல் திற' பொத்தானைப் பயன்படுத்தலாம்.`;
      }
    }
  };
})();


/* ============================================================================
 * CEOSVG v11.38: RESULT ANALYSIS PER-EXAM BULK EMAIL REMINDER MODULE
 * - Finds all eligible schools that have NOT entered marks (Not Started) OR
 *   NOT clicked Final Submit (Draft) for any selected Exam & Class (10th/12th)
 * - Sends Bulk Email reminders in safe batches via Apps Script send_circular_emails
 * ============================================================================ */
(function initCeosvgRaPendingBulkEmailV1138() {
  window._raBulkEmailRowsV1138 = [];

  function esc38(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getRaTermsListV1138() {
    const fallback = [
      { key: "2026_MIDTERM_1", shortName: "1. முதல் இடைப்பருவத் தேர்வு (1st Mid-Term)" },
      { key: "2026_QUARTERLY", shortName: "2. காலாண்டுத் தேர்வு (Quarterly)" },
      { key: "2026_MIDTERM_2", shortName: "3. இரண்டாம் இடைப்பருவத் தேர்வு (2nd Mid-Term)" },
      { key: "2026_HALF_YEARLY", shortName: "4. அரையாண்டுத் தேர்வு (Half-Yearly)" },
      { key: "2027_REVISION_1", shortName: "5. முதல் திருப்புதல் தேர்வு (Revision 1)" },
      { key: "2027_REVISION_2", shortName: "6. இரண்டாம் திருப்புதல் தேர்வு (Revision 2)" },
      { key: "2027_REVISION_3", shortName: "7. மூன்றாம் திருப்புதல் தேர்வு (Revision 3)" },
      { key: "2027_SPECIAL_MODEL", shortName: "8. சிறப்பு மாதிரித்தேர்வு (Special Model)" }
    ];
    try {
      const _termsMetaV1154 = (typeof EXAM_RESULT_TERMS_META !== "undefined" && EXAM_RESULT_TERMS_META)
        ? EXAM_RESULT_TERMS_META
        : ((typeof EXAM_TERM_META_MAP !== "undefined" && EXAM_TERM_META_MAP) ? EXAM_TERM_META_MAP : null);
      if (typeof ORDERED_EXAM_TERM_KEYS !== "undefined" && Array.isArray(ORDERED_EXAM_TERM_KEYS) && _termsMetaV1154) {
        return ORDERED_EXAM_TERM_KEYS.map(k => ({
          key: k,
          shortName: (_termsMetaV1154[k] && _termsMetaV1154[k].shortName) || k
        }));
      }
    } catch (e) {}
    return fallback;
  }

  function getEligibleSchoolsForStdV1138(stdStr) {
    const ms = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools : [];
    const is12 = String(stdStr) === "12";
    return ms.filter(s => {
      if (!s || !s.uNo) return false;
      const mg = String(s.mgmt1 || "").trim().toUpperCase();
      if (mg === "4CG" || mg === "5IC" || mg === "6CB" || Number(s.uNo) >= 900) return false;
      if (typeof window.isNonStateBoardSchool === "function" && window.isNonStateBoardSchool(s)) return false;
      const lv = String(s.level || "").toUpperCase();
      if (is12) return lv === "HSS" || (typeof isHigherSecondarySchool === "function" && isHigherSecondarySchool(s));
      return lv === "HS" || lv === "HSS" || lv === "MS";
    });
  }

  function getDefaultEmailTemplateV1138(stdStr, termLabel) {
    const clsTa = String(stdStr) === "12" ? "12-ஆம் வகுப்பு (HSC +2)" : "10-ஆம் வகுப்பு (SSLC)";
    const subject = `⚠️ நினைவூட்டல்: ${clsTa} – ${termLabel} தேர்ச்சிப் பகுப்பாய்வு (Result Analysis) பதிவு & Final Submit`;
    const body = [
      `அன்புடைய தலைமையாசிரியர் / முதல்வர் அவர்களுக்கு,`,
      ``,
      `சிவகங்கை மாவட்ட முதன்மைக் கல்வி அலுவலகத்தின் https://portal.ceosvg.in இணையதளத்தில் ${clsTa} – ${termLabel} தேர்விற்கான மாணவர் தேர்ச்சிப் பகுப்பாய்வு (Result Analysis) விவரங்கள் உங்கள் பள்ளியால் இன்னும் முழுமையாகப் பூர்த்தி செய்யப்படவில்லை / Final Submit வழங்கப்படவில்லை.`,
      ``,
      `எனவே, உடனடியாக உங்கள் பள்ளி உள்நுழைவில் (School Login) சென்று:`,
      `1. மாணவர்களின் மதிப்பெண் விவரங்களை முழுமையாகப் பதிவு செய்யவும்.`,
      `2. பதிவு முடிந்தவுடன் கட்டாயம் '✅ Final Submit' பொத்தானை அழுத்தி இறுதிச் சமர்ப்பிப்பு செய்யவும்.`,
      ``,
      `இணையதள முகவரி: https://portal.ceosvg.in`,
      ``,
      `— முதன்மைக் கல்வி அலுவலகம், சிவகங்கை மாவட்டம்`
    ].join("\n");
    return { subject, body };
  }

  window.openAdminRaPendingBulkEmailModalV1138 = function() {
    let modal = document.getElementById("admRaPendingEmailModalV1138");
    const curStd = (typeof _activeResultAnalysisStd !== "undefined" && _activeResultAnalysisStd) ? String(_activeResultAnalysisStd) : "10";
    const curTerm = (typeof _activeMidTermTermKey !== "undefined" && _activeMidTermTermKey) ? String(_activeMidTermTermKey) : "2026_QUARTERLY";
    const terms = getRaTermsListV1138();
    const blocks = Array.from(new Set(((typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools : []).map(s => s.block).filter(Boolean))).sort();

    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admRaPendingEmailModalV1138";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.76);z-index:99999;display:flex;align-items:center;justify-content:center;padding:10px;";
      modal.innerHTML = `
        <div style="background:#fff;width:100%;max-width:1060px;max-height:94vh;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.42);">
          <div style="background:linear-gradient(135deg,#0f766e,#1d4ed8);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <div style="font-size:1.04rem;font-weight:900;">📧 தேர்ச்சிப் பகுப்பாய்வு — நிலுவைப் பள்ளிகளுக்கு Bulk Email நினைவூட்டல்</div>
              <div style="font-size:0.75rem;opacity:0.93;">மதிப்பெண் பதிவு செய்யாத (Not Started) மற்றும் Final Submit கொடுக்காத (Draft) பள்ளிகளைத் தேர்வு வாரியாகக் கண்டறிந்து மொத்தமாக Email நினைவூட்டல் அனுப்பவும்.</div>
            </div>
            <button type="button" onclick="document.getElementById('admRaPendingEmailModalV1138').style.display='none'" style="background:rgba(255,255,255,0.22);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
          </div>
          <div style="padding:12px 16px;overflow-y:auto;flex:1;">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:10px;margin-bottom:10px;">
              <div>
                <label style="font-size:0.73rem;font-weight:800;color:#334155;">வகுப்பு (Class)</label>
                <select id="raMailStdV1138" onchange="window.refreshRaPendingEmailModalV1138(true)" style="width:100%;padding:6px 8px;border:1.5px solid #cbd5e1;border-radius:7px;font-weight:800;font-size:0.8rem;">
                  <option value="10">📘 10-ஆம் வகுப்பு (SSLC)</option>
                  <option value="12">📙 12-ஆம் வகுப்பு (HSC +2)</option>
                </select>
              </div>
              <div>
                <label style="font-size:0.73rem;font-weight:800;color:#334155;">தேர்வு (Exam Term)</label>
                <select id="raMailTermV1138" onchange="window.refreshRaPendingEmailModalV1138(true)" style="width:100%;padding:6px 8px;border:1.5px solid #cbd5e1;border-radius:7px;font-weight:800;font-size:0.8rem;"></select>
              </div>
              <div>
                <label style="font-size:0.73rem;font-weight:800;color:#334155;">நிலுவை வகை (Status)</label>
                <select id="raMailStatusV1138" onchange="window.refreshRaPendingEmailModalV1138(false)" style="width:100%;padding:6px 8px;border:1.5px solid #f59e0b;background:#fffbeb;border-radius:7px;font-weight:800;font-size:0.8rem;">
                  <option value="BOTH">🔴🟡 இரண்டும் (பதிவு இல்லை + Final Submit இல்லை)</option>
                  <option value="NOT_STARTED">🔴 மதிப்பெண் பதிவு செய்யாதவை மட்டும்</option>
                  <option value="NOT_FINAL">🟡 பதிவு செய்தும் Final Submit கொடுக்காதவை மட்டும்</option>
                </select>
              </div>
              <div>
                <label style="font-size:0.73rem;font-weight:800;color:#334155;">ஒன்றியம் (Block)</label>
                <select id="raMailBlockV1138" onchange="window.refreshRaPendingEmailModalV1138(false)" style="width:100%;padding:6px 8px;border:1.5px solid #cbd5e1;border-radius:7px;font-weight:700;font-size:0.8rem;"></select>
              </div>
              <div>
                <label style="font-size:0.73rem;font-weight:800;color:#334155;">நிர்வாகம் (Management)</label>
                <select id="raMailMgmtV1138" onchange="window.refreshRaPendingEmailModalV1138(false)" style="width:100%;padding:6px 8px;border:1.5px solid #cbd5e1;border-radius:7px;font-weight:700;font-size:0.8rem;">
                  <option value="">அனைத்து நிர்வாகங்கள்</option>
                  <option value="1G">1G - அரசுப் பள்ளிகள்</option>
                  <option value="2A">2A - அரசு உதவிபெறும்</option>
                  <option value="3P">3P - தனியார் / மெட்ரிக்</option>
                </select>
              </div>
            </div>

            <div id="raMailKpiStripV1138" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:8px;margin-bottom:10px;"></div>

            <div style="display:grid;grid-template-columns:1.25fr 0.95fr;gap:12px;align-items:start;">
              <div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;flex-wrap:wrap;">
                  <label style="font-size:0.78rem;font-weight:900;color:#0f294a;cursor:pointer;">
                    <input type="checkbox" id="raMailSelectAllV1138" checked onchange="window.toggleAllRaPendingEmailChecksV1138(this.checked)">
                    அனைத்தையும் தேர்ந்தெடு (<span id="raMailSelCountV1138">0</span> பள்ளிகள்)
                  </label>
                  <input type="text" id="raMailSearchV1138" placeholder="🔍 U.No / பள்ளி / Email தேடு..." oninput="window.refreshRaPendingEmailModalV1138(false)" style="padding:4px 8px;border:1px solid #cbd5e1;border-radius:6px;font-size:0.76rem;width:210px;">
                </div>
                <div style="max-height:310px;overflow:auto;border:1.5px solid #cbd5e1;border-radius:8px;">
                  <table style="width:100%;border-collapse:collapse;font-size:0.75rem;">
                    <thead style="position:sticky;top:0;background:#0f294a;color:#fff;">
                      <tr>
                        <th style="padding:6px;width:30px;">✓</th>
                        <th style="padding:6px;width:54px;">U.No</th>
                        <th style="padding:6px;text-align:left;">பள்ளிப் பெயர் &amp; ஒன்றியம்</th>
                        <th style="padding:6px;width:112px;">நிலை</th>
                        <th style="padding:6px;text-align:left;">மின்னஞ்சல் (Email)</th>
                      </tr>
                    </thead>
                    <tbody id="raMailTableBodyV1138"></tbody>
                  </table>
                </div>
              </div>
              <div style="background:#f8fafc;border:1.5px solid #bfdbfe;border-radius:10px;padding:10px;">
                <div style="font-size:0.82rem;font-weight:900;color:#1e40af;margin-bottom:6px;">✉️ நினைவூட்டல் மின்னஞ்சல் உள்ளடக்கம்</div>
                <label style="font-size:0.73rem;font-weight:800;color:#334155;">பொருள் (Subject)</label>
                <input type="text" id="raMailSubjectV1138" style="width:100%;padding:6px 8px;border:1.5px solid #cbd5e1;border-radius:7px;font-size:0.78rem;font-weight:800;margin-bottom:8px;">
                <label style="font-size:0.73rem;font-weight:800;color:#334155;">செய்தி (Message)</label>
                <textarea id="raMailBodyV1138" rows="10" style="width:100%;padding:7px 8px;border:1.5px solid #cbd5e1;border-radius:7px;font-size:0.76rem;line-height:1.45;font-family:inherit;"></textarea>
                <div id="raMailProgBoxV1138" style="display:none;margin-top:8px;padding:7px 10px;background:#eff6ff;border:1px solid #93c5fd;border-radius:7px;font-size:0.76rem;font-weight:800;color:#1e40af;"></div>
              </div>
            </div>
          </div>
          <div style="padding:10px 16px;background:#f8fafc;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <button type="button" onclick="window.copyRaPendingEmailListV1138()" class="btn btn-outline btn-sm" style="font-weight:800;border-color:#0284c7;color:#0369a1;background:#f0f9ff;">📋 Email முகவரிகளை Copy செய்</button>
            <div style="display:flex;gap:8px;">
              <button type="button" onclick="document.getElementById('admRaPendingEmailModalV1138').style.display='none'" class="btn btn-outline btn-sm" style="font-weight:800;">✕ Close</button>
              <button type="button" id="raMailSendBtnV1138" onclick="window.sendRaPendingBulkEmailsV1138()" class="btn btn-primary btn-sm" style="font-weight:900;background:linear-gradient(135deg,#dc2626,#ea580c);border:none;color:#fff;">📧 தேர்ந்தெடுத்த பள்ளிகளுக்கு Bulk Email அனுப்பு</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(modal);
    }

    const stdEl = document.getElementById("raMailStdV1138");
    if (stdEl) stdEl.value = curStd;
    const termEl = document.getElementById("raMailTermV1138");
    if (termEl) {
      termEl.innerHTML = terms.map(t => `<option value="${esc38(t.key)}">${esc38(t.shortName)}</option>`).join("");
      if (terms.some(t => t.key === curTerm)) termEl.value = curTerm;
    }
    const blkEl = document.getElementById("raMailBlockV1138");
    if (blkEl) {
      blkEl.innerHTML = `<option value="">அனைத்து 12 ஒன்றியங்கள்</option>` + blocks.map(b => `<option value="${esc38(b)}">${esc38(b)}</option>`).join("");
    }
    const prog = document.getElementById("raMailProgBoxV1138");
    if (prog) prog.style.display = "none";

    modal.style.display = "flex";
    window.refreshRaPendingEmailModalV1138(true);
  };

  window.refreshRaPendingEmailModalV1138 = function(updateTemplate) {
    const stdStr = document.getElementById("raMailStdV1138")?.value || "10";
    const termKey = document.getElementById("raMailTermV1138")?.value || "2026_QUARTERLY";
    const statusMode = document.getElementById("raMailStatusV1138")?.value || "BOTH";
    const fBlock = document.getElementById("raMailBlockV1138")?.value || "";
    const fMgmt = document.getElementById("raMailMgmtV1138")?.value || "";
    const fQ = (document.getElementById("raMailSearchV1138")?.value || "").trim().toLowerCase();

    const terms = getRaTermsListV1138();
    const termObj = terms.find(t => t.key === termKey);
    const termLabel = termObj ? termObj.shortName : termKey;
    if (updateTemplate) {
      const tpl = getDefaultEmailTemplateV1138(stdStr, termLabel);
      const subEl = document.getElementById("raMailSubjectV1138");
      const bodyEl = document.getElementById("raMailBodyV1138");
      if (subEl) subEl.value = tpl.subject;
      if (bodyEl) bodyEl.value = tpl.body;
    }

    const eligible = getEligibleSchoolsForStdV1138(stdStr);
    let cntSubmitted = 0, cntNotStarted = 0, cntNotFinal = 0;
    const rows = [];

    eligible.forEach(s => {
      if (fBlock && s.block !== fBlock) return;
      if (fMgmt && String(s.mgmt1 || "").toUpperCase() !== fMgmt) return;

      let calc = null;
      try {
        if (typeof computeSchoolExamResultAnalysis === "function") {
          calc = computeSchoolExamResultAnalysis(String(s.uNo), termKey, stdStr);
        }
      } catch (e) {}

      const hasEntries = Boolean(calc && calc.hasStudentEntries && calc.appeared && Number(calc.appeared.t || 0) > 0);
      const isSubmitted = Boolean(calc && calc.rec && calc.rec.isSubmitted);

      if (hasEntries && isSubmitted) {
        cntSubmitted++;
        return;
      }
      const stCode = hasEntries ? "NOT_FINAL" : "NOT_STARTED";
      if (stCode === "NOT_STARTED") cntNotStarted++;
      else cntNotFinal++;

      if (statusMode === "NOT_STARTED" && stCode !== "NOT_STARTED") return;
      if (statusMode === "NOT_FINAL" && stCode !== "NOT_FINAL") return;

      const email = (typeof getSchoolRegisteredEmailAddress === "function") ? getSchoolRegisteredEmailAddress(s) : (s.email || "");
      const hay = `${s.uNo} ${s.nameTa || ""} ${s.nameEn || ""} ${s.block || ""} ${email}`.toLowerCase();
      if (fQ && !hay.includes(fQ)) return;

      rows.push({
        uNo: String(s.uNo),
        nameTa: s.nameTa || s.nameEn || "",
        nameEn: s.nameEn || "",
        block: s.block || "",
        mgmt1: s.mgmt1 || "",
        status: stCode,
        appeared: (calc && calc.appeared) ? Number(calc.appeared.t || 0) : 0,
        email: email || ""
      });
    });

    window._raBulkEmailRowsV1138 = rows;
    const validEmails = rows.filter(r => r.email).length;

    const kpiEl = document.getElementById("raMailKpiStripV1138");
    if (kpiEl) {
      kpiEl.innerHTML = `
        <div style="background:#f0fdf4;border:1.5px solid #86efac;border-radius:9px;padding:7px;text-align:center;"><div style="font-size:0.7rem;font-weight:800;color:#15803d;">✅ Final Submit முடித்தவை</div><div style="font-size:1.2rem;font-weight:900;color:#14532d;">${cntSubmitted}</div></div>
        <div style="background:#fef2f2;border:1.5px solid #fca5a5;border-radius:9px;padding:7px;text-align:center;"><div style="font-size:0.7rem;font-weight:800;color:#b91c1c;">🔴 பதிவு செய்யாதவை</div><div style="font-size:1.2rem;font-weight:900;color:#7f1d1d;">${cntNotStarted}</div></div>
        <div style="background:#fffbeb;border:1.5px solid #fcd34d;border-radius:9px;padding:7px;text-align:center;"><div style="font-size:0.7rem;font-weight:800;color:#b45309;">🟡 Final Submit இல்லை</div><div style="font-size:1.2rem;font-weight:900;color:#78350f;">${cntNotFinal}</div></div>
        <div style="background:#eff6ff;border:1.5px solid #93c5fd;border-radius:9px;padding:7px;text-align:center;"><div style="font-size:0.7rem;font-weight:800;color:#1d4ed8;">📧 Email உள்ள நிலுவைப் பள்ளிகள்</div><div style="font-size:1.2rem;font-weight:900;color:#1e3a8a;">${validEmails} / ${rows.length}</div></div>`;
    }

    const tbody = document.getElementById("raMailTableBodyV1138");
    if (tbody) {
      tbody.innerHTML = rows.length ? rows.map((r, i) => `
        <tr style="border-bottom:1px solid #e2e8f0;background:${i % 2 ? "#f8fafc" : "#fff"};">
          <td style="padding:5px;text-align:center;">
            <input type="checkbox" class="raMailRowChkV1138" data-uno="${esc38(r.uNo)}" data-email="${esc38(r.email)}" ${r.email ? "checked" : "disabled"} onchange="window.updateRaPendingSelCountV1138()">
          </td>
          <td style="padding:5px;text-align:center;font-weight:900;color:#0f294a;">${esc38(r.uNo)}</td>
          <td style="padding:5px;">
            <div style="font-weight:800;color:#0f294a;">${esc38(r.nameTa)}</div>
            <div style="font-size:0.68rem;color:#64748b;">${esc38(r.block)} • ${esc38(r.mgmt1)}</div>
          </td>
          <td style="padding:5px;text-align:center;">
            ${r.status === "NOT_STARTED"
              ? `<span style="background:#fee2e2;color:#b91c1c;padding:2px 6px;border-radius:999px;font-size:0.67rem;font-weight:900;">🔴 பதிவு இல்லை</span>`
              : `<span style="background:#fef3c7;color:#92400e;padding:2px 6px;border-radius:999px;font-size:0.67rem;font-weight:900;">🟡 Submit இல்லை (${r.appeared})</span>`}
          </td>
          <td style="padding:5px;font-size:0.72rem;color:${r.email ? "#0369a1" : "#dc2626"};font-weight:700;word-break:break-all;">
            ${r.email ? esc38(r.email) : "மின்னஞ்சல் இல்லை"}
          </td>
        </tr>`).join("") : `<tr><td colspan="5" style="padding:18px;text-align:center;color:#15803d;font-weight:900;">🎉 அனைத்துப் பள்ளிகளும் Final Submit செய்துவிட்டன!</td></tr>`;
    }
    const selAll = document.getElementById("raMailSelectAllV1138");
    if (selAll) selAll.checked = validEmails > 0;
    window.updateRaPendingSelCountV1138();
  };

  window.toggleAllRaPendingEmailChecksV1138 = function(checked) {
    document.querySelectorAll(".raMailRowChkV1138:not(:disabled)").forEach(chk => { chk.checked = Boolean(checked); });
    window.updateRaPendingSelCountV1138();
  };

  window.updateRaPendingSelCountV1138 = function() {
    const chks = document.querySelectorAll(".raMailRowChkV1138:checked");
    const el = document.getElementById("raMailSelCountV1138");
    if (el) el.textContent = String(chks.length);
    const btn = document.getElementById("raMailSendBtnV1138");
    if (btn) btn.disabled = (chks.length === 0);
  };

  window.copyRaPendingEmailListV1138 = function() {
    const emails = Array.from(document.querySelectorAll(".raMailRowChkV1138:checked")).map(c => c.dataset.email).filter(Boolean);
    if (!emails.length) return alert("தேர்ந்தெடுக்கப்பட்ட மின்னஞ்சல்கள் இல்லை.");
    navigator.clipboard?.writeText(emails.join(", ")).then(() => {
      if (typeof showToast === "function") showToast(`📋 ${emails.length} மின்னஞ்சல் முகவரிகள் Copy செய்யப்பட்டன!`, "#0284c7");
    }).catch(() => prompt("Email முகவரிகளை Copy செய்க:", emails.join(", ")));
  };

  window.sendRaPendingBulkEmailsV1138 = async function() {
    const emails = Array.from(new Set(Array.from(document.querySelectorAll(".raMailRowChkV1138:checked")).map(c => c.dataset.email).filter(Boolean)));
    if (!emails.length) return alert("குறைந்தது ஒரு பள்ளியையாவது தேர்ந்தெடுக்கவும்.");
    const subject = (document.getElementById("raMailSubjectV1138")?.value || "").trim();
    const body = (document.getElementById("raMailBodyV1138")?.value || "").trim();
    if (!subject || !body) return alert("மின்னஞ்சல் பொருள் (Subject) மற்றும் செய்தியை (Message) உள்ளிடவும்.");
    if (!confirm(`தேர்ந்தெடுக்கப்பட்ட ${emails.length} நிலுவைப் பள்ளிகளின் மின்னஞ்சல்களுக்கு Bulk Email நினைவூட்டல் அனுப்பவா?`)) return;

    const btn = document.getElementById("raMailSendBtnV1138");
    const prog = document.getElementById("raMailProgBoxV1138");
    if (btn) btn.disabled = true;
    if (prog) { prog.style.display = "block"; prog.textContent = `⏳ 0 / ${emails.length} பள்ளிகளுக்கு மின்னஞ்சல் அனுப்பப்படுகிறது...`; }

    let sent = 0;
    const batchSize = 25;
    for (let i = 0; i < emails.length; i += batchSize) {
      const chunk = emails.slice(i, i + batchSize);
      try {
        if (typeof sendToAppsScript === "function") {
          await sendToAppsScript({
            action: "send_circular_emails",
            circular: {
              id: "RA-REM-" + Date.now() + "-" + i,
              category: "RESULT ANALYSIS REMINDER",
              headline: subject,
              desc: body,
              link: "https://portal.ceosvg.in",
              createdAt: new Date().toLocaleString("en-IN")
            },
            recipients: chunk
          });
        }
      } catch (e) {}
      sent += chunk.length;
      if (prog) prog.textContent = `📧 ${sent} / ${emails.length} பள்ளிகளுக்கு நினைவூட்டல் அனுப்பப்பட்டது...`;
    }

    if (prog) prog.innerHTML = `✅ மொத்தம் <strong>${sent}</strong> நிலுவைப் பள்ளிகளின் மின்னஞ்சல்களுக்கு Bulk Email நினைவூட்டல் வெற்றிகரமாக அனுப்பப்பட்டது!`;
    if (typeof showToast === "function") showToast(`✅ ${sent} நிலுவைப் பள்ளிகளுக்கு Bulk Email நினைவூட்டல் அனுப்பப்பட்டது!`, "#15803d");
    if (btn) btn.disabled = false;
  };
})();


/* ============================================================================
 * CEOSVG v11.30: SCHOOL MASTER LOCATION EXCEL UPLOADER (25-SCHOOL-LOCATE.xlsx)
 * - Auto-detects TN EMIS School Location Details header row (UDISE_Code,
 *   Latitute/Latitude, Longitude, Address, optional Pincode)
 * - Cleans literal \n / Null, auto-extracts 6-digit TN Pincode (6xxxxx)
 * - Matches strictly against Portal masterSchools (309 schools) by UDISE/U.No
 * - Saves to masterSchools + localStorage + Cloudflare D1
 *   (ceosvg_live/stores/CEOSVG_SCHOOL_LOCATIONS_V1) & auto-hydrates on load
 * ============================================================================ */
(function initCeosvgSchoolLocationUploadV1130() {
  const LOC_CLOUD_PATH = "ceosvg_live/stores/CEOSVG_SCHOOL_LOCATIONS_V1";
  const LOC_LOCAL_KEY = "CEOSVG_SCHOOL_LOCATIONS_V1";
  window._ceosvgSchoolLocDraftV1130 = null;

  function esc30(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function cleanAddrAndPinV1130(rawAddr, rawPin) {
    let addr = String(rawAddr == null ? "" : rawAddr).trim();
    if (!addr || /^(null|nil|n\/a|-|none)$/i.test(addr)) addr = "";
    if (addr) {
      addr = addr.replace(/\\n|\r\n|\n/g, ", ").replace(/\\/g, ", ").replace(/\s*,\s*,+/g, ", ").replace(/^[\s,]+|[\s,]+$/g, "");
    }
    let pin = String(rawPin == null ? "" : rawPin).replace(/\D/g, "").trim();
    if (pin.length !== 6) {
      const m = addr.match(/\b(6\d{5})\b/);
      pin = m ? m[1] : "";
    }
    return { addr, pin };
  }

  function applyLocationMapToMasterSchoolsV1130(locMap) {
    if (!locMap || typeof locMap !== "object") return 0;
    const list = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools : [];
    let applied = 0;
    list.forEach(s => {
      if (!s || !s.uNo) return;
      const rec = locMap[String(s.uNo).trim()] || locMap[String(s.udiseNo || "").replace(/\D/g, "")];
      if (!rec) return;
      if (rec.lat !== undefined && rec.lat !== "") s.latitude = rec.lat;
      if (rec.lng !== undefined && rec.lng !== "") s.longitude = rec.lng;
      if (rec.address !== undefined && rec.address !== "") s.address = rec.address;
      if (rec.pincode !== undefined && rec.pincode !== "") s.pincode = rec.pincode;
      applied++;
    });
    return applied;
  }

  window.openAdminSchoolLocationUploadModalV1130 = function() {
    let modal = document.getElementById("admSchoolLocUploadModalV1130");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admSchoolLocUploadModalV1130";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.74);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;";
      modal.innerHTML = `
        <div style="background:#fff;width:100%;max-width:960px;max-height:92vh;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.4);">
          <div style="background:linear-gradient(135deg,#0f766e,#0284c7);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;">
            <div>
              <div style="font-size:1.02rem;font-weight:900;">📍 School Master — பள்ளி இருப்பிடம் &amp; முகவரி Excel பதிவேற்றம் (Lat / Lng / Address / Pincode)</div>
              <div style="font-size:0.75rem;opacity:0.93;">TN EMIS <code>25-SCHOOL-LOCATE.xlsx</code> கோப்பைப் பதிவேற்றினால் போர்டலில் உள்ள 309 பள்ளிகளின் UDISE எண் மூலம் Latitude, Longitude, Address &amp; Pincode தானாக இணைக்கப்படும்.</div>
            </div>
            <button type="button" onclick="document.getElementById('admSchoolLocUploadModalV1130').style.display='none'" style="background:rgba(255,255,255,0.22);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
          </div>
          <div style="padding:14px 16px;overflow-y:auto;flex:1;">
            <div style="border:2px dashed #0f766e;background:#f0fdfa;border-radius:12px;padding:14px;text-align:center;">
              <div style="font-weight:900;color:#115e59;margin-bottom:6px;">📂 EMIS School Location Excel (.xlsx / .xls / .csv) கோப்பைத் தேர்ந்தெடுக்கவும்</div>
              <div style="font-size:0.76rem;color:#0f766e;margin-bottom:8px;">எ.கா: <code>25-SCHOOL-LOCATE.xlsx</code> (Columns: UDISE_Code, Latitute/Latitude, Longitude, Address)</div>
              <input type="file" id="admSchoolLocFileInputV1130" accept=".xlsx,.xls,.csv" onchange="window.handleAdminSchoolLocationFileSelectV1130(this)" style="font-size:0.84rem;font-weight:700;padding:6px;background:#fff;border:1px solid #5eead4;border-radius:8px;">
            </div>
            <div id="admSchoolLocPreviewAreaV1130" style="margin-top:12px;"></div>
          </div>
          <div style="padding:10px 16px;background:#f8fafc;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div id="admSchoolLocStatusMsgV1130" style="font-size:0.78rem;font-weight:800;color:#0f766e;">தயார் நிலை</div>
            <div style="display:flex;gap:8px;">
              <button type="button" onclick="document.getElementById('admSchoolLocUploadModalV1130').style.display='none'" class="btn btn-outline btn-sm" style="font-weight:800;">✕ Close</button>
              <button type="button" id="admSchoolLocSaveBtnV1130" disabled onclick="window.saveAdminSchoolLocationsToD1V1130()" class="btn btn-primary btn-sm" style="font-weight:900;background:#0f766e;border-color:#0f766e;">💾 Save &amp; Sync to School Master (D1)</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(modal);
    }
    window._ceosvgSchoolLocDraftV1130 = null;
    const inp = document.getElementById("admSchoolLocFileInputV1130"); if (inp) inp.value = "";
    const prev = document.getElementById("admSchoolLocPreviewAreaV1130"); if (prev) prev.innerHTML = "";
    const btn = document.getElementById("admSchoolLocSaveBtnV1130"); if (btn) btn.disabled = true;
    const st = document.getElementById("admSchoolLocStatusMsgV1130"); if (st) st.textContent = "தயார் நிலை — Excel கோப்பைத் தேர்ந்தெடுக்கவும்";
    modal.style.display = "flex";
  };

  window.handleAdminSchoolLocationFileSelectV1130 = async function(input) {
    const file = input && input.files && input.files[0];
    if (!file) return;
    const prev = document.getElementById("admSchoolLocPreviewAreaV1130");
    const st = document.getElementById("admSchoolLocStatusMsgV1130");
    const btn = document.getElementById("admSchoolLocSaveBtnV1130");
    if (st) st.textContent = "⏳ Excel கோப்பு படிக்கப்படுகிறது...";
    try {
      if (typeof XLSX === "undefined") throw new Error("XLSX நூலகம் கிடைக்கவில்லை.");
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });

      let headerIdx = -1, colUdise = -1, colUNo = -1, colLat = -1, colLng = -1, colAddr = -1, colPin = -1;
      for (let i = 0; i < Math.min(15, rows.length); i++) {
        const r = (rows[i] || []).map(x => String(x || "").replace(/\s+/g, " ").trim().toUpperCase());
        const cUd = r.findIndex(h => h.includes("UDISE"));
        const cLa = r.findIndex(h => h.includes("LATIT"));
        const cLn = r.findIndex(h => h.includes("LONGIT"));
        const cAd = r.findIndex(h => h === "ADDRESS" || h.includes("SCHOOL ADDRESS") || h.includes("ADDRESS"));
        if ((cUd >= 0 || cLa >= 0) && (cLa >= 0 || cAd >= 0)) {
          headerIdx = i;
          colUdise = cUd;
          colUNo = r.findIndex(h => h === "U.NO" || h === "UNO" || h === "UN.NO");
          colLat = cLa;
          colLng = cLn;
          colAddr = cAd;
          colPin = r.findIndex(h => h.includes("PINCODE") || h === "PIN");
          break;
        }
      }
      if (headerIdx < 0) throw new Error("UDISE_Code / Latitute / Longitude / Address தலைப்பு வரிசை கண்டறியப்படவில்லை.");

      const msList = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools : [];
      const byUdise = {}, byUNo = {};
      msList.forEach(s => {
        if (!s) return;
        const ud = String(s.udiseNo || "").replace(/\D/g, "");
        if (ud) byUdise[ud] = s;
        if (s.uNo != null) byUNo[String(s.uNo).trim()] = s;
      });

      const locMap = {};
      const matchedPreview = [];
      let withLat = 0, withAddr = 0, withPin = 0;

      for (let i = headerIdx + 1; i < rows.length; i++) {
        const row = rows[i] || [];
        const ud = colUdise >= 0 ? String(row[colUdise] || "").replace(/\D/g, "") : "";
        const un = colUNo >= 0 ? String(row[colUNo] || "").replace(/\D/g, "") : "";
        const sch = (ud && byUdise[ud]) || (un && byUNo[un]) || null;
        if (!sch) continue;

        const rawLat = colLat >= 0 ? String(row[colLat] || "").trim() : "";
        const rawLng = colLng >= 0 ? String(row[colLng] || "").trim() : "";
        const latNum = parseFloat(rawLat), lngNum = parseFloat(rawLng);
        const latStr = Number.isFinite(latNum) && latNum !== 0 ? String(latNum) : "";
        const lngStr = Number.isFinite(lngNum) && lngNum !== 0 ? String(lngNum) : "";
        const { addr, pin } = cleanAddrAndPinV1130(colAddr >= 0 ? row[colAddr] : "", colPin >= 0 ? row[colPin] : "");

        if (latStr && lngStr) withLat++;
        if (addr) withAddr++;
        if (pin) withPin++;

        locMap[String(sch.uNo).trim()] = {
          uNo: String(sch.uNo).trim(),
          udiseNo: String(sch.udiseNo || ud),
          lat: latStr,
          lng: lngStr,
          address: addr,
          pincode: pin
        };
        if (matchedPreview.length < 25) {
          matchedPreview.push({ uNo: sch.uNo, udiseNo: sch.udiseNo, nameTa: sch.nameTa || sch.nameEn, lat: latStr, lng: lngStr, address: addr, pincode: pin });
        }
      }

      const matchedCount = Object.keys(locMap).length;
      if (matchedCount === 0) throw new Error("போர்டல் பள்ளிகளுடன் பொருந்தும் UDISE பதிவுகள் எதுவும் இல்லை.");

      window._ceosvgSchoolLocDraftV1130 = {
        sourceFile: file.name,
        updatedAt: new Date().toISOString(),
        matchedCount,
        locMap
      };

      const sampleRows = matchedPreview.map((x, idx) => `<tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td style="text-align:center;font-weight:900;color:#c2410c;">${esc30(x.uNo)}</td>
        <td style="font-family:monospace;font-size:0.72rem;">${esc30(x.udiseNo)}</td>
        <td><strong>${esc30(x.nameTa)}</strong></td>
        <td style="font-size:0.72rem;white-space:nowrap;">${x.lat && x.lng ? `<a href="https://www.google.com/maps?q=${encodeURIComponent(x.lat + ',' + x.lng)}" target="_blank" style="color:#0369a1;font-weight:800;text-decoration:none;">📍 ${Number(x.lat).toFixed(5)}, ${Number(x.lng).toFixed(5)}</a>` : "-"}</td>
        <td style="font-size:0.72rem;">${esc30(x.address || "-")}</td>
        <td style="text-align:center;font-weight:900;color:#92400e;">${esc30(x.pincode || "-")}</td>
      </tr>`).join("");

      if (prev) {
        prev.innerHTML = `
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin-bottom:10px;">
            <div style="background:#f0fdf4;border:1.5px solid #22c55e;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#15803d;">பொருந்திய பள்ளிகள்</div><div style="font-size:1.3rem;font-weight:900;color:#14532d;">${matchedCount} / ${msList.length}</div></div>
            <div style="background:#eff6ff;border:1.5px solid #3b82f6;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#1d4ed8;">Lat / Lng உள்ளவை</div><div style="font-size:1.3rem;font-weight:900;color:#1e3a8a;">${withLat}</div></div>
            <div style="background:#f0fdfa;border:1.5px solid #14b8a6;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#0f766e;">முகவரி (Address)</div><div style="font-size:1.3rem;font-weight:900;color:#115e59;">${withAddr}</div></div>
            <div style="background:#fffbeb;border:1.5px solid #f59e0b;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#b45309;">Pincode பிரித்தெடுப்பு</div><div style="font-size:1.3rem;font-weight:900;color:#78350f;">${withPin}</div></div>
          </div>
          <div style="max-height:300px;overflow:auto;border:1px solid #cbd5e1;border-radius:8px;">
            <table style="width:100%;border-collapse:collapse;font-size:0.75rem;">
              <thead style="position:sticky;top:0;background:#0f766e;color:#fff;">
                <tr><th style="padding:6px;">#</th><th style="padding:6px;">U.No</th><th style="padding:6px;">UDISE</th><th style="padding:6px;text-align:left;">பள்ளிப் பெயர்</th><th style="padding:6px;">Lat, Lng</th><th style="padding:6px;text-align:left;">Address</th><th style="padding:6px;">Pincode</th></tr>
              </thead>
              <tbody>${sampleRows}</tbody>
            </table>
          </div>
          ${matchedCount > 25 ? `<div style="font-size:0.72rem;color:#64748b;margin-top:4px;text-align:right;">முதல் 25 பள்ளிகள் காட்டப்பட்டுள்ளன (மொத்தம் ${matchedCount} பள்ளிகள்).</div>` : ""}`;
      }
      if (btn) btn.disabled = false;
      if (st) st.textContent = `✅ ${matchedCount} / ${msList.length} பள்ளிகள் பொருந்தின! Save & Sync கிளிக் செய்யவும்.`;
    } catch (err) {
      if (prev) prev.innerHTML = `<div style="background:#fef2f2;border:1px solid #fca5a5;color:#991b1b;padding:10px;border-radius:8px;font-weight:800;">⚠️ பிழை: ${esc30(err.message || err)}</div>`;
      if (st) st.textContent = "❌ கோப்பைப் படிப்பதில் பிழை";
    }
  };

  window.saveAdminSchoolLocationsToD1V1130 = async function() {
    const draft = window._ceosvgSchoolLocDraftV1130;
    if (!draft || !draft.locMap) return;
    const btn = document.getElementById("admSchoolLocSaveBtnV1130");
    const st = document.getElementById("admSchoolLocStatusMsgV1130");
    if (btn) btn.disabled = true;
    if (st) st.textContent = "☁️ School Master & Cloudflare D1-இல் சேமிக்கப்படுகிறது...";

    const applied = applyLocationMapToMasterSchoolsV1130(draft.locMap);
    try { localStorage.setItem(LOC_LOCAL_KEY, JSON.stringify(draft)); } catch (e) {}
    if (typeof safeSetStorage === "function" && typeof masterSchools !== "undefined") {
      safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
    }

    let ok = false;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(LOC_CLOUD_PATH), {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(draft)
        });
        ok = Boolean(r && r.ok);
      }
    } catch (e) {}

    if (typeof renderAdminDirectoryTable === "function") renderAdminDirectoryTable();
    if (st) st.textContent = ok ? `✅ ${applied} பள்ளிகளின் இருப்பிடம் & முகவரி D1-இல் சேமிக்கப்பட்டது!` : `⚠️ ${applied} பள்ளிகள் உலாவியில் சேமிக்கப்பட்டன (D1 இணைப்பைச் சரிபார்க்கவும்)`;
    if (typeof showToast === "function") showToast(`✅ ${applied} பள்ளிகளின் Lat / Lng / Address / Pincode School Master-இல் இணைக்கப்பட்டது!`, "#0f766e");
    setTimeout(() => {
      const m = document.getElementById("admSchoolLocUploadModalV1130");
      if (m) m.style.display = "none";
      if (btn) btn.disabled = false;
    }, 700);
  };

  window.loadAdminSchoolLocationsFromD1V1130 = async function() {
    let loaded = null;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(LOC_CLOUD_PATH));
        if (r && r.ok) {
          const j = await r.json();
          if (j && j.locMap && Object.keys(j.locMap).length) loaded = j;
        }
      }
    } catch (e) {}
    if (!loaded) {
      try {
        const raw = localStorage.getItem(LOC_LOCAL_KEY);
        if (raw) {
          const j = JSON.parse(raw);
          if (j && j.locMap && Object.keys(j.locMap).length) loaded = j;
        }
      } catch (e) {}
    }
    if (loaded && loaded.locMap) {
      const n = applyLocationMapToMasterSchoolsV1130(loaded.locMap);
      if (n > 0 && typeof renderAdminDirectoryTable === "function") renderAdminDirectoryTable();
    }
  };

  // [v11.47] Managed by event-driven initCeosvgD1HydrationCoordinatorV1147
})();



/* ============================================================================
 * v11.42: SCHOOL MASTER — EXISTING SCHOOL INFRASTRUCTURE FACILITIES MODULE
 * - Uploads Govt. School Infrastructure Information.xlsx (auto-merges
 *   'State Data' + 'F1_School ' by UDISE / U.No, plus generic single-sheet fallback)
 * - Syncs to Cloudflare D1: ceosvg_live/stores/CEOSVG_SCHOOL_FACILITIES_V1
 *   and per-school ceosvg_live/school_extra/{uNo}/schoolFacilities
 * - Reflects live in School Portal -> 2. சுயவிவரம் (#schExistingFacilitiesCardV1142)
 *   and தேவைகள் (#schNeedsExistingFacilitiesStripV1142) with school-level edit & sync
 * ============================================================================ */
(function initCeosvgSchoolFacilitiesV1142() {
  const FAC_CLOUD_PATH = "ceosvg_live/stores/CEOSVG_SCHOOL_FACILITIES_V1";
  const FAC_LOCAL_KEY = "CEOSVG_SCHOOL_FACILITIES_V1";

  window._ceosvgSchoolFacStoreV1142 = window._ceosvgSchoolFacStoreV1142 || {
    updatedAt: "",
    fileName: "",
    totalMatched: 0,
    facilitiesMap: {}
  };
  window._ceosvgSchoolFacDraftV1142 = null;

  function escF42(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function numF42(v) {
    if (v === null || v === undefined || v === "") return 0;
    const cleaned = String(v).replace(/,/g, "").trim();
    const n = Number(cleaned);
    return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : 0;
  }

  function intF42(v) {
    return Math.max(0, Math.round(numF42(v)));
  }

  function fmtNumF42(v) {
    return numF42(v).toLocaleString("en-IN");
  }

  function normUdiseF42(v) {
    return String(v == null ? "" : v).replace(/\.0+$/, "").replace(/[^0-9]/g, "").trim();
  }

  function normUNoF42(v) {
    return String(v == null ? "" : v).replace(/\.0+$/, "").trim();
  }

  function getMasterSchoolsF42() {
    if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) && masterSchools.length) return masterSchools;
    if (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) return INITIAL_MASTER_SCHOOLS;
    return [];
  }

  function normalizeFacilityRecordF42(raw, fallbackSchool) {
    const rec = Object.assign({}, raw || {});
    const builtExcl = numF42(rec.builtUpExclToiletSqft);
    const toiletArea = numF42(rec.toiletsAreaSqft);
    let totalBuilt = numF42(rec.totalBuiltUpSqft);
    if (totalBuilt <= 0 && (builtExcl > 0 || toiletArea > 0)) {
      totalBuilt = Math.round((builtExcl + toiletArea) * 100) / 100;
    }
    const girls = intF42(rec.girlsToilets);
    const boys = intF42(rec.boysToilets);
    const cwsnB = intF42(rec.cwsnBoysToilets);
    const cwsnG = intF42(rec.cwsnGirlsToilets);
    const common = intF42(rec.commonToilets);
    const sumToilets = girls + boys + cwsnB + cwsnG + common;
    let totalFunc = intF42(rec.totalFunctionalToilets);
    if (totalFunc <= 0 && sumToilets > 0) totalFunc = sumToilets;

    return {
      uNo: normUNoF42(rec.uNo || (fallbackSchool && fallbackSchool.uNo) || ""),
      udise: normUdiseF42(rec.udise || (fallbackSchool && (fallbackSchool.udiseNo || fallbackSchool.udise)) || ""),
      schoolName: String(rec.schoolName || (fallbackSchool && (fallbackSchool.nameTa || fallbackSchool.nameEn || fallbackSchool.name)) || "").trim(),
      block: String(rec.block || (fallbackSchool && fallbackSchool.block) || "").trim(),
      locationType: String(rec.locationType || "").trim(),
      schoolGenderType: String(rec.schoolGenderType || "").trim(),
      builtUpExclToiletSqft: builtExcl,
      toiletsAreaSqft: toiletArea,
      totalBuiltUpSqft: totalBuilt,
      openAreaSqft: numF42(rec.openAreaSqft),
      girlsToilets: girls,
      boysToilets: boys,
      cwsnBoysToilets: cwsnB,
      cwsnGirlsToilets: cwsnG,
      commonToilets: common,
      totalFunctionalToilets: totalFunc,
      updatedAt: String(rec.updatedAt || new Date().toISOString()),
      updatedBy: String(rec.updatedBy || "ADMIN_EXCEL")
    };
  }

  function applyFacilitiesMapToExtraStoreF42(facMap) {
    if (!facMap || typeof facMap !== "object") return 0;
    let count = 0;
    if (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore) {
      Object.keys(facMap).forEach(uNo => {
        const u = normUNoF42(uNo);
        if (!u || !facMap[uNo]) return;
        if (!schoolExtraDataStore[u]) schoolExtraDataStore[u] = {};
        schoolExtraDataStore[u].schoolFacilities = normalizeFacilityRecordF42(facMap[uNo]);
        count++;
      });
    } else {
      count = Object.keys(facMap).length;
    }
    return count;
  }

  function getFacilityForSchoolF42(uNo) {
    const u = normUNoF42(uNo);
    if (!u) return null;
    if (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[u] && schoolExtraDataStore[u].schoolFacilities) {
      return normalizeFacilityRecordF42(schoolExtraDataStore[u].schoolFacilities);
    }
    const storeMap = (window._ceosvgSchoolFacStoreV1142 && window._ceosvgSchoolFacStoreV1142.facilitiesMap) || {};
    if (storeMap[u]) return normalizeFacilityRecordF42(storeMap[u]);
    return null;
  }

  // ---- Flexible Excel Parser for Govt. School Infrastructure Information.xlsx ----
  function findColIdxF42(headerRow, patterns) {
    for (let c = 0; c < headerRow.length; c++) {
      const h = String(headerRow[c] || "").replace(/\s+/g, " ").trim().toLowerCase();
      if (!h) continue;
      for (let p = 0; p < patterns.length; p++) {
        if (patterns[p].test(h)) return c;
      }
    }
    return -1;
  }

  function parseSheetRowsF42(ws) {
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
    if (!rows || rows.length < 2) return [];
    let headerIdx = -1;
    for (let r = 0; r < Math.min(8, rows.length); r++) {
      const joined = (rows[r] || []).map(x => String(x || "").toLowerCase()).join(" | ");
      if (joined.includes("udise") && (joined.includes("built") || joined.includes("toilet") || joined.includes("open area"))) {
        headerIdx = r;
        break;
      }
    }
    if (headerIdx === -1) return [];
    const hdr = rows[headerIdx].map(x => String(x || "").replace(/\s+/g, " ").trim());

    const colUdise = findColIdxF42(hdr, [/^udise/, /udise/]);
    const colUNo = findColIdxF42(hdr, [/^un\.?\s*no/, /^u\.?\s*no/, /unique\s*no/]);
    const colName = findColIdxF42(hdr, [/name of the school/, /school name/]);
    const colBlock = findColIdxF42(hdr, [/^block$/]);
    const colLoc = findColIdxF42(hdr, [/^location$/]);
    const colGender = findColIdxF42(hdr, [/co-ed/, /all girls/, /gender/]);
    const colBuiltExcl = findColIdxF42(hdr, [/excluding\s*toilet/, /\(a\)\s*built/]);
    const colToiletArea = findColIdxF42(hdr, [/toilets?\s*area/, /\(b\)\s*toilet/]);
    const colBuiltTotal = findColIdxF42(hdr, [/\(a\+b\)/, /built\s*up\s*\+\s*toilet/, /school building\s*built-up area/, /total built-up/]);
    const colOpenArea = findColIdxF42(hdr, [/total open area/, /open area/, /play\s*ground/]);
    const colGirlsT = findColIdxF42(hdr, [/total girls toilet/, /girls toilet/]);
    const colBoysT = findColIdxF42(hdr, [/total boys toilet/, /boys toilet/]);
    const colCwsnBoysT = findColIdxF42(hdr, [/cwsn\s*boys\s*toilet/]);
    const colCwsnGirlsT = findColIdxF42(hdr, [/cwsn\s*girls\s*toilet/]);
    const colCommonT = findColIdxF42(hdr, [/common\s*toilet/]);
    const colTotalFuncT = findColIdxF42(hdr, [/total toilet in schools/, /functional toilets/, /total functional toilet/]);

    const parsed = [];
    for (let r = headerIdx + 1; r < rows.length; r++) {
      const row = rows[r] || [];
      const udise = colUdise >= 0 ? normUdiseF42(row[colUdise]) : "";
      const uNo = colUNo >= 0 ? normUNoF42(row[colUNo]) : "";
      if (udise.length < 10 && !/^\d{3,4}$/.test(uNo)) continue;

      parsed.push({
        udise,
        uNo,
        schoolName: colName >= 0 ? String(row[colName] || "").replace(/\s+/g, " ").trim() : "",
        block: colBlock >= 0 ? String(row[colBlock] || "").trim() : "",
        locationType: colLoc >= 0 ? String(row[colLoc] || "").trim() : "",
        schoolGenderType: colGender >= 0 ? String(row[colGender] || "").trim() : "",
        builtUpExclToiletSqft: colBuiltExcl >= 0 ? numF42(row[colBuiltExcl]) : null,
        toiletsAreaSqft: colToiletArea >= 0 ? numF42(row[colToiletArea]) : null,
        totalBuiltUpSqft: colBuiltTotal >= 0 ? numF42(row[colBuiltTotal]) : null,
        openAreaSqft: colOpenArea >= 0 ? numF42(row[colOpenArea]) : null,
        girlsToilets: colGirlsT >= 0 ? intF42(row[colGirlsT]) : null,
        boysToilets: colBoysT >= 0 ? intF42(row[colBoysT]) : null,
        cwsnBoysToilets: colCwsnBoysT >= 0 ? intF42(row[colCwsnBoysT]) : null,
        cwsnGirlsToilets: colCwsnGirlsT >= 0 ? intF42(row[colCwsnGirlsT]) : null,
        commonToilets: colCommonT >= 0 ? intF42(row[colCommonT]) : null,
        totalFunctionalToilets: colTotalFuncT >= 0 ? intF42(row[colTotalFuncT]) : null
      });
    }
    return parsed;
  }

  // ---- ADMIN MODAL (School Master) ----
  window.openAdminSchoolFacilitiesModalV1142 = function() {
    let modal = document.getElementById("admSchoolFacModalV1142");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "admSchoolFacModalV1142";
      modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;";
      modal.innerHTML = `
        <div style="background:#fff;width:100%;max-width:1080px;max-height:92vh;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.42);">
          <div style="background:linear-gradient(135deg,#4f46e5,#0d9488);color:#fff;padding:13px 18px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
            <div>
              <div style="font-size:1.05rem;font-weight:900;">🏢 School Master — பள்ளி உள்கட்டமைப்பு வசதிகள் மேலாண்மை &amp; Excel பதிவேற்றம்</div>
              <div style="font-size:0.76rem;opacity:0.94;"><code>Govt. School Infrastructure Information.xlsx</code> கோப்பைப் பதிவேற்றினால் <strong>State Data</strong> + <strong>F1_School</strong> ஆகிய இரு தாள்களும் தானாக இணைக்கப்பட்டு பள்ளிகளின் <strong>2. சுயவிவரம்</strong> &amp; <strong>தேவைகள்</strong> பகுதியில் உடனடியாகப் பிரதிபலிக்கும்.</div>
            </div>
            <button type="button" onclick="document.getElementById('admSchoolFacModalV1142').style.display='none'" style="background:rgba(255,255,255,0.2);border:none;color:#fff;font-size:1.1rem;font-weight:900;width:32px;height:32px;border-radius:8px;cursor:pointer;">✕</button>
          </div>

          <div style="padding:14px 18px;overflow-y:auto;flex:1;">
            <div style="background:#eef2ff;border:2px dashed #6366f1;border-radius:10px;padding:12px 14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-bottom:12px;">
              <div>
                <div style="font-size:0.86rem;font-weight:900;color:#312e81;">📥 பள்ளி வசதிகள் Excel கோப்பு பதிவேற்றம் (.xlsx / .xls)</div>
                <div style="font-size:0.74rem;color:#4338ca;">Built-up Area (Sq.Ft), Toilets Area, Open Area (Playground), Girls / Boys / CWSN / Common Toilets, Location &amp; Gender Type</div>
              </div>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                <input type="file" id="admSchoolFacFileInputV1142" accept=".xlsx,.xls,.csv" onchange="window.handleAdminSchoolFacFileV1142(this)" style="font-size:0.8rem;max-width:260px;background:#fff;padding:5px;border-radius:6px;border:1px solid #c7d2fe;">
                <button type="button" onclick="window.exportAdminSchoolFacCsvV1142()" class="btn btn-outline btn-sm" style="background:#ecfdf5;color:#047857;border-color:#6ee7b7;font-weight:800;">📗 CSV</button>
                <button type="button" onclick="window.printAdminSchoolFacReportV1142()" class="btn btn-outline btn-sm" style="background:#f8fafc;color:#1e293b;border-color:#cbd5e1;font-weight:800;">🖨️ A4 அச்சிடு</button>
              </div>
            </div>

            <div id="admSchoolFacPreviewBoxV1142"></div>
          </div>

          <div style="padding:10px 18px;background:#f8fafc;border-top:1px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
            <span id="admSchoolFacStatusMsgV1142" style="font-size:0.8rem;font-weight:800;color:#334155;"></span>
            <div style="display:flex;gap:8px;">
              <button type="button" onclick="document.getElementById('admSchoolFacModalV1142').style.display='none'" class="btn btn-outline btn-sm" style="font-weight:800;">✖️ மூடு (Close)</button>
              <button type="button" id="admSchoolFacSaveBtnV1142" onclick="window.saveAdminSchoolFacilitiesToD1V1142()" disabled class="btn btn-success btn-sm" style="font-weight:900;background:linear-gradient(135deg,#059669,#0d9488);border:none;">☁️ சேமி &amp; D1 ஒத்திசை (Save &amp; Sync)</button>
            </div>
          </div>
        </div>`;
      document.body.appendChild(modal);
    }
    modal.style.display = "flex";
    window._ceosvgSchoolFacDraftV1142 = null;
    const inp = document.getElementById("admSchoolFacFileInputV1142");
    if (inp) inp.value = "";
    const saveBtn = document.getElementById("admSchoolFacSaveBtnV1142");
    if (saveBtn) saveBtn.disabled = true;
    window.renderAdminSchoolFacTableV1142(false);
  };

  window.renderAdminSchoolFacTableV1142 = function(isDraftMode) {
    const box = document.getElementById("admSchoolFacPreviewBoxV1142");
    const st = document.getElementById("admSchoolFacStatusMsgV1142");
    if (!box) return;

    const src = isDraftMode ? window._ceosvgSchoolFacDraftV1142 : window._ceosvgSchoolFacStoreV1142;
    const facMap = (src && src.facilitiesMap) ? src.facilitiesMap : {};
    const keys = Object.keys(facMap).sort((a, b) => Number(a) - Number(b));
    const q = (document.getElementById("admSchoolFacSearchV1142") && document.getElementById("admSchoolFacSearchV1142").value || "").trim().toLowerCase();

    if (!keys.length) {
      box.innerHTML = `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:24px;text-align:center;color:#64748b;font-weight:700;">
        📂 இதுவரை பள்ளி வசதிகள் தரவு பதிவேற்றப்படவில்லை.<br>
        மேலுள்ள <strong>Excel பதிவேற்றம்</strong> மூலம் <code>Govt. School Infrastructure Information.xlsx</code> கோப்பைத் தேர்ந்தெடுக்கவும்.
      </div>`;
      if (st) st.textContent = "Excel கோப்பைத் தேர்ந்தெடுத்துப் பதிவேற்றவும்.";
      return;
    }

    let sumBuilt = 0, sumOpen = 0, sumToilets = 0, sumGirls = 0, sumBoys = 0, sumCwsn = 0, sumCommon = 0;
    const filtered = [];
    keys.forEach(uNo => {
      const r = facMap[uNo];
      sumBuilt += numF42(r.totalBuiltUpSqft);
      sumOpen += numF42(r.openAreaSqft);
      sumToilets += intF42(r.totalFunctionalToilets);
      sumGirls += intF42(r.girlsToilets);
      sumBoys += intF42(r.boysToilets);
      sumCwsn += intF42(r.cwsnBoysToilets) + intF42(r.cwsnGirlsToilets);
      sumCommon += intF42(r.commonToilets);
      if (!q || String(uNo).toLowerCase().includes(q) || String(r.udise || "").toLowerCase().includes(q) || String(r.schoolName || "").toLowerCase().includes(q) || String(r.block || "").toLowerCase().includes(q)) {
        filtered.push(r);
      }
    });

    const unmatched = (isDraftMode && src.unmatchedList && src.unmatchedList.length) ? src.unmatchedList : [];
    const unmatchedHtml = unmatched.length ? `
      <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:8px;padding:8px 12px;margin-bottom:10px;font-size:0.76rem;color:#92400e;">
        ⚠️ போர்டல் முதன்மைப் பட்டியலில் பொருந்தாத பள்ளிகள் (${unmatched.length}):
        ${unmatched.map(u => `<span style="display:inline-block;background:#fef3c7;padding:1px 6px;border-radius:4px;margin:2px;font-weight:800;">${escF42(u.udise)} — ${escF42(u.schoolName)}</span>`).join("")}
      </div>` : "";

    const modeBadge = isDraftMode
      ? `<span style="background:#fef3c7;color:#92400e;border:1px solid #f59e0b;padding:2px 8px;border-radius:999px;font-size:0.74rem;font-weight:900;">📝 பதிவேற்ற முன்னோட்டம் (சேமிக்கப்படவில்லை)</span>`
      : `<span style="background:#dcfce7;color:#166534;border:1px solid #86efac;padding:2px 8px;border-radius:999px;font-size:0.74rem;font-weight:900;">☁️ D1-இல் சேமிக்கப்பட்ட தரவு (${src.updatedAt ? escF42(String(src.updatedAt).slice(0,10)) : "Live"})</span>`;

    const rowsHtml = filtered.map((r, idx) => `
      <tr style="border-bottom:1px solid #e2e8f0;${idx % 2 ? 'background:#f8fafc;' : ''}">
        <td style="padding:6px;text-align:center;font-weight:800;color:#1d4ed8;">U${escF42(r.uNo)}</td>
        <td style="padding:6px;font-family:monospace;font-size:0.74rem;">${escF42(r.udise)}</td>
        <td style="padding:6px;">
          <div style="font-weight:800;color:#0f172a;font-size:0.78rem;">${escF42(r.schoolName)}</div>
          <div style="font-size:0.7rem;color:#64748b;">${escF42(r.block)}${r.locationType ? " • " + escF42(r.locationType) : ""}${r.schoolGenderType ? " • " + escF42(r.schoolGenderType) : ""}</div>
        </td>
        <td style="padding:6px;text-align:right;font-weight:700;">${fmtNumF42(r.builtUpExclToiletSqft)}</td>
        <td style="padding:6px;text-align:right;">${fmtNumF42(r.toiletsAreaSqft)}</td>
        <td style="padding:6px;text-align:right;font-weight:900;color:#0f766e;">${fmtNumF42(r.totalBuiltUpSqft)}</td>
        <td style="padding:6px;text-align:right;font-weight:800;color:#4f46e5;">${fmtNumF42(r.openAreaSqft)}</td>
        <td style="padding:6px;text-align:center;font-weight:800;color:#be185d;">${r.girlsToilets}</td>
        <td style="padding:6px;text-align:center;font-weight:800;color:#1d4ed8;">${r.boysToilets}</td>
        <td style="padding:6px;text-align:center;">${r.cwsnBoysToilets}/${r.cwsnGirlsToilets}</td>
        <td style="padding:6px;text-align:center;">${r.commonToilets}</td>
        <td style="padding:6px;text-align:center;font-weight:900;background:#ecfdf5;color:#065f46;">${r.totalFunctionalToilets}</td>
      </tr>`).join("");

    box.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:10px;">
        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:8px 10px;">
          <div style="font-size:0.7rem;color:#1e40af;font-weight:800;">பொருந்திய பள்ளிகள்</div>
          <div style="font-size:1.15rem;font-weight:900;color:#1d4ed8;">${keys.length}</div>
        </div>
        <div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;padding:8px 10px;">
          <div style="font-size:0.7rem;color:#115e59;font-weight:800;">மொத்த கட்டிடப் பரப்பு (Sq.Ft)</div>
          <div style="font-size:1.05rem;font-weight:900;color:#0f766e;">${fmtNumF42(sumBuilt)}</div>
        </div>
        <div style="background:#eef2ff;border:1px solid #c7d2fe;border-radius:8px;padding:8px 10px;">
          <div style="font-size:0.7rem;color:#3730a3;font-weight:800;">மொத்த திறந்தவெளி (Sq.Ft)</div>
          <div style="font-size:1.05rem;font-weight:900;color:#4f46e5;">${fmtNumF42(sumOpen)}</div>
        </div>
        <div style="background:#ecfdf5;border:1px solid #a7f3d0;border-radius:8px;padding:8px 10px;">
          <div style="font-size:0.7rem;color:#065f46;font-weight:800;">மொத்த கழிப்பறைகள் (Functional)</div>
          <div style="font-size:1.05rem;font-weight:900;color:#047857;">${fmtNumF42(sumToilets)} <span style="font-size:0.68rem;font-weight:700;">(G:${sumGirls} B:${sumBoys} CWSN:${sumCwsn} Com:${sumCommon})</span></div>
        </div>
      </div>
      ${unmatchedHtml}
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">${modeBadge}<span style="font-size:0.75rem;color:#475569;font-weight:700;">காட்டப்படுபவை: ${filtered.length} / ${keys.length}</span></div>
        <input type="text" id="admSchoolFacSearchV1142" value="${escF42(q)}" oninput="window.renderAdminSchoolFacTableV1142(${isDraftMode ? 'true' : 'false'})" placeholder="🔍 U.No / UDISE / பள்ளி / ஒன்றியம் தேடு..." style="padding:5px 10px;border:1px solid #cbd5e1;border-radius:7px;font-size:0.78rem;min-width:240px;">
      </div>
      <div style="max-height:370px;overflow:auto;border:1px solid #cbd5e1;border-radius:8px;">
        <table style="width:100%;border-collapse:collapse;font-size:0.75rem;">
          <thead style="position:sticky;top:0;background:#1e293b;color:#fff;z-index:2;">
            <tr>
              <th style="padding:7px 6px;">U.No</th>
              <th style="padding:7px 6px;">UDISE</th>
              <th style="padding:7px 6px;text-align:left;">பள்ளி / ஒன்றியம் / அமைவிடம்</th>
              <th style="padding:7px 6px;text-align:right;">கட்டிடம் (A)<br>Sq.Ft</th>
              <th style="padding:7px 6px;text-align:right;">கழிப்பறை (B)<br>Sq.Ft</th>
              <th style="padding:7px 6px;text-align:right;">மொத்தம் (A+B)<br>Sq.Ft</th>
              <th style="padding:7px 6px;text-align:right;">திறந்தவெளி<br>Sq.Ft</th>
              <th style="padding:7px 6px;">Girls</th>
              <th style="padding:7px 6px;">Boys</th>
              <th style="padding:7px 6px;">CWSN<br>B/G</th>
              <th style="padding:7px 6px;">Common</th>
              <th style="padding:7px 6px;">மொத்தம்</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>`;

    if (st) {
      st.textContent = isDraftMode
        ? `✅ ${keys.length} பள்ளிகள் பொருந்தின! கீழே உள்ள 'சேமி & D1 ஒத்திசை' பொத்தானை கிளிக் செய்யவும்.`
        : `☁️ மொத்தம் ${keys.length} பள்ளிகளின் உள்கட்டமைப்பு வசதிகள் D1-இல் சேமிக்கப்பட்டுள்ளன.`;
    }
  };

  window.handleAdminSchoolFacFileV1142 = async function(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const st = document.getElementById("admSchoolFacStatusMsgV1142");
    const saveBtn = document.getElementById("admSchoolFacSaveBtnV1142");
    if (st) st.textContent = "⏳ Excel கோப்பு படிக்கப்படுகிறது...";
    if (saveBtn) saveBtn.disabled = true;

    try {
      if (typeof XLSX === "undefined") throw new Error("XLSX நூலகம் ஏற்றப்படவில்லை. பக்கத்தை Refresh செய்யவும்.");
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const sheetNames = wb.SheetNames || [];

      const msList = getMasterSchoolsF42();
      const byUdise = {};
      const byUNo = {};
      msList.forEach(s => {
        const ud = normUdiseF42(s.udiseNo || s.udise);
        const un = normUNoF42(s.uNo);
        if (ud) byUdise[ud] = s;
        if (un) byUNo[un] = s;
      });

      const stateSheetName = sheetNames.find(n => n.trim().toLowerCase() === "state data");
      const f1SheetName = sheetNames.find(n => n.trim().toLowerCase() === "f1_school");

      const mergedByUNo = {};
      const unmatchedMap = {};

      function ingestRows(rows, sourcePriority) {
        rows.forEach(row => {
          const s = (row.udise && byUdise[row.udise]) || (row.uNo && byUNo[row.uNo]) || null;
          if (!s) {
            const key = row.udise || row.uNo;
            if (key && !unmatchedMap[key]) unmatchedMap[key] = { udise: row.udise || row.uNo, schoolName: row.schoolName || "-" };
            return;
          }
          const u = normUNoF42(s.uNo);
          const cur = mergedByUNo[u] || {
            uNo: u,
            udise: normUdiseF42(s.udiseNo || s.udise),
            schoolName: s.nameTa || s.nameEn || s.name || row.schoolName || "",
            block: s.block || row.block || "",
            locationType: "",
            schoolGenderType: "",
            builtUpExclToiletSqft: 0,
            toiletsAreaSqft: 0,
            totalBuiltUpSqft: 0,
            openAreaSqft: 0,
            girlsToilets: 0,
            boysToilets: 0,
            cwsnBoysToilets: 0,
            cwsnGirlsToilets: 0,
            commonToilets: 0,
            totalFunctionalToilets: 0,
            updatedAt: new Date().toISOString(),
            updatedBy: "ADMIN_EXCEL"
          };

          if (row.locationType && (!cur.locationType || sourcePriority === "primary")) cur.locationType = row.locationType;
          if (row.schoolGenderType && (!cur.schoolGenderType || sourcePriority === "primary")) cur.schoolGenderType = row.schoolGenderType;

          if (row.builtUpExclToiletSqft !== null && (sourcePriority === "primary" || cur.builtUpExclToiletSqft === 0)) cur.builtUpExclToiletSqft = row.builtUpExclToiletSqft;
          if (row.toiletsAreaSqft !== null && (sourcePriority === "primary" || cur.toiletsAreaSqft === 0)) cur.toiletsAreaSqft = row.toiletsAreaSqft;
          if (row.totalBuiltUpSqft !== null && (sourcePriority === "primary" || cur.totalBuiltUpSqft === 0)) cur.totalBuiltUpSqft = row.totalBuiltUpSqft;
          if (row.openAreaSqft !== null && (sourcePriority === "primary" || cur.openAreaSqft === 0)) cur.openAreaSqft = row.openAreaSqft;

          if (row.girlsToilets !== null && (sourcePriority === "primary" || cur.girlsToilets === 0)) cur.girlsToilets = row.girlsToilets;
          if (row.boysToilets !== null && (sourcePriority === "primary" || cur.boysToilets === 0)) cur.boysToilets = row.boysToilets;
          if (row.cwsnBoysToilets !== null && (sourcePriority === "primary" || cur.cwsnBoysToilets === 0)) cur.cwsnBoysToilets = row.cwsnBoysToilets;
          if (row.cwsnGirlsToilets !== null && (sourcePriority === "primary" || cur.cwsnGirlsToilets === 0)) cur.cwsnGirlsToilets = row.cwsnGirlsToilets;
          if (row.commonToilets !== null && (row.commonToilets > 0 || cur.commonToilets === 0)) cur.commonToilets = row.commonToilets;
          if (row.totalFunctionalToilets !== null && (sourcePriority === "primary" || cur.totalFunctionalToilets === 0)) cur.totalFunctionalToilets = row.totalFunctionalToilets;

          mergedByUNo[u] = normalizeFacilityRecordF42(cur, s);
        });
      }

      if (stateSheetName || f1SheetName) {
        if (stateSheetName) ingestRows(parseSheetRowsF42(wb.Sheets[stateSheetName]), "primary");
        if (f1SheetName) ingestRows(parseSheetRowsF42(wb.Sheets[f1SheetName]), stateSheetName ? "secondary" : "primary");
      } else {
        for (let i = 0; i < sheetNames.length; i++) {
          const rows = parseSheetRowsF42(wb.Sheets[sheetNames[i]]);
          if (rows.length) {
            ingestRows(rows, "primary");
            break;
          }
        }
      }

      const matchedCount = Object.keys(mergedByUNo).length;
      if (!matchedCount) {
        throw new Error("பள்ளி UDISE / U.No மற்றும் உள்கட்டமைப்பு நெடுவரிசைகள் (Built-up Area / Toilets) கொண்ட தரவு எதுவும் கிடைக்கவில்லை.");
      }

      const existingMap = (window._ceosvgSchoolFacStoreV1142 && window._ceosvgSchoolFacStoreV1142.facilitiesMap) || {};
      const combinedMap = Object.assign({}, existingMap, mergedByUNo);

      window._ceosvgSchoolFacDraftV1142 = {
        updatedAt: new Date().toISOString(),
        fileName: file.name,
        totalMatched: Object.keys(combinedMap).length,
        newlyUploadedCount: matchedCount,
        unmatchedList: Object.values(unmatchedMap),
        facilitiesMap: combinedMap
      };

      window.renderAdminSchoolFacTableV1142(true);
      if (saveBtn) saveBtn.disabled = false;
    } catch (err) {
      const box = document.getElementById("admSchoolFacPreviewBoxV1142");
      if (box) box.innerHTML = `<div style="background:#fef2f2;border:1px solid #fca5a5;color:#991b1b;padding:12px;border-radius:8px;font-weight:800;">⚠️ பிழை: ${escF42(err.message || err)}</div>`;
      if (st) st.textContent = "❌ Excel கோப்பைப் படிப்பதில் பிழை";
    }
  };

  window.saveAdminSchoolFacilitiesToD1V1142 = async function() {
    const draft = window._ceosvgSchoolFacDraftV1142;
    if (!draft || !draft.facilitiesMap) return;
    const btn = document.getElementById("admSchoolFacSaveBtnV1142");
    const st = document.getElementById("admSchoolFacStatusMsgV1142");
    if (btn) btn.disabled = true;
    if (st) st.textContent = "☁️ Cloudflare D1-இல் சேமிக்கப்படுகிறது...";

    const payload = {
      updatedAt: new Date().toISOString(),
      fileName: draft.fileName || "",
      totalMatched: Object.keys(draft.facilitiesMap).length,
      facilitiesMap: draft.facilitiesMap
    };

    window._ceosvgSchoolFacStoreV1142 = payload;
    applyFacilitiesMapToExtraStoreF42(payload.facilitiesMap);
    try { localStorage.setItem(FAC_LOCAL_KEY, JSON.stringify(payload)); } catch (e) {}

    let ok = false;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(FAC_CLOUD_PATH), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        ok = Boolean(r && r.ok);
      }
    } catch (e) {}

    window._ceosvgSchoolFacDraftV1142 = null;
    window.renderAdminSchoolFacTableV1142(false);
    if (typeof window.renderSchoolExistingFacilitiesV1142 === "function") {
      window.renderSchoolExistingFacilitiesV1142();
    }
    if (st) {
      st.textContent = ok
        ? `✅ ${payload.totalMatched} பள்ளிகளின் வசதிகள் Cloudflare D1-இல் வெற்றிகரமாகச் சேமிக்கப்பட்டது!`
        : `⚠️ ${payload.totalMatched} பள்ளிகள் உலாவியில் சேமிக்கப்பட்டன (D1 இணைப்பைச் சரிபார்க்கவும்)`;
    }
    if (typeof showToast === "function") {
      showToast(`✅ ${payload.totalMatched} பள்ளிகளின் உள்கட்டமைப்பு வசதிகள் சேமிக்கப்பட்டு 2.சுயவிவரம் & தேவைகள் பகுதியில் இணைக்கப்பட்டது!`, "#0f766e");
    }
  };

  window.exportAdminSchoolFacCsvV1142 = function() {
    const src = window._ceosvgSchoolFacDraftV1142 || window._ceosvgSchoolFacStoreV1142;
    const facMap = (src && src.facilitiesMap) || {};
    const keys = Object.keys(facMap).sort((a, b) => Number(a) - Number(b));
    if (!keys.length) {
      if (typeof showToast === "function") showToast("⚠️ பதிவிறக்க தரவு இல்லை.", "#dc2626");
      return;
    }
    const headers = [
      "U.No", "UDISE", "School Name", "Block", "Location Type", "Gender Type",
      "Built-up Area Excl Toilet (Sq.Ft)", "Toilets Area (Sq.Ft)", "Total Built-up Area A+B (Sq.Ft)",
      "Total Open Area (Sq.Ft)", "Girls Toilets", "Boys Toilets", "CWSN Boys Toilets",
      "CWSN Girls Toilets", "Common Toilets", "Total Functional Toilets", "Updated At"
    ];
    const lines = [headers.join(",")];
    keys.forEach(u => {
      const r = facMap[u];
      const vals = [
        r.uNo, r.udise, r.schoolName, r.block, r.locationType, r.schoolGenderType,
        r.builtUpExclToiletSqft, r.toiletsAreaSqft, r.totalBuiltUpSqft,
        r.openAreaSqft, r.girlsToilets, r.boysToilets, r.cwsnBoysToilets,
        r.cwsnGirlsToilets, r.commonToilets, r.totalFunctionalToilets, r.updatedAt
      ].map(v => '"' + String(v == null ? "" : v).replace(/"/g, '""') + '"');
      lines.push(vals.join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `SIVAGANGAI_School_Infrastructure_Facilities_${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
  };

  window.printAdminSchoolFacReportV1142 = function() {
    const src = window._ceosvgSchoolFacDraftV1142 || window._ceosvgSchoolFacStoreV1142;
    const facMap = (src && src.facilitiesMap) || {};
    const keys = Object.keys(facMap).sort((a, b) => Number(a) - Number(b));
    if (!keys.length) return;
    const rows = keys.map((u, i) => {
      const r = facMap[u];
      return `<tr>
        <td>${i + 1}</td><td>U${escF42(r.uNo)}</td><td>${escF42(r.udise)}</td>
        <td style="text-align:left;">${escF42(r.schoolName)}</td><td>${escF42(r.block)}</td>
        <td>${fmtNumF42(r.builtUpExclToiletSqft)}</td><td>${fmtNumF42(r.toiletsAreaSqft)}</td>
        <td><strong>${fmtNumF42(r.totalBuiltUpSqft)}</strong></td><td>${fmtNumF42(r.openAreaSqft)}</td>
        <td>${r.girlsToilets}</td><td>${r.boysToilets}</td><td>${r.cwsnBoysToilets}/${r.cwsnGirlsToilets}</td>
        <td>${r.commonToilets}</td><td><strong>${r.totalFunctionalToilets}</strong></td>
      </tr>`;
    }).join("");
    const w = window.open("", "_blank");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>School Infrastructure Facilities — CEO Sivagangai</title>
      <style>body{font-family:Arial,sans-serif;font-size:11px;margin:14px;}h2{text-align:center;margin:0 0 8px;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #334155;padding:4px;text-align:center;}th{background:#1e293b;color:#fff;}@media print{@page{size:A4 landscape;margin:8mm;}}</style>
      </head><body>
      <h2>CHIEF EDUCATIONAL OFFICE, SIVAGANGAI — பள்ளிகளின் உள்கட்டமைப்பு வசதிகள் அறிக்கை (${keys.length} பள்ளிகள்)</h2>
      <table><thead><tr><th>வ.எண்</th><th>U.No</th><th>UDISE</th><th>பள்ளியின் பெயர்</th><th>ஒன்றியம்</th><th>கட்டிடம் (A)</th><th>கழிப்பறை (B)</th><th>மொத்தம் (A+B)</th><th>திறந்தவெளி</th><th>Girls</th><th>Boys</th><th>CWSN B/G</th><th>Common</th><th>மொத்த கழிப்பறை</th></tr></thead><tbody>${rows}</tbody></table>
      <script>window.onload=function(){window.print();};</script></body></html>`);
    w.document.close();
  };

  // ---- SCHOOL PORTAL RENDERER: 2. சுயவிவரம் + தேவைகள் ----
  window.recalcSchoolFacTotalsV1142 = function() {
    const a = numF42(document.getElementById("schFacBuiltExclV1142") && document.getElementById("schFacBuiltExclV1142").value);
    const b = numF42(document.getElementById("schFacToiletAreaV1142") && document.getElementById("schFacToiletAreaV1142").value);
    const totBuiltEl = document.getElementById("schFacTotalBuiltV1142");
    if (totBuiltEl) totBuiltEl.value = Math.round((a + b) * 100) / 100;

    const g = intF42(document.getElementById("schFacGirlsTV1142") && document.getElementById("schFacGirlsTV1142").value);
    const bo = intF42(document.getElementById("schFacBoysTV1142") && document.getElementById("schFacBoysTV1142").value);
    const cb = intF42(document.getElementById("schFacCwsnBoysTV1142") && document.getElementById("schFacCwsnBoysTV1142").value);
    const cg = intF42(document.getElementById("schFacCwsnGirlsTV1142") && document.getElementById("schFacCwsnGirlsTV1142").value);
    const cm = intF42(document.getElementById("schFacCommonTV1142") && document.getElementById("schFacCommonTV1142").value);
    const totTEl = document.getElementById("schFacTotalFuncTV1142");
    if (totTEl) totTEl.value = g + bo + cb + cg + cm;
  };

  window.renderSchoolExistingFacilitiesV1142 = function(schObj) {
    const s = schObj || (typeof activeSchoolSession !== "undefined" ? activeSchoolSession : null);
    const cardHost = document.getElementById("schExistingFacilitiesCardV1142");
    const stripHost = document.getElementById("schNeedsExistingFacilitiesStripV1142");
    if (!s || !s.uNo) {
      if (cardHost) cardHost.innerHTML = "";
      if (stripHost) stripHost.innerHTML = "";
      return;
    }

    const uNo = normUNoF42(s.uNo);
    const existing = getFacilityForSchoolF42(uNo);
    const r = existing || normalizeFacilityRecordF42({}, s);
    const hasData = Boolean(existing && (r.totalBuiltUpSqft > 0 || r.openAreaSqft > 0 || r.totalFunctionalToilets > 0 || r.locationType));

    const sourceBadge = hasData
      ? (r.updatedBy === "SCHOOL_PORTAL"
          ? `<span style="font-size:0.73rem;background:#dcfce7;color:#166534;border:1px solid #86efac;padding:2px 9px;border-radius:999px;font-weight:800;">✅ பள்ளி புதுப்பிப்பு • Cloudflare D1 Sync</span>`
          : `<span style="font-size:0.73rem;background:#e0e7ff;color:#3730a3;border:1px solid #a5b4fc;padding:2px 9px;border-radius:999px;font-weight:800;">☁️ School Master-இல் இருந்து இணைக்கப்பட்டது</span>`)
      : `<span style="font-size:0.73rem;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:2px 9px;border-radius:999px;font-weight:800;">📝 தரவு பதிவேற்றப்படவில்லை — இங்கே பதிவு செய்யலாம்</span>`;

    if (cardHost) {
      const locOpts = ["", "Village Panchayat", "Town Panchayat", "Municipality", "Corporation"];
      const genOpts = ["", "Co-Ed", "All Girls", "All Boys"];
      cardHost.innerHTML = `
        <div class="panel-title" style="background:linear-gradient(90deg,#eef2ff 0%,#f0fdfa 100%);border-left:5px solid #4f46e5;padding:10px 14px;border-radius:8px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span style="color:#312e81;font-weight:900;">🏢 பள்ளியின் தற்போதைய உள்கட்டமைப்பு வசதிகள் (Existing School Infrastructure Facilities)</span>
          ${sourceBadge}
        </div>
        <div style="background:#f8fafc;border:1px solid #c7d2fe;border-radius:10px;padding:14px;">
          <div class="grid-4" style="gap:10px;">
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacLocTypeV1142" class="form-label" style="font-weight:800;color:#334155;">அமைவிடம் (Location Type)</label>
              <select id="schFacLocTypeV1142" class="form-control">
                ${locOpts.map(o => `<option value="${escF42(o)}" ${r.locationType === o ? "selected" : ""}>${o || "-- தேர்ந்தெடு --"}</option>`).join("")}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacGenderTypeV1142" class="form-label" style="font-weight:800;color:#334155;">பள்ளி வகை (Co-Ed / Boys / Girls)</label>
              <select id="schFacGenderTypeV1142" class="form-control">
                ${genOpts.map(o => `<option value="${escF42(o)}" ${r.schoolGenderType === o ? "selected" : ""}>${o || "-- தேர்ந்தெடு --"}</option>`).join("")}
              </select>
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacBuiltExclV1142" class="form-label" style="font-weight:800;color:#0f766e;">கட்டிடப் பரப்பு (A) — கழிப்பறை தவிர (Sq.Ft)</label>
              <input type="number" id="schFacBuiltExclV1142" class="form-control" min="0" step="any" value="${r.builtUpExclToiletSqft}" oninput="window.recalcSchoolFacTotalsV1142()">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacToiletAreaV1142" class="form-label" style="font-weight:800;color:#0f766e;">கழிப்பறைப் பரப்பு (B) (Sq.Ft)</label>
              <input type="number" id="schFacToiletAreaV1142" class="form-control" min="0" step="any" value="${r.toiletsAreaSqft}" oninput="window.recalcSchoolFacTotalsV1142()">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacTotalBuiltV1142" class="form-label" style="font-weight:900;color:#1e3a8a;">மொத்த கட்டிடப் பரப்பு (A+B) (Sq.Ft)</label>
              <input type="number" id="schFacTotalBuiltV1142" class="form-control" min="0" step="any" value="${r.totalBuiltUpSqft}" style="background:#eff6ff;font-weight:800;">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacOpenAreaV1142" class="form-label" style="font-weight:900;color:#4f46e5;">திறந்தவெளி / மைதானப் பரப்பு (Sq.Ft)</label>
              <input type="number" id="schFacOpenAreaV1142" class="form-control" min="0" step="any" value="${r.openAreaSqft}" style="background:#eef2ff;font-weight:800;">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacGirlsTV1142" class="form-label" style="font-weight:800;color:#be185d;">மாணவியர் கழிப்பறைகள் (Girls)</label>
              <input type="number" id="schFacGirlsTV1142" class="form-control" min="0" value="${r.girlsToilets}" oninput="window.recalcSchoolFacTotalsV1142()">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacBoysTV1142" class="form-label" style="font-weight:800;color:#1d4ed8;">மாணவர் கழிப்பறைகள் (Boys)</label>
              <input type="number" id="schFacBoysTV1142" class="form-control" min="0" value="${r.boysToilets}" oninput="window.recalcSchoolFacTotalsV1142()">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacCwsnBoysTV1142" class="form-label" style="font-weight:800;color:#0369a1;">CWSN மாணவர் கழிப்பறைகள்</label>
              <input type="number" id="schFacCwsnBoysTV1142" class="form-control" min="0" value="${r.cwsnBoysToilets}" oninput="window.recalcSchoolFacTotalsV1142()">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacCwsnGirlsTV1142" class="form-label" style="font-weight:800;color:#9d174d;">CWSN மாணவியர் கழிப்பறைகள்</label>
              <input type="number" id="schFacCwsnGirlsTV1142" class="form-control" min="0" value="${r.cwsnGirlsToilets}" oninput="window.recalcSchoolFacTotalsV1142()">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacCommonTV1142" class="form-label" style="font-weight:800;color:#475569;">பொதுக் கழிப்பறைகள் (Common)</label>
              <input type="number" id="schFacCommonTV1142" class="form-control" min="0" value="${r.commonToilets}" oninput="window.recalcSchoolFacTotalsV1142()">
            </div>
            <div class="form-group" style="margin-bottom:6px;">
              <label for="schFacTotalFuncTV1142" class="form-label" style="font-weight:900;color:#065f46;">மொத்த பயன்பாட்டு கழிப்பறைகள்</label>
              <input type="number" id="schFacTotalFuncTV1142" class="form-control" min="0" value="${r.totalFunctionalToilets}" style="background:#ecfdf5;font-weight:900;color:#065f46;">
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;">
            <span id="schFacSaveStatusV1142" style="font-size:0.75rem;color:#475569;font-weight:700;">
              ${hasData ? `கடைசிப் புதுப்பிப்பு: ${escF42(String(r.updatedAt || "").slice(0, 10))}` : "தரவுகளைப் பூர்த்தி செய்து சேமிக்கவும்."}
            </span>
            <button type="button" id="schFacSaveBtnV1142" onclick="window.saveSchoolExistingFacilitiesV1142()" class="btn btn-success btn-sm" style="background:linear-gradient(135deg,#4f46e5,#0d9488);border:none;font-weight:900;">
              💾 பள்ளி வசதிகளைச் சேமி &amp; ஒத்திசை (Save Facilities)
            </button>
          </div>
        </div>`;
    }

    if (stripHost) {
      if (!hasData) {
        stripHost.innerHTML = `
          <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px 12px;font-size:0.77rem;color:#475569;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">
            <span>🏢 <strong>தற்போதைய பள்ளி வசதிகள்:</strong> இன்னும் பதிவு செய்யப்படவில்லை.</span>
            <a href="#schExistingFacilitiesCardV1142" style="color:#4f46e5;font-weight:800;text-decoration:none;">⬆️ மேலே பதிவு செய்க</a>
          </div>`;
      } else {
        stripHost.innerHTML = `
          <div style="background:linear-gradient(90deg,#f0fdfa 0%,#eef2ff 100%);border:1.5px solid #99f6e4;border-radius:10px;padding:10px 12px;">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
              <span style="font-size:0.8rem;font-weight:900;color:#0f766e;">🏢 பள்ளியின் தற்போதைய வசதிகள் சுருக்கம் (School Master Registered Facilities — தேவைகளுடன் ஒப்பிட)</span>
              <a href="#schExistingFacilitiesCardV1142" style="font-size:0.74rem;color:#4f46e5;font-weight:800;text-decoration:none;background:#fff;border:1px solid #c7d2fe;padding:2px 8px;border-radius:999px;">✏️ விவரம் திருத்து</a>
            </div>
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:6px;font-size:0.74rem;">
              <div style="background:#fff;border:1px solid #e2e8f0;border-radius:7px;padding:6px 8px;">
                <div style="color:#64748b;font-weight:700;">கட்டிடப் பரப்பு (A+B)</div>
                <div style="font-size:0.9rem;font-weight:900;color:#0f766e;">${fmtNumF42(r.totalBuiltUpSqft)} Sq.Ft</div>
              </div>
              <div style="background:#fff;border:1px solid #e2e8f0;border-radius:7px;padding:6px 8px;">
                <div style="color:#64748b;font-weight:700;">திறந்தவெளி / மைதானம்</div>
                <div style="font-size:0.9rem;font-weight:900;color:#4f46e5;">${fmtNumF42(r.openAreaSqft)} Sq.Ft</div>
              </div>
              <div style="background:#fff;border:1px solid #e2e8f0;border-radius:7px;padding:6px 8px;">
                <div style="color:#64748b;font-weight:700;">மாணவியர் கழிப்பறை</div>
                <div style="font-size:0.9rem;font-weight:900;color:#be185d;">${r.girlsToilets}</div>
              </div>
              <div style="background:#fff;border:1px solid #e2e8f0;border-radius:7px;padding:6px 8px;">
                <div style="color:#64748b;font-weight:700;">மாணவர் கழிப்பறை</div>
                <div style="font-size:0.9rem;font-weight:900;color:#1d4ed8;">${r.boysToilets}</div>
              </div>
              <div style="background:#fff;border:1px solid #e2e8f0;border-radius:7px;padding:6px 8px;">
                <div style="color:#64748b;font-weight:700;">CWSN (B / G)</div>
                <div style="font-size:0.9rem;font-weight:900;color:#0369a1;">${r.cwsnBoysToilets} / ${r.cwsnGirlsToilets}</div>
              </div>
              <div style="background:#fff;border:1px solid #e2e8f0;border-radius:7px;padding:6px 8px;">
                <div style="color:#64748b;font-weight:700;">பொது / மொத்த கழிப்பறை</div>
                <div style="font-size:0.9rem;font-weight:900;color:#065f46;">${r.commonToilets} / ${r.totalFunctionalToilets}</div>
              </div>
            </div>
          </div>`;
      }
    }
  };

  window.saveSchoolExistingFacilitiesV1142 = async function() {
    const s = (typeof activeSchoolSession !== "undefined") ? activeSchoolSession : null;
    if (!s || !s.uNo) return;
    const uNo = normUNoF42(s.uNo);
    const btn = document.getElementById("schFacSaveBtnV1142");
    const st = document.getElementById("schFacSaveStatusV1142");
    if (btn) btn.disabled = true;
    if (st) st.textContent = "☁️ Cloudflare D1-இல் சேமிக்கப்படுகிறது...";

    const rec = normalizeFacilityRecordF42({
      uNo,
      udise: normUdiseF42(s.udiseNo || s.udise),
      schoolName: s.nameTa || s.nameEn || s.name || "",
      block: s.block || "",
      locationType: (document.getElementById("schFacLocTypeV1142") || {}).value || "",
      schoolGenderType: (document.getElementById("schFacGenderTypeV1142") || {}).value || "",
      builtUpExclToiletSqft: (document.getElementById("schFacBuiltExclV1142") || {}).value,
      toiletsAreaSqft: (document.getElementById("schFacToiletAreaV1142") || {}).value,
      totalBuiltUpSqft: (document.getElementById("schFacTotalBuiltV1142") || {}).value,
      openAreaSqft: (document.getElementById("schFacOpenAreaV1142") || {}).value,
      girlsToilets: (document.getElementById("schFacGirlsTV1142") || {}).value,
      boysToilets: (document.getElementById("schFacBoysTV1142") || {}).value,
      cwsnBoysToilets: (document.getElementById("schFacCwsnBoysTV1142") || {}).value,
      cwsnGirlsToilets: (document.getElementById("schFacCwsnGirlsTV1142") || {}).value,
      commonToilets: (document.getElementById("schFacCommonTV1142") || {}).value,
      totalFunctionalToilets: (document.getElementById("schFacTotalFuncTV1142") || {}).value,
      updatedAt: new Date().toISOString(),
      updatedBy: "SCHOOL_PORTAL"
    }, s);

    if (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore) {
      if (!schoolExtraDataStore[uNo]) schoolExtraDataStore[uNo] = {};
      schoolExtraDataStore[uNo].schoolFacilities = rec;
    }
    if (!window._ceosvgSchoolFacStoreV1142.facilitiesMap) window._ceosvgSchoolFacStoreV1142.facilitiesMap = {};
    window._ceosvgSchoolFacStoreV1142.facilitiesMap[uNo] = rec;
    window._ceosvgSchoolFacStoreV1142.totalMatched = Object.keys(window._ceosvgSchoolFacStoreV1142.facilitiesMap).length;
    window._ceosvgSchoolFacStoreV1142.updatedAt = rec.updatedAt;
    try { localStorage.setItem(FAC_LOCAL_KEY, JSON.stringify(window._ceosvgSchoolFacStoreV1142)); } catch (e) {}

    let ok = false;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r1 = await fetch(buildFirebaseEndpoint(`ceosvg_live/school_extra/${uNo}/schoolFacilities`), {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rec)
        });
        const r2 = await fetch(buildFirebaseEndpoint(`${FAC_CLOUD_PATH}/facilitiesMap/${uNo}`), {
          method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(rec)
        });
        ok = Boolean((r1 && r1.ok) || (r2 && r2.ok));
      }
    } catch (e) {}

    window.renderSchoolExistingFacilitiesV1142(s);
    if (typeof showToast === "function") {
      showToast(ok ? "✅ பள்ளியின் உள்கட்டமைப்பு வசதிகள் Cloudflare D1-இல் சேமிக்கப்பட்டது!" : "⚠️ உலாவியில் சேமிக்கப்பட்டது (D1 இணைப்பைச் சரிபார்க்கவும்)", ok ? "#059669" : "#d97706");
    }
  };

  // ---- D1 HYDRATION ----
  window.loadAdminSchoolFacilitiesFromD1V1142 = async function() {
    let loaded = null;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const r = await fetch(buildFirebaseEndpoint(FAC_CLOUD_PATH));
        if (r && r.ok) {
          const j = await r.json();
          if (j && j.facilitiesMap && Object.keys(j.facilitiesMap).length) loaded = j;
        }
      }
    } catch (e) {}
    if (!loaded) {
      try {
        const raw = localStorage.getItem(FAC_LOCAL_KEY);
        if (raw) {
          const j = JSON.parse(raw);
          if (j && j.facilitiesMap && Object.keys(j.facilitiesMap).length) loaded = j;
        }
      } catch (e) {}
    }
    if (loaded && loaded.facilitiesMap) {
      window._ceosvgSchoolFacStoreV1142 = loaded;
      applyFacilitiesMapToExtraStoreF42(loaded.facilitiesMap);
      if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) {
        window.renderSchoolExistingFacilitiesV1142(activeSchoolSession);
      }
    }
  };

  // ---- NON-DESTRUCTIVE HOOKS FOR SCHOOL PORTAL ----
  function hookSchoolPortalForFacilitiesV1142() {
    ["openSchoolPortal", "switchSchoolTab", "renderSchoolProfile", "loadSchoolProfile"].forEach(fnName => {
      if (typeof window[fnName] === "function" && !window[fnName]._facHookedV1142) {
        const orig = window[fnName];
        window[fnName] = function() {
          const res = orig.apply(this, arguments);
          setTimeout(() => {
            if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) {
              window.renderSchoolExistingFacilitiesV1142(activeSchoolSession);
            }
          }, 120);
          return res;
        };
        window[fnName]._facHookedV1142 = true;
      }
    });
  }

  hookSchoolPortalForFacilitiesV1142();
  // [v11.47] D1 facilities load managed by event-driven initCeosvgD1HydrationCoordinatorV1147
})();


/* ============================================================================
 * CEOSVG v11.30: INTEGRATED SCHOOL PORTAL EXAM CENTRE CARDS INSIDE HM PANEL
 * Renders 10th Public, 10th Practical, 12th Public & 12th Practical centre
 * details (Host / Attached) in a compact dark-glassmorphic grid inside
 * #schoolDashboardIdentityPanel right beside Headmaster Name & Contact info.
 * ============================================================================ */
(function () {
  if (window.__CEOSVG_HM_EXAM_CENTRES_V1130__) return;
  window.__CEOSVG_HM_EXAM_CENTRES_V1130__ = true;

  function esc30(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function buildDarkCentreCardV1130(opts) {
    const borderCol = opts.borderCol || "#38bdf8";
    const badgeBg = opts.badgeBg || "#0284c7";
    const subHtml = opts.subHtml ? `<div style="margin-top:3px;font-size:0.71rem;color:#cbd5e1;line-height:1.3;">${opts.subHtml}</div>` : "";
    const chipsHtml = opts.chipsHtml ? `<div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:3px;">${opts.chipsHtml}</div>` : "";
    return `
      <div style="background:rgba(0,0,0,0.28);border:1px solid rgba(255,255,255,0.16);border-left:4px solid ${borderCol};border-radius:9px;padding:7px 10px;display:flex;flex-direction:column;justify-content:center;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">
          <span style="background:${badgeBg};color:#fff;font-size:0.66rem;font-weight:900;padding:1.5px 7px;border-radius:999px;letter-spacing:0.2px;">${opts.badgeText}</span>
          <span style="background:#fef08a;color:#0f294a;font-size:0.74rem;font-weight:900;padding:1px 7px;border-radius:5px;white-space:nowrap;">${opts.codeLabel}: ${esc30(opts.centreCode)}</span>
        </div>
        <div style="font-size:0.81rem;font-weight:800;color:#ffffff;margin-top:4px;line-height:1.3;">${opts.mainLine}</div>
        ${subHtml}
        ${chipsHtml}
      </div>`;
  }

  window.renderSchool10thExamCentreBannerV1121 = function () {
    const box = document.getElementById("sch10thExamCentreBannerV1121");
    if (!box) return;
    const s = (typeof activeSchoolSession !== "undefined" && activeSchoolSession) ? activeSchoolSession : null;
    if (!s || !s.uNo) { box.style.display = "none"; box.innerHTML = ""; return; }

    // v12.09: Self-healing D1 trigger if any of the 4 live Exam Centre stores hasn't loaded yet
    const _anyLiveStoreMissing = !(window._ceosvgDcs10LiveDataV1119 && Array.isArray(window._ceosvgDcs10LiveDataV1119.centres) && window._ceosvgDcs10LiveDataV1119.centres.length > 0)
      || !(window._ceosvgDcs12LiveDataV1122 && Array.isArray(window._ceosvgDcs12LiveDataV1122.centres) && window._ceosvgDcs12LiveDataV1122.centres.length > 0);
    if (_anyLiveStoreMissing && typeof window.hydrateAllInfraD1StoresV1147 === "function") {
      const nowTs = Date.now();
      if (!window._lastExamCentreAutoHydrateTsV1209 || (nowTs - window._lastExamCentreAutoHydrateTsV1209) > 3500) {
        window._lastExamCentreAutoHydrateTsV1209 = nowTs;
        window.hydrateAllInfraD1StoresV1147(true).catch(() => {});
      }
    }

    // v12.09: Normalized multi-key matcher (uNo + DGE Code + UDISE Code + masterSchools lookup)
    const normU = (v) => String(v == null ? "" : v).trim().replace(/^0+(?=\d)/, "");
    const normDge = (v) => String(v == null ? "" : v).toUpperCase().replace(/[^A-Z0-9]/g, "");
    const normUdise = (v) => String(v == null ? "" : v).replace(/\D/g, "");

    const uNo = String(s.uNo).trim();
    const uNoNorm = normU(uNo);
    const msRec = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools))
      ? masterSchools.find(m => m && normU(m.uNo) === uNoNorm)
      : null;

    const dgeSet = new Set(
      [s.dgeNo, s.dgeCode, s.dge10, s.dge12, msRec && msRec.dgeNo, msRec && msRec.dgeCode, msRec && msRec.dge10, msRec && msRec.dge12]
        .map(normDge).filter(Boolean)
    );
    const udiseSet = new Set(
      [s.udiseNo, s.udise, s.udiseCode, msRec && msRec.udiseNo, msRec && msRec.udise]
        .map(normUdise).filter(v => v.length >= 8)
    );
    const isSameUNo = (v) => {
      const nv = normU(v);
      return Boolean(nv && nv === uNoNorm);
    };
    const isHostCentreMatch = (c) => {
      if (!c) return false;
      if (isSameUNo(c.hostUNo)) return true;
      const hd = normDge(c.hostDgeCode || c.dgeCode || "");
      if (hd && dgeSet.has(hd)) return true;
      const hu = normUdise(c.hostUdiseCode || c.udiseCode || "");
      if (hu && udiseSet.has(hu)) return true;
      return false;
    };
    const isAttachedSchoolMatch = (x) => {
      if (!x) return false;
      if (isSameUNo(x.uNo)) return true;
      const xd = normDge(x.dgeCode || x.dgeNo || "");
      if (xd && dgeSet.has(xd)) return true;
      const xu = normUdise(x.udiseCode || x.udiseNo || x.udise || "");
      if (xu && udiseSet.has(xu)) return true;
      return false;
    };

    const ext = typeof getSchoolExtra === "function" ? getSchoolExtra(uNo) : ((typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[uNo]) || {});
    const cards = [];

    // 1. 10th PUBLIC EXAM CENTRE (DCS)
    let c10 = null, isHost10 = false;
    const d10 = window._ceosvgDcs10LiveDataV1119;
    if (d10 && Array.isArray(d10.centres)) {
      c10 = d10.centres.find(isHostCentreMatch);
      if (c10) isHost10 = true;
      else c10 = d10.centres.find(c => (c.schools || []).some(isAttachedSchoolMatch));
    }
    if (!c10 && typeof getEffectiveExamCentres10List === "function") {
      const eff10 = getEffectiveExamCentres10List();
      const h10 = Array.isArray(eff10) ? eff10.find(x => isSameUNo(x.uNo) || (x.udiseNo && udiseSet.has(normUdise(x.udiseNo)))) : null;
      if (h10 && h10.centreCode) {
        isHost10 = true;
        c10 = { centreCode: h10.centreCode, hostNameTa: h10.nameTa || h10.centreName || s.nameTa, totalCandidates: h10.totalCandidates || 0, schools: [] };
      }
    }
    if (!c10 && ext && ext.dcs10Link && ext.dcs10Link.attachedCentre10Code) {
      isHost10 = Boolean(ext.dcs10Link.is10thCentreHost);
      c10 = { centreCode: ext.dcs10Link.attachedCentre10Code, hostNameTa: ext.dcs10Link.attachedCentre10Name, totalCandidates: ext.dcs10Link.dcs10Count || 0, schools: [] };
    }
    if (c10) {
      const schList = c10.schools || [];
      const chips = isHost10 && schList.length > 1
        ? schList.filter(x => !isAttachedSchoolMatch(x)).map(x => `<span style="background:rgba(255,255,255,0.12);border:1px solid rgba(134,239,172,0.4);color:#dcfce7;font-size:0.66rem;font-weight:700;padding:1px 6px;border-radius:5px;">${esc30(x.nameTa || x.schoolName)}</span>`).join("")
        : "";
      cards.push(buildDarkCentreCardV1130({
        borderCol: isHost10 ? "#22c55e" : "#38bdf8",
        badgeBg: isHost10 ? "#15803d" : "#1d4ed8",
        badgeText: isHost10 ? "🏛️ 10th பொதுத்தேர்வு மையம் (Host)" : "📍 10th பொதுத்தேர்வு (இணைப்பு)",
        codeLabel: "மையம்",
        centreCode: c10.centreCode,
        mainLine: isHost10
          ? `இணைப்புப் பள்ளிகள்: <strong style="color:#86efac;">${schList.length || 1}</strong> &nbsp;•&nbsp; மொத்த 10th: <strong style="color:#fef08a;">${c10.totalCandidates || 0}</strong>`
          : esc30(c10.hostNameTa || c10.centreName || "-"),
        chipsHtml: chips
      }));
    }

    // 2. 10th SCIENCE PRACTICAL CENTRE
    let p10 = null, isHostP10 = false;
    const dp10 = window._ceosvgPrac10LiveDataV1125;
    if (dp10 && Array.isArray(dp10.centres)) {
      p10 = dp10.centres.find(isHostCentreMatch);
      if (p10) isHostP10 = true;
      else p10 = dp10.centres.find(c => (c.schools || []).some(isAttachedSchoolMatch));
    }
    if (!p10 && ext && ext.prac10Link && ext.prac10Link.centreNo) {
      isHostP10 = Boolean(ext.prac10Link.is10thPracHost);
      p10 = { centreCode: ext.prac10Link.centreNo, hostNameTa: ext.prac10Link.hostNameTa, schools: [] };
    }
    if (p10) {
      const att10 = (p10.schools || []).slice(1);
      const chips = isHostP10 && att10.length
        ? att10.map(a => `<span style="background:rgba(255,255,255,0.12);border:1px solid rgba(125,211,252,0.4);color:#e0f2fe;font-size:0.66rem;font-weight:700;padding:1px 6px;border-radius:5px;">U.${esc30(a.uNo || "-")} ${esc30(a.nameTa || a.schoolName)}</span>`).join("")
        : "";
      cards.push(buildDarkCentreCardV1130({
        borderCol: isHostP10 ? "#06b6d4" : "#60a5fa",
        badgeBg: isHostP10 ? "#0369a1" : "#2563eb",
        badgeText: isHostP10 ? "🧪 10th செய்முறை மையம் (Host)" : "🧪 10th செய்முறை (இணைப்பு)",
        codeLabel: "மையம்",
        centreCode: p10.centreCode,
        mainLine: isHostP10
          ? `இணைப்புப் பள்ளிகள்: <strong style="color:#7dd3fc;">${att10.length}</strong>`
          : esc30(p10.hostNameTa || p10.centreName || "-"),
        chipsHtml: chips
      }));
    }

    // 3. 12th (+2) PUBLIC EXAM CENTRE (DCS)
    let c12 = null, isHost12 = false;
    const d12 = window._ceosvgDcs12LiveDataV1122;
    if (d12 && Array.isArray(d12.centres)) {
      c12 = d12.centres.find(isHostCentreMatch);
      if (c12) isHost12 = true;
      else c12 = d12.centres.find(c => (c.schools || []).some(isAttachedSchoolMatch));
    }
    if (!c12 && typeof getEffectiveExamCentres12List === "function") {
      const eff12 = getEffectiveExamCentres12List();
      const h12 = Array.isArray(eff12) ? eff12.find(x => isSameUNo(x.uNo) || (x.udiseNo && udiseSet.has(normUdise(x.udiseNo)))) : null;
      if (h12 && h12.centreCode) {
        isHost12 = true;
        c12 = { centreCode: h12.centreCode, hostNameTa: h12.nameTa || h12.centreName || s.nameTa, totalCandidates: h12.totalCandidates || 0, schools: [] };
      }
    }
    if (!c12 && ext && ext.dcs12Link && ext.dcs12Link.attachedCentre12Code) {
      isHost12 = Boolean(ext.dcs12Link.is12thCentreHost);
      c12 = { centreCode: ext.dcs12Link.attachedCentre12Code, hostNameTa: ext.dcs12Link.attachedCentre12Name, totalCandidates: ext.dcs12Link.dcs12Count || 0, schools: [] };
    }
    if (c12) {
      const schList12 = c12.schools || [];
      const chips = isHost12 && schList12.length > 1
        ? schList12.filter(x => !isAttachedSchoolMatch(x)).map(x => `<span style="background:rgba(255,255,255,0.12);border:1px solid rgba(196,181,253,0.45);color:#ede9fe;font-size:0.66rem;font-weight:700;padding:1px 6px;border-radius:5px;">${esc30(x.nameTa || x.schoolName)}</span>`).join("")
        : "";
      cards.push(buildDarkCentreCardV1130({
        borderCol: isHost12 ? "#a78bfa" : "#c084fc",
        badgeBg: isHost12 ? "#6d28d9" : "#7e22ce",
        badgeText: isHost12 ? "🎓 12th பொதுத்தேர்வு மையம் (Host)" : "📍 12th பொதுத்தேர்வு (இணைப்பு)",
        codeLabel: "மையம்",
        centreCode: c12.centreCode,
        mainLine: isHost12
          ? `இணைப்புப் பள்ளிகள்: <strong style="color:#ddd6fe;">${schList12.length || 1}</strong> &nbsp;•&nbsp; மொத்த +2: <strong style="color:#fef08a;">${c12.totalCandidates || 0}</strong>`
          : esc30(c12.hostNameTa || c12.centreName || "-"),
        chipsHtml: chips
      }));
    }

    // 4. 12th (+2) PRACTICAL EXAM CENTRE
    let p12 = null, isHostP12 = false;
    const dp12 = window._ceosvgPrac12LiveDataV1124;
    if (dp12 && Array.isArray(dp12.centres)) {
      p12 = dp12.centres.find(isHostCentreMatch);
      if (p12) isHostP12 = true;
      else p12 = dp12.centres.find(c => (c.schools || []).some(isAttachedSchoolMatch));
    }
    if (!p12 && ext && ext.prac12Link && ext.prac12Link.centreNo) {
      isHostP12 = Boolean(ext.prac12Link.is12thPracHost);
      p12 = { centreCode: ext.prac12Link.centreNo, zone: ext.prac12Link.zone, hostNameTa: ext.prac12Link.hostNameTa, schools: [] };
    }
    if (p12) {
      const att12 = (p12.schools || []).slice(1);
      const chips = isHostP12 && att12.length
        ? att12.map(a => `<span style="background:rgba(255,255,255,0.12);border:1px solid rgba(94,234,212,0.45);color:#ccfbf1;font-size:0.66rem;font-weight:700;padding:1px 6px;border-radius:5px;">U.${esc30(a.uNo || "-")} ${esc30(a.nameTa || a.schoolName)}</span>`).join("")
        : "";
      const zTag = p12.zone ? ` (${esc30(p12.zone)})` : "";
      cards.push(buildDarkCentreCardV1130({
        borderCol: isHostP12 ? "#2dd4bf" : "#22d3ee",
        badgeBg: isHostP12 ? "#0f766e" : "#0e7490",
        badgeText: (isHostP12 ? "🔬 12th செய்முறை மையம் (Host)" : "🔬 12th செய்முறை (இணைப்பு)") + zTag,
        codeLabel: "மையம்",
        centreCode: p12.centreCode,
        mainLine: isHostP12
          ? `இணைப்புப் பள்ளிகள்: <strong style="color:#99f6e4;">${att12.length}</strong>`
          : esc30(p12.hostNameTa || p12.centreName || "-"),
        chipsHtml: chips
      }));
    }

    if (!cards.length) {
      box.style.display = "none";
      box.innerHTML = "";
      return;
    }

    box.style.display = "flex";
    box.style.flexDirection = "column";
    box.style.justifyContent = "center";
    box.innerHTML = `
      <div style="background:rgba(255,255,255,0.08);border:1px solid rgba(148,163,184,0.28);border-radius:11px;padding:8px 10px;">
        <div style="font-size:0.68rem;font-weight:900;color:#fde047;letter-spacing:0.35px;margin-bottom:6px;display:flex;align-items:center;gap:5px;">
          <span>🏛️ இணைப்பு &amp; தேர்வு மைய விவரங்கள் (EXAM CENTRES)</span>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(225px, 1fr));gap:7px;">
          ${cards.join("")}
        </div>
      </div>`;
  };
})();


/* ============================================================================
 * CEOSVG v11.47: UNIFIED BANNER ALIAS & EVENT-DRIVEN D1 HYDRATION COORDINATOR
 * - Aliases single consolidated 4-card banner as renderSchoolAllExamCentresBannerV1147
 * - Replaces 9 staggered setTimeout timers (300ms..11000ms) with a single
 *   ceosvg:d1-hydrated event coordinator that hydrates all D1 stores in parallel
 *   and updates active Admin / School views in one clean pass.
 * ============================================================================ */
(function initCeosvgD1HydrationCoordinatorV1147() {
  if (window.__CEOSVG_D1_COORDINATOR_V1147__) return;
  window.__CEOSVG_D1_COORDINATOR_V1147__ = true;

  if (typeof window.renderSchool10thExamCentreBannerV1121 === "function") {
    window.renderSchoolAllExamCentresBannerV1147 = window.renderSchool10thExamCentreBannerV1121;
  }

  let _d1AuxLoadedOnce = false;
  let _d1AuxLoadingPromise = null;

  function refreshActiveInfraViewsV1147() {
    try {
      window._ebsLiveEnrollMapCacheV1118 = null;
      if (typeof window.syncAll4LiveCentresToEbsDropdownsV1126 === "function") {
        window.syncAll4LiveCentresToEbsDropdownsV1126();
      }
      if (typeof window.applyCentresCleanHeaderModeV1127 === "function") {
        window.applyCentresCleanHeaderModeV1127();
      }
      const pane = document.getElementById("admPaneCentres");
      if (pane && pane.style.display !== "none") {
        if (document.getElementById("admDcs10PaneWrapV1122")?.style.display !== "none" && typeof window.renderAdmin10thDcsMappingPanelV1119 === "function") window.renderAdmin10thDcsMappingPanelV1119();
        if (document.getElementById("admDcs12PaneWrapV1122")?.style.display !== "none" && typeof window.renderAdmin12thDcsMappingPanelV1122 === "function") window.renderAdmin12thDcsMappingPanelV1122();
        if (document.getElementById("admDcs10PracPaneWrapV1125")?.style.display !== "none" && typeof window.renderAdmin10thPracPanelV1125 === "function") window.renderAdmin10thPracPanelV1125();
        if (document.getElementById("admDcs12PracPaneWrapV1124")?.style.display !== "none" && typeof window.renderAdmin12thPracPanelV1124 === "function") window.renderAdmin12thPracPanelV1124();
      }
      if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) {
        if (typeof window.renderSchoolAllExamCentresBannerV1147 === "function") window.renderSchoolAllExamCentresBannerV1147();
        if (typeof window.renderSchoolExistingFacilitiesV1142 === "function") window.renderSchoolExistingFacilitiesV1142(activeSchoolSession);
      }
    } catch (e) {}
  }

  window.hydrateAllInfraD1StoresV1147 = async function(forceReload) {
    if (_d1AuxLoadedOnce && !forceReload) {
      refreshActiveInfraViewsV1147();
      return true;
    }
    if (_d1AuxLoadingPromise && !forceReload) return _d1AuxLoadingPromise;

    _d1AuxLoadingPromise = (async () => {
      const jobs = [];
      if (typeof window.hydrateBlockTamilNamesFromCloudV1104 === "function") jobs.push(Promise.resolve().then(() => window.hydrateBlockTamilNamesFromCloudV1104()));
      if (typeof window.loadAdmin10thDcsMappingFromD1V1119 === "function") jobs.push(Promise.resolve().then(() => window.loadAdmin10thDcsMappingFromD1V1119(false)));
      if (typeof window.loadAdmin12thDcsMappingFromD1V1122 === "function") jobs.push(Promise.resolve().then(() => window.loadAdmin12thDcsMappingFromD1V1122(false)));
      if (typeof window.loadAdmin12thPracFromD1V1124 === "function") jobs.push(Promise.resolve().then(() => window.loadAdmin12thPracFromD1V1124(false)));
      if (typeof window.loadAdmin10thPracFromD1V1125 === "function") jobs.push(Promise.resolve().then(() => window.loadAdmin10thPracFromD1V1125(false)));
      if (typeof window.loadAdminSchoolLocationsFromD1V1130 === "function") jobs.push(Promise.resolve().then(() => window.loadAdminSchoolLocationsFromD1V1130()));
      if (typeof window.loadAdminSchoolFacilitiesFromD1V1142 === "function") jobs.push(Promise.resolve().then(() => window.loadAdminSchoolFacilitiesFromD1V1142()));
      await Promise.allSettled(jobs);
      // v12.09: Mark loaded ONLY when core 10th & 12th Exam Centre stores actually received data (allows automatic retry if early fetch happened before auth/network ready)
      const _has10 = Boolean(window._ceosvgDcs10LiveDataV1119 && Array.isArray(window._ceosvgDcs10LiveDataV1119.centres) && window._ceosvgDcs10LiveDataV1119.centres.length > 0);
      const _has12 = Boolean(window._ceosvgDcs12LiveDataV1122 && Array.isArray(window._ceosvgDcs12LiveDataV1122.centres) && window._ceosvgDcs12LiveDataV1122.centres.length > 0);
      _d1AuxLoadedOnce = (_has10 && _has12);
      refreshActiveInfraViewsV1147();
      return true;
    })().finally(() => { _d1AuxLoadingPromise = null; });

    return _d1AuxLoadingPromise;
  };

  // Immediate synchronous chrome alignment when module finishes lazy-loading
  if (typeof window.applyCentresCleanHeaderModeV1127 === "function") {
    try { window.applyCentresCleanHeaderModeV1127(); } catch (e) {}
  }

  // Subscribe to single ceosvg:d1-hydrated event bus (sticky replay if already hydrated!)
  if (typeof window.onCeosvgD1Hydrated === "function") {
    window.onCeosvgD1Hydrated(function() {
      window.hydrateAllInfraD1StoresV1147(false);
    });
  } else {
    window.addEventListener("ceosvg:d1-hydrated", function() {
      window.hydrateAllInfraD1StoresV1147(false);
    });
  }

  // If module was lazy-loaded directly inside an active Admin/School session before bus fired, hydrate now
  const viewAdminEl = document.getElementById("viewAdmin");
  const viewSchoolEl = document.getElementById("viewSchool");
  const isAlreadyInPortal = (viewAdminEl && viewAdminEl.style.display !== "none" && !viewAdminEl.classList.contains("hidden"))
    || (viewSchoolEl && viewSchoolEl.style.display !== "none" && !viewSchoolEl.classList.contains("hidden"));
  if (isAlreadyInPortal) {
    window.hydrateAllInfraD1StoresV1147(false);
  }
})();

/* ============================================================================
 * CEOSVG v11.48: UNMAPPED SCHOOLS AUDIT CHECKER (4-EXAM MASTER MATRIX)
 * - 1-click audit of all HS/HSS schools across:
 *   1) 10th Public DCS   2) 12th Public DCS
 *   3) 10th Practical    4) 12th Practical
 * - Excludes CBSE/KV/ICSE/JNV by default (1-click toggle to include)
 * - Clickable 4 KPI cards, Block & Category filters, Search, CSV & Print A4
 * ============================================================================ */
(function initCeosvgUnmappedCentresAuditV1130() {
  function esc30(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function getMasterSchools30() {
    if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) && masterSchools.length) return masterSchools;
    if (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS)) return INITIAL_MASTER_SCHOOLS;
    return [];
  }

  function normDge30(d) {
    return String(d || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  }

  function isNonStateBoardSchool30(s) {
    if (!s) return false;
    const blob = `${s.mgmt1 || ""} ${s.mgmt2 || ""} ${s.mgmt3 || ""} ${s.nameEn || ""} ${s.nameTa || ""}`.toUpperCase();
    const u = Number(s.uNo || 0);
    if (u >= 900) return true;
    return /\b(CBSE|ICSE|CISCE|KENDRIYA VIDYALAYA|NAVODAYA|JNV|PM SHRI KV|CENTRAL BOARD)\b/i.test(blob);
  }

  function buildCentreLookupMap30(dataset) {
    const byUNo = {};
    const byDge = {};
    const loaded = Boolean(dataset && Array.isArray(dataset.centres) && dataset.centres.length > 0);
    if (!loaded) return { loaded: false, byUNo, byDge };
    dataset.centres.forEach(c => {
      const code = String(c.centreCode || c.centreNo || "").trim();
      const zone = c.zone ? String(c.zone).trim().toUpperCase() : "";
      const hostU = String(c.hostUNo || "").trim();
      const hostName = c.hostNameTa || c.hostNameEn || c.centreName || code;
      if (hostU) {
        byUNo[hostU] = { code, zone, isHost: true, hostName };
      }
      if (c.hostDge) {
        const nd = normDge30(c.hostDge);
        if (nd) byDge[nd] = { code, zone, isHost: true, hostName };
      }
      (c.schools || []).forEach((s, idx) => {
        const u = String(s.uNo || "").trim();
        const nd = normDge30(s.dgeCode || s.dgeNo || "");
        const isHost = Boolean(s.isHost || idx === 0 && (!hostU || u === hostU) || (hostU && u === hostU));
        const rec = { code, zone, isHost, hostName };
        if (u && !byUNo[u]) byUNo[u] = rec;
        if (nd && !byDge[nd]) byDge[nd] = rec;
      });
    });
    return { loaded: true, byUNo, byDge };
  }

  function findMapping30(lookup, s) {
    if (!lookup || !lookup.loaded) return { status: "NOT_LOADED" };
    const u = String(s.uNo || "").trim();
    const nd = normDge30(s.dgeNo || "");
    const hit = (u && lookup.byUNo[u]) || (nd && lookup.byDge[nd]) || null;
    if (!hit) return { status: "UNMAPPED" };
    return { status: hit.isHost ? "HOST" : "ATTACHED", code: hit.code, zone: hit.zone, hostName: hit.hostName };
  }

  window.computeUnmappedSchoolsAuditV1130 = function(includeOtherBoards) {
    const map10Pub = buildCentreLookupMap30(window._ceosvgDcs10LiveDataV1119);
    const map12Pub = buildCentreLookupMap30(window._ceosvgDcs12LiveDataV1122);
    const map10Prac = buildCentreLookupMap30(window._ceosvgPrac10LiveDataV1125);
    const map12Prac = buildCentreLookupMap30(window._ceosvgPrac12LiveDataV1124);

    const allSchools = getMasterSchools30().filter(s => {
      if (!s || !s.uNo) return false;
      const lvl = String(s.level || "").toUpperCase();
      if (lvl !== "HS" && lvl !== "HSS") return false;
      if (!includeOtherBoards && isNonStateBoardSchool30(s)) return false;
      return true;
    }).sort((a, b) => Number(a.uNo) - Number(b.uNo));

    const rows = [];
    const counts = {
      totalEligible10: 0, totalEligible12: 0,
      unmapped10Pub: 0, unmapped12Pub: 0, unmapped10Prac: 0, unmapped12Prac: 0,
      anyUnmapped: 0, fullyMapped: 0,
      loaded: { pub10: map10Pub.loaded, pub12: map12Pub.loaded, prac10: map10Prac.loaded, prac12: map12Prac.loaded }
    };

    allSchools.forEach(s => {
      const lvl = String(s.level || "").toUpperCase();
      const isHss = (lvl === "HSS");
      counts.totalEligible10++;
      if (isHss) counts.totalEligible12++;

      const r10Pub = findMapping30(map10Pub, s);
      const r10Prac = findMapping30(map10Prac, s);
      const r12Pub = isHss ? findMapping30(map12Pub, s) : { status: "NA" };
      const r12Prac = isHss ? findMapping30(map12Prac, s) : { status: "NA" };

      const miss10Pub = (r10Pub.status === "UNMAPPED");
      const miss12Pub = (r12Pub.status === "UNMAPPED");
      const miss10Prac = (r10Prac.status === "UNMAPPED");
      const miss12Prac = (r12Prac.status === "UNMAPPED");

      if (miss10Pub) counts.unmapped10Pub++;
      if (miss12Pub) counts.unmapped12Pub++;
      if (miss10Prac) counts.unmapped10Prac++;
      if (miss12Prac) counts.unmapped12Prac++;

      const missingCount = (miss10Pub ? 1 : 0) + (miss12Pub ? 1 : 0) + (miss10Prac ? 1 : 0) + (miss12Prac ? 1 : 0);
      if (missingCount > 0) counts.anyUnmapped++;
      else counts.fullyMapped++;

      const live10 = typeof window.getPortalLiveExamStrengthV1126 === "function" ? window.getPortalLiveExamStrengthV1126(s.uNo, "10", 0) : 0;
      const live12 = isHss && typeof window.getPortalLiveExamStrengthV1126 === "function" ? window.getPortalLiveExamStrengthV1126(s.uNo, "12", 0) : 0;

      rows.push({
        uNo: String(s.uNo).trim(),
        dgeNo: s.dgeNo || "",
        udiseNo: s.udiseNo || s.udise || "",
        nameTa: s.nameTa || s.nameEn || "",
        nameEn: s.nameEn || "",
        block: s.block || "-",
        level: lvl,
        mgmt1: s.mgmt1 || "",
        isOtherBoard: isNonStateBoardSchool30(s),
        r10Pub, r12Pub, r10Prac, r12Prac,
        miss10Pub, miss12Pub, miss10Prac, miss12Prac,
        missingCount,
        live10, live12
      });
    });

    return { rows, counts };
  };

  function renderStatusCell30(res) {
    if (!res) return `<span style="color:#94a3b8;">—</span>`;
    if (res.status === "NA") return `<span style="color:#cbd5e1;font-weight:700;">—</span>`;
    if (res.status === "NOT_LOADED") return `<span style="background:#f1f5f9;color:#64748b;padding:2px 6px;border-radius:5px;font-size:0.69rem;font-weight:800;">⏳ D1 இல்லை</span>`;
    if (res.status === "UNMAPPED") return `<span style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;padding:2px 7px;border-radius:6px;font-size:0.71rem;font-weight:900;">❌ விடுபட்டது</span>`;
    const zPfx = res.zone ? (res.zone + "-") : "";
    if (res.status === "HOST") {
      return `<span title="${esc30(res.hostName)}" style="background:#dcfce7;color:#166534;border:1px solid #86efac;padding:2px 7px;border-radius:6px;font-size:0.7rem;font-weight:900;">✅ மையம் ${esc30(zPfx + res.code)}</span>`;
    }
    return `<span title="${esc30(res.hostName)}" style="background:#e0f2fe;color:#075985;border:1px solid #7dd3fc;padding:2px 7px;border-radius:6px;font-size:0.7rem;font-weight:800;">🔗 ${esc30(zPfx + res.code)}</span>`;
  }

  window.setUnmappedAuditFilterV1130 = function(mode) {
    const sel = document.getElementById("admUnmapModeFilterV1130");
    if (sel) sel.value = mode;
    window.renderAdminUnmappedCentresAuditV1130();
  };

  window.refreshAll4CentresForAuditV1130 = async function() {
    if (typeof showToast === "function") showToast("🔄 4 தேர்வு மையப் பட்டியல்களும் D1-இலிருந்து புதுப்பிக்கப்படுகின்றன...", "#0284c7");
    try {
      await Promise.all([
        typeof window.loadAdmin10thDcsMappingFromD1V1119 === "function" ? window.loadAdmin10thDcsMappingFromD1V1119(false) : null,
        typeof window.loadAdmin12thDcsMappingFromD1V1122 === "function" ? window.loadAdmin12thDcsMappingFromD1V1122(false) : null,
        typeof window.loadAdmin10thPracFromD1V1125 === "function" ? window.loadAdmin10thPracFromD1V1125(false) : null,
        typeof window.loadAdmin12thPracFromD1V1124 === "function" ? window.loadAdmin12thPracFromD1V1124(false) : null
      ]);
    } catch (e) {}
    window.renderAdminUnmappedCentresAuditV1130();
    if (typeof showToast === "function") showToast("✅ 4 தேர்வு மையப் பட்டியல்களின் தணிக்கை புதுப்பிக்கப்பட்டது!", "#15803d");
  };

  window.renderAdminUnmappedCentresAuditV1130 = function() {
    const body = document.getElementById("admDcsUnmappedBodyV1130");
    const meta = document.getElementById("admDcsUnmappedSummaryMetaV1130");
    if (!body) return;

    const includeOther = Boolean(document.getElementById("admUnmapIncludeOtherChkV1130")?.checked);
    const { rows, counts } = window.computeUnmappedSchoolsAuditV1130(includeOther);
    window._ceosvgLastUnmappedAuditV1130 = { rows, counts, includeOther };

    if (meta) {
      meta.innerHTML = `ஆய்வு செய்யப்பட்ட பள்ளிகள்: <strong>${counts.totalEligible10}</strong> (HSS: <strong>${counts.totalEligible12}</strong>) &nbsp;|&nbsp; ஏதேனும் ஒன்றில் விடுபட்டவை: <strong style="color:#dc2626;">${counts.anyUnmapped}</strong> &nbsp;|&nbsp; 4 பட்டியலிலும் முழுமையாக இணைந்தவை: <strong style="color:#15803d;">${counts.fullyMapped}</strong>`;
    }

    const prevMode = document.getElementById("admUnmapModeFilterV1130")?.value || "ANY_UNMAPPED";
    const prevBlock = document.getElementById("admUnmapBlockFilterV1130")?.value || "ALL";
    const prevQ = (document.getElementById("admUnmapSearchV1130")?.value || "").trim();

    if (!document.getElementById("admUnmapControlsV1130")) {
      const blocks = Array.from(new Set(rows.map(r => r.block).filter(Boolean))).sort();
      body.innerHTML = `
        <div id="admUnmapKpiRowV1130" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(185px,1fr));gap:10px;margin-bottom:12px;text-align:left;"></div>
        <div id="admUnmapControlsV1130" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px;text-align:left;background:#f8fafc;padding:9px 10px;border:1px solid #e2e8f0;border-radius:10px;">
          <input type="text" id="admUnmapSearchV1130" placeholder="🔍 U.No, DGE, பள்ளிப் பெயர் அல்லது ஒன்றியம் தேடு..." oninput="window.renderAdminUnmappedCentresAuditV1130()" style="flex:1;min-width:210px;padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.82rem;font-weight:700;">
          <select id="admUnmapModeFilterV1130" onchange="window.renderAdminUnmappedCentresAuditV1130()" style="padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.81rem;font-weight:800;color:#0f294a;">
            <option value="ANY_UNMAPPED">❌ ஏதேனும் ஒன்றில் விடுபட்டவை மட்டும்</option>
            <option value="MISS_10_PUB">📘 10th பொதுத்தேர்வு விடுபட்டவை</option>
            <option value="MISS_12_PUB">🎓 12th பொதுத்தேர்வு விடுபட்டவை</option>
            <option value="MISS_10_PRAC">🧪 10th செய்முறை விடுபட்டவை</option>
            <option value="MISS_12_PRAC">🔬 12th செய்முறை விடுபட்டவை</option>
            <option value="ALL">📋 அனைத்து HS/HSS பள்ளிகளும்</option>
          </select>
          <select id="admUnmapBlockFilterV1130" onchange="window.renderAdminUnmappedCentresAuditV1130()" style="padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.81rem;font-weight:800;color:#0f294a;">
            <option value="ALL">அனைத்து ஒன்றியங்கள்</option>
            ${blocks.map(b => `<option value="${esc30(b)}">${esc30(b)}</option>`).join("")}
          </select>
          <label style="display:inline-flex;align-items:center;gap:5px;font-size:0.77rem;font-weight:800;color:#475569;cursor:pointer;white-space:nowrap;">
            <input type="checkbox" id="admUnmapIncludeOtherChkV1130" onchange="window.renderAdminUnmappedCentresAuditV1130()"> CBSE / KV பள்ளிகளையும் காட்டு
          </label>
        </div>
        <div id="admUnmapTableWrapV1130" style="max-height:540px;overflow:auto;border:1.5px solid #fecaca;border-radius:10px;text-align:left;"></div>`;
    }

    const kpiBox = document.getElementById("admUnmapKpiRowV1130");
    if (kpiBox) {
      const card = (mode, title, sub, val, loaded, bg, bd, fg) => `
        <div onclick="window.setUnmappedAuditFilterV1130('${mode}')" style="cursor:pointer;background:${bg};border:2px solid ${prevMode === mode ? fg : bd};border-radius:10px;padding:10px 12px;transition:transform 0.12s;">
          <div style="font-size:0.74rem;font-weight:900;color:${fg};">${title}</div>
          <div style="display:flex;align-items:baseline;justify-content:space-between;margin-top:4px;">
            <span style="font-size:1.45rem;font-weight:900;color:${loaded ? (val > 0 ? '#dc2626' : '#15803d') : '#64748b'};">${loaded ? val : "⏳"}</span>
            <span style="font-size:0.69rem;font-weight:800;color:#475569;">${loaded ? sub : "D1 தரவு இல்லை"}</span>
          </div>
        </div>`;
      kpiBox.innerHTML =
        card("MISS_10_PUB", "📘 10th பொதுத்தேர்வு விடுபட்டவை", `மொத்த HS/HSS: ${counts.totalEligible10}`, counts.unmapped10Pub, counts.loaded.pub10, "#fff7ed", "#fdba74", "#c2410c") +
        card("MISS_12_PUB", "🎓 12th பொதுத்தேர்வு விடுபட்டவை", `மொத்த HSS: ${counts.totalEligible12}`, counts.unmapped12Pub, counts.loaded.pub12, "#faf5ff", "#d8b4fe", "#6d28d9") +
        card("MISS_10_PRAC", "🧪 10th செய்முறை விடுபட்டவை", `மொத்த HS/HSS: ${counts.totalEligible10}`, counts.unmapped10Prac, counts.loaded.prac10, "#f0f9ff", "#7dd3fc", "#0369a1") +
        card("MISS_12_PRAC", "🔬 12th செய்முறை விடுபட்டவை", `மொத்த HSS: ${counts.totalEligible12}`, counts.unmapped12Prac, counts.loaded.prac12, "#f0fdfa", "#5eead4", "#0f766e");
    }

    const mode = document.getElementById("admUnmapModeFilterV1130")?.value || "ANY_UNMAPPED";
    const blk = document.getElementById("admUnmapBlockFilterV1130")?.value || "ALL";
    const ql = prevQ.toLowerCase();

    const filtered = rows.filter(r => {
      if (mode === "ANY_UNMAPPED" && r.missingCount === 0) return false;
      if (mode === "MISS_10_PUB" && !r.miss10Pub) return false;
      if (mode === "MISS_12_PUB" && !r.miss12Pub) return false;
      if (mode === "MISS_10_PRAC" && !r.miss10Prac) return false;
      if (mode === "MISS_12_PRAC" && !r.miss12Prac) return false;
      if (blk !== "ALL" && r.block !== blk) return false;
      if (!ql) return true;
      return `${r.uNo} ${r.dgeNo} ${r.nameTa} ${r.nameEn} ${r.block} ${r.level} ${r.mgmt1}`.toLowerCase().includes(ql);
    });
    window._ceosvgLastUnmappedFilteredV1130 = filtered;

    const rowsHtml = filtered.map((r, i) => `
      <tr style="border-bottom:1px solid #e2e8f0;background:${r.missingCount > 0 ? '#fff5f5' : '#ffffff'};">
        <td style="padding:7px 6px;text-align:center;font-weight:800;color:#64748b;">${i + 1}</td>
        <td style="padding:7px 6px;text-align:center;">
          <div style="font-weight:900;color:#0f294a;">U.${esc30(r.uNo)}</div>
          <div style="font-size:0.68rem;color:#64748b;">${esc30(r.dgeNo || "-")}</div>
        </td>
        <td style="padding:7px 8px;">
          <div style="font-weight:900;color:#0f294a;font-size:0.79rem;">${esc30(r.nameTa || r.nameEn)}</div>
          <div style="font-size:0.7rem;color:#475569;">${esc30(r.block)} • <span style="font-weight:800;color:${r.level === 'HSS' ? '#6d28d9' : '#0369a1'};">${esc30(r.level)}</span> • ${esc30(r.mgmt1)}</div>
        </td>
        <td style="padding:7px 6px;text-align:center;">${renderStatusCell30(r.r10Pub)}</td>
        <td style="padding:7px 6px;text-align:center;">${renderStatusCell30(r.r12Pub)}</td>
        <td style="padding:7px 6px;text-align:center;">${renderStatusCell30(r.r10Prac)}</td>
        <td style="padding:7px 6px;text-align:center;">${renderStatusCell30(r.r12Prac)}</td>
        <td style="padding:7px 6px;text-align:center;font-size:0.75rem;font-weight:800;color:#334155;">
          10th: <strong>${r.live10}</strong>${r.level === "HSS" ? `<br>12th: <strong>${r.live12}</strong>` : ""}
        </td>
      </tr>`).join("");

    const tw = document.getElementById("admUnmapTableWrapV1130");
    if (tw) {
      tw.innerHTML = `
        <table style="width:100%;border-collapse:collapse;font-size:0.78rem;">
          <thead style="position:sticky;top:0;z-index:2;background:linear-gradient(135deg,#b91c1c,#dc2626);color:#fff;">
            <tr>
              <th style="padding:8px 6px;width:38px;">#</th>
              <th style="padding:8px 6px;width:96px;">U.No / DGE</th>
              <th style="padding:8px 8px;text-align:left;">பள்ளிப் பெயர் &amp; ஒன்றியம்</th>
              <th style="padding:8px 6px;width:118px;">10th பொது</th>
              <th style="padding:8px 6px;width:118px;">12th பொது</th>
              <th style="padding:8px 6px;width:118px;">10th செய்முறை</th>
              <th style="padding:8px 6px;width:118px;">12th செய்முறை</th>
              <th style="padding:8px 6px;width:84px;">மாணவர் (Live)</th>
            </tr>
          </thead>
          <tbody>${rowsHtml || `<tr><td colspan="8" style="padding:20px;text-align:center;color:#15803d;font-weight:900;">🎉 இந்தப் பிரிவில் விடுபட்ட பள்ளிகள் எதுவும் இல்லை! அனைத்துப் பள்ளிகளும் சரியாக இணைக்கப்பட்டுள்ளன.</td></tr>`}</tbody>
        </table>`;
    }
  };

  function statusPlain30(res) {
    if (!res || res.status === "NA") return "-";
    if (res.status === "NOT_LOADED") return "D1 Not Loaded";
    if (res.status === "UNMAPPED") return "UNMAPPED";
    const zPfx = res.zone ? (res.zone + "-") : "";
    return (res.status === "HOST" ? "Host " : "Attached ") + zPfx + res.code;
  }

  window.exportAdminUnmappedAuditCsvV1130 = function() {
    const list = window._ceosvgLastUnmappedFilteredV1130 || [];
    if (!list.length) return alert("பதிவிறக்கப் பள்ளிகள் இல்லை.");
    const lines = [["S.No", "U.No", "DGE No", "School Name", "Block", "Level", "Mgmt", "10th Public", "12th Public", "10th Practical", "12th Practical", "Live 10th", "Live 12th"]];
    list.forEach((r, i) => {
      lines.push([i + 1, r.uNo, r.dgeNo, r.nameEn || r.nameTa, r.block, r.level, r.mgmt1,
        statusPlain30(r.r10Pub), statusPlain30(r.r12Pub), statusPlain30(r.r10Prac), statusPlain30(r.r12Prac),
        r.live10, r.level === "HSS" ? r.live12 : "-"]);
    });
    const csv = "\uFEFF" + lines.map(r => r.map(v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8;" }));
    a.download = "SIVAGANGAI_Unmapped_Exam_Centres_Audit.csv";
    a.click();
  };

  window.printAdminUnmappedAuditReportV1130 = function() {
    const list = window._ceosvgLastUnmappedFilteredV1130 || [];
    const area = document.getElementById("printReportArea") || document.getElementById("printArea");
    if (!area) return;
    if (!list.length) return alert("அச்சிடப் பள்ளிகள் இல்லை.");
    const rowsHtml = list.map((r, i) => `<tr>
      <td style="text-align:center;">${i + 1}</td>
      <td style="text-align:center;font-weight:800;">${esc30(r.uNo)}</td>
      <td>${esc30(r.nameTa || r.nameEn)}<br><span style="font-size:0.66rem;color:#475569;">${esc30(r.block)} • ${esc30(r.level)} • ${esc30(r.dgeNo || "-")}</span></td>
      <td style="text-align:center;${r.miss10Pub ? 'color:#b91c1c;font-weight:900;' : ''}">${esc30(statusPlain30(r.r10Pub))}</td>
      <td style="text-align:center;${r.miss12Pub ? 'color:#b91c1c;font-weight:900;' : ''}">${esc30(statusPlain30(r.r12Pub))}</td>
      <td style="text-align:center;${r.miss10Prac ? 'color:#b91c1c;font-weight:900;' : ''}">${esc30(statusPlain30(r.r10Prac))}</td>
      <td style="text-align:center;${r.miss12Prac ? 'color:#b91c1c;font-weight:900;' : ''}">${esc30(statusPlain30(r.r12Prac))}</td>
      <td style="text-align:center;">${r.live10} / ${r.level === "HSS" ? r.live12 : "-"}</td>
    </tr>`).join("");
    area.innerHTML = `<div style="font-family:sans-serif;padding:12px;">
      <div style="text-align:center;margin-bottom:10px;">
        <div style="font-size:1.05rem;font-weight:900;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை மாவட்டம்</div>
        <div style="font-size:0.9rem;font-weight:800;color:#b91c1c;">தேர்வு மைய விடுபட்ட பள்ளிகள் தணிக்கை அறிக்கை (Unmapped Schools Audit)</div>
        <div style="font-size:0.74rem;color:#475569;">பட்டியலிடப்பட்ட பள்ளிகள்: ${list.length} | நாள்: ${new Date().toLocaleDateString("en-IN")}</div>
      </div>
      <table border="1" cellpadding="4" style="width:100%;border-collapse:collapse;font-size:0.72rem;">
        <thead><tr style="background:#e2e8f0;"><th>வ.எண்</th><th>U.No</th><th>பள்ளிப் பெயர்</th><th>10th பொது</th><th>12th பொது</th><th>10th செய்முறை</th><th>12th செய்முறை</th><th>10th/12th</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </div>`;
    window.print();
  };

  // Upgrade 5-tab switcher (10 | 12 | 10prac | 12prac | unmapped)
  const _origTab30 = window.switchAdminDcsTabV1122;
  window.switchAdminDcsTabV1122 = function(tab) {
    const pUnmap = document.getElementById("admDcsUnmappedPaneWrapV1130");
    const bUnmap = document.getElementById("admDcsTabBtnUnmappedV1130");
    if (tab === "unmapped") {
      ["admDcs10PaneWrapV1122", "admDcs12PaneWrapV1122", "admDcs10PracPaneWrapV1125", "admDcs12PracPaneWrapV1124"].forEach(id => {
        const el = document.getElementById(id); if (el) el.style.display = "none";
      });
      [
        ["admDcsTabBtn10V1122", "#9a3412"],
        ["admDcsTabBtn12V1122", "#4c1d95"],
        ["admDcsTabBtn10PracV1125", "#0369a1"],
        ["admDcsTabBtn12PracV1124", "#0f766e"]
      ].forEach(([id, fg]) => {
        const b = document.getElementById(id);
        if (b) { b.style.background = "#fff"; b.style.color = fg; b.style.borderColor = "#cbd5e1"; }
      });
      if (pUnmap) pUnmap.style.display = "block";
      if (bUnmap) {
        bUnmap.style.background = "linear-gradient(135deg,#dc2626,#b91c1c)";
        bUnmap.style.color = "#fff";
        bUnmap.style.borderColor = "#b91c1c";
      }
      window.renderAdminUnmappedCentresAuditV1130();
      return;
    }
    if (pUnmap) pUnmap.style.display = "none";
    if (bUnmap) {
      bUnmap.style.background = "#fff";
      bUnmap.style.color = "#b91c1c";
      bUnmap.style.borderColor = "#fca5a5";
    }
    if (typeof _origTab30 === "function") _origTab30(tab);
  };
})();

// === v12.08: Preserve Search Input Cursor & Focus across all DCS / Practical / Audit panels ===
(function() {
  const _wrapFocusPreserveV1208 = function(fnName, inputId) {
    const orig = window[fnName];
    if (typeof orig !== "function" || orig.__v1208FocusWrapped) return;
    window[fnName] = function() {
      const el = document.getElementById(inputId);
      const wasFocused = Boolean(el && document.activeElement === el);
      const rawVal = el ? el.value : null;
      const selStart = (wasFocused && typeof el.selectionStart === "number") ? el.selectionStart : null;
      const selEnd = (wasFocused && typeof el.selectionEnd === "number") ? el.selectionEnd : null;
      const ret = orig.apply(this, arguments);
      if (wasFocused) {
        const newEl = document.getElementById(inputId);
        if (newEl) {
          if (rawVal !== null && newEl.value !== rawVal) newEl.value = rawVal;
          newEl.focus();
          if (selStart !== null && typeof newEl.setSelectionRange === "function") {
            try { newEl.setSelectionRange(selStart, selEnd !== null ? selEnd : selStart); } catch (e) {}
          }
        }
      }
      return ret;
    };
    window[fnName].__v1208FocusWrapped = true;
  };
  _wrapFocusPreserveV1208("renderAdmin10thDcsMappingPanelV1119", "admDcs10SearchInpV1119");
  _wrapFocusPreserveV1208("renderAdmin12thDcsMappingPanelV1122", "admDcs12SearchInpV1122");
  _wrapFocusPreserveV1208("renderAdmin12thPracPanelV1124", "admPrac12SearchV1124");
  _wrapFocusPreserveV1208("renderAdmin10thPracPanelV1125", "admPrac10SearchV1125");
  _wrapFocusPreserveV1208("renderAdminUnmappedCentresAuditV1130", "admUnmapSearchV1130");
  _wrapFocusPreserveV1208("renderAdminSchoolFacTableV1142", "admSchoolFacSearchV1142");
})();