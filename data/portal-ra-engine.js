// ============================================================================
// CEOSVG PORTAL RESULT ANALYSIS R1-R7 & CLASS MASTER (v11.14)
// ============================================================================


// --- [Extracted Script Block #45] ---
// ============================================================================
// === CEOSVG v9.67 CLASS TEACHER MARKING, LOGIN & RESTRICTED WORKSPACE ===
// ============================================================================
(function() {
  if (window.__ceosvgV955ClassTeacherLoaded) return;
  window.__ceosvgV955ClassTeacherLoaded = true;

  const CT_SESSION_KEY = "CEOSVG_CLASS_TEACHER_SESSION_V1";
  window.activeClassTeacherSession = null;

  function escCt(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function extractFirst4MobileDigits(rawMob) {
    const digits = String(rawMob || "").replace(/\D/g, "");
    if (digits.length < 4) return "";
    const ten = digits.length > 10 ? digits.slice(-10) : digits;
    return ten.slice(0, 4);
  }

  function extract4DigitBirthYear(rawDob) {
    const s = String(rawDob || "").trim();
    const m = s.match(/(19\d{2}|20\d{2})/);
    return m ? m[1] : "";
  }

  function getDirectFbBaseForCtV962() {
    try {
      if (typeof normalizeFirebaseDbUrl === "function" && typeof firebaseDbUrl !== "undefined" && firebaseDbUrl) {
        const u = normalizeFirebaseDbUrl(firebaseDbUrl);
        if (u) return u.replace(/\/+$/, "");
      }
    } catch (e) {}
    return "https://ceosvg-school-portal-default-rtdb.asia-southeast1.firebasedatabase.app";
  }

  function getNativeFetchForCtV962() {
    // v11.14 Zero-Firebase-Read: Route Class Teacher reads/writes through unifiedFetch (D1 Primary + Silent FB Backup)
    return window.fetch.bind(window);
  }

  function resolveTeacherMobAndDob(uNo, st) {
    const sid = String((st && (st.staffId || st.id)) || "").trim();
    const extra = (typeof getSchoolExtra === "function" && uNo) ? getSchoolExtra(uNo) : null;
    const ebsProf = (extra && extra.ebs2026 && extra.ebs2026.staffProfiles && sid) ? (extra.ebs2026.staffProfiles[sid] || {}) : {};
    const staffVault = (typeof getUserEditedStaffVault === "function") ? (getUserEditedStaffVault() || {}) : {};
    const vProf = (sid && staffVault[sid]) ? staffVault[sid] : {};
    const mob = ebsProf.verifiedMobile || ebsProf.mobile || vProf.verifiedMobile || vProf.mobile || (st && (st.verifiedMobile || st.mobile)) || "";
    const dob = ebsProf.dob || vProf.dob || (st && st.dob) || "";
    return {
      first4: extractFirst4MobileDigits(mob),
      birthYear: extract4DigitBirthYear(dob),
      rawMob: String(mob || ""),
      rawDob: String(dob || "")
    };
  }

  function computeCtPassHash(emisId, plainPass) {
    const payload = `${String(emisId || "").trim()}::${String(plainPass || "").trim()}`;
    if (typeof sha256HexSync === "function") return sha256HexSync(payload);
    return btoa(unescape(encodeURIComponent(payload)));
  }

  // 1) Render Class Teacher Assignment Bar inside 10th & 12th Class Master Section Card
  window.renderClassTeacherAssignmentBarHtml = function(stdStr, sec, teachers) {
    if (!sec) return "";
    const uNo = (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) ? String(activeSchoolSession.uNo) : "";
    const ct = (sec.classTeacher && typeof sec.classTeacher === "object") ? sec.classTeacher : {};
    const curSid = String(ct.staffId || "").trim();
    const opts = `<option value="">-- வகுப்பாசிரியரைத் தேர்ந்தெடுக்கவும் (Class Teacher) --</option>` +
      (Array.isArray(teachers) ? teachers : []).map(st => {
        const sid = String(st.staffId || st.id || "").trim();
        const sel = (sid && sid === curSid) ? "selected" : "";
        const label = `${st.prefix ? st.prefix + " " : ""}${st.nameTa || st.name} (${st.name}) — ${st.desig} [EMIS: ${sid}]`;
        return `<option value="${escCt(sid)}" ${sel}>${escCt(label)}</option>`;
      }).join("");

    let credBadgeHtml = `<span style="font-size:0.74rem; color:#64748b; font-weight:700;">வகுப்பாசிரியரைத் தேர்வு செய்தால், அவர் தனது EMIS ID மூலம் இப்பிரிவு மதிப்பெண்களை மட்டும் நேரடியாகப் பதியலாம்.</span>`;
    if (curSid) {
      const matched = (Array.isArray(teachers) ? teachers : []).find(st => String(st.staffId || st.id || "").trim() === curSid);
      const info = resolveTeacherMobAndDob(uNo, matched || ct);
      if (info.first4 && info.birthYear) {
        credBadgeHtml = `<span style="display:inline-flex; align-items:center; gap:6px; background:#dcfce7; color:#166534; border:1px solid #86efac; padding:3px 10px; border-radius:999px; font-size:0.74rem; font-weight:900;">✅ உள்நுழைவு தயார் • User: <code>${escCt(curSid)}</code> • Pass: <code>${escCt(info.first4)}@${escCt(info.birthYear)}</code></span>`;
      } else {
        credBadgeHtml = `<span style="display:inline-flex; align-items:center; gap:6px; background:#fef2f2; color:#b91c1c; border:1px solid #fca5a5; padding:3px 10px; border-radius:999px; font-size:0.74rem; font-weight:800;">⚠️ WhatsApp எண் (${info.first4 ? "OK" : "இல்லை"}) அல்லது பிறந்த தேதி (${info.birthYear ? "OK" : "இல்லை"}) இல்லை — EBS சுயவிவரத்தில் புதுப்பிக்கவும்.</span>`;
      }
    }

    return `
      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px; background:linear-gradient(135deg,#fffbeb,#fef3c7); border:1.5px solid #f59e0b; border-radius:9px; padding:8px 12px; margin-bottom:8px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; flex:1; min-width:260px;">
          <span style="font-size:0.78rem; font-weight:900; color:#92400e; white-space:nowrap;">👑 வகுப்பாசிரியர் (Class Teacher):</span>
          <select class="form-control" style="max-width:360px; padding:4px 8px; font-size:0.79rem; font-weight:800; border-color:#d97706; background:#fff;" onchange="window.onAssignSectionClassTeacher('${escCt(stdStr)}', '${escCt(sec.secId)}', this.value)">
            ${opts}
          </select>
        </div>
        <div>${credBadgeHtml}</div>
      </div>`;
  };

  // 2) Assign Class Teacher & Sync SHA-256 Auth Node to Cloudflare D1 + Firebase RTDB
  window.onAssignSectionClassTeacher = async function(stdStr, secId, staffId) {
    if (!activeSchoolSession) return;
    const uNo = String(activeSchoolSession.uNo);
    const is12 = String(stdStr) === "12";
    const rec = is12
      ? getSchool12thExamRecord(uNo, _activeMidTermTermKey)
      : getSchoolMidTermRecord(uNo, _activeMidTermTermKey);
    const sec = (rec.sections || []).find(s => String(s.secId) === String(secId));
    if (!sec) return;

    const cleanSid = String(staffId || "").trim();
    const nowIso = new Date().toISOString();
    const prevSid = String((sec.classTeacher && sec.classTeacher.staffId) || "").trim();

    if (!cleanSid) {
      delete sec.classTeacher;
    } else {
      const teachers = getSchoolTeachingStaffCandidatesFor10th(uNo);
      const match = teachers.find(t => String(t.staffId || t.id || "").trim() === cleanSid);
      if (!match) return;
      const cred = resolveTeacherMobAndDob(uNo, match);
      const plainPass = (cred.first4 && cred.birthYear) ? `${cred.first4}@${cred.birthYear}` : "";
      const passHash = plainPass ? computeCtPassHash(cleanSid, plainPass) : "";

      sec.classTeacher = {
        staffId: cleanSid,
        nameEn: String(match.name || ""),
        nameTa: String((match.prefix ? match.prefix + " " : "") + (match.nameTa || match.name || "")),
        desig: String(match.desig || (is12 ? "PG ASSISTANT" : "BT ASSISTANT")),
        hasLogin: Boolean(passHash),
        updatedAt: nowIso
      };

      // Write SHA-256 hashed auth record to ceosvg_live/class_teacher_auth/{emisId}
      if (passHash && typeof buildFirebaseEndpoint === "function") {
        try {
          const authPath = `ceosvg_live/class_teacher_auth/${encodeURIComponent(cleanSid)}`;
          let existingAuth = null;
          const _nfCt = getNativeFetchForCtV962();
          const _fbCt = getDirectFbBaseForCtV962();
          try {
            const rPrev = await _nfCt(`${_fbCt}/${authPath}.json`);
            if (rPrev && rPrev.ok) existingAuth = await rPrev.json().catch(() => null);
          } catch (e) {}
          const assignments = Array.isArray(existingAuth && existingAuth.assignments)
            ? existingAuth.assignments.filter(a => !(String(a.uNo) === uNo && String(a.std) === String(stdStr) && String(a.secId) === String(secId)))
            : [];
          assignments.unshift({
            uNo: uNo,
            std: String(stdStr),
            secId: String(secId),
            schoolNameTa: String(activeSchoolSession.nameTa || ""),
            schoolNameEn: String(activeSchoolSession.nameEn || "")
          });
          const authPayload = {
            emisId: cleanSid,
            nameTa: sec.classTeacher.nameTa,
            nameEn: sec.classTeacher.nameEn,
            desig: sec.classTeacher.desig,
            uNo: uNo,
            std: String(stdStr),
            secId: String(secId),
            assignments: assignments,
            passHash: passHash,
            updatedAt: nowIso
          };
          // v9.67: Write directly to Firebase RTDB (bypasses school-scoped Worker 403 on class_teacher_auth/)
          await _nfCt(`${_fbCt}/${authPath}.json`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(authPayload)
          }).catch(() => {});
          // Also mirror inside school_auth/{uNo}.classTeachers[emisId] (allowed by Cloudflare D1 + Firebase!)
          try {
            if (typeof schoolAuthStore === "object" && schoolAuthStore) {
              if (!schoolAuthStore[uNo]) schoolAuthStore[uNo] = { uNo: uNo, udiseNo: String(activeSchoolSession.udiseNo || "") };
              if (!schoolAuthStore[uNo].classTeachers || typeof schoolAuthStore[uNo].classTeachers !== "object") {
                schoolAuthStore[uNo].classTeachers = {};
              }
              schoolAuthStore[uNo].classTeachers[cleanSid] = authPayload;
              window._activeSyncTargetUNo = uNo;
              safeSetStorage("CEOSVG_SCHOOL_AUTH", schoolAuthStore);
            }
          } catch (saErr) {}
        } catch (authErr) {
          console.warn("[v9.67 ClassTeacher Auth Sync]", authErr);
        }
      }
    }

    // If previous teacher was replaced, remove this section from their assignments
    if (prevSid && prevSid !== cleanSid && typeof buildFirebaseEndpoint === "function") {
      try {
        const prevPath = `ceosvg_live/class_teacher_auth/${encodeURIComponent(prevSid)}`;
        const rOld = await fetch(buildFirebaseEndpoint(prevPath));
        if (rOld && rOld.ok) {
          const oldObj = await rOld.json().catch(() => null);
          if (oldObj && Array.isArray(oldObj.assignments)) {
            const rem = oldObj.assignments.filter(a => !(String(a.uNo) === uNo && String(a.std) === String(stdStr) && String(a.secId) === String(secId)));
            oldObj.assignments = rem;
            if (rem.length > 0) {
              oldObj.uNo = rem[0].uNo; oldObj.std = rem[0].std; oldObj.secId = rem[0].secId;
            }
            await fetch(buildFirebaseEndpoint(prevPath), {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(rem.length > 0 ? oldObj : null)
            });
          }
        }
      } catch (e) {}
    }

    rec.updatedAt = nowIso;
    if (is12) {
      syncSchool12thClassMasterFromRecord(uNo, rec);
      const cm12 = getSchool12thClassMasterStore(uNo);
      if (cm12) cm12.updatedAt = nowIso;
    } else {
      syncSchoolClassMasterFromRecord(uNo, rec);
      const cm10 = getSchoolClassMasterStore(uNo);
      if (cm10) cm10.updatedAt = nowIso;
    }
    saveExamResultAnalysisStore();
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] assigned Class Teacher for ${stdStr}th Sec ${secId}`, uNo);
    }
    renderSchoolMidTermModule();
    if (typeof showToast === "function") {
      showToast(
        cleanSid
          ? `👑 ${stdStr}-ஆம் வகுப்பு பிரிவு ${secId} வகுப்பாசிரியராக ${sec.classTeacher.nameTa} இணைக்கப்பட்டு உள்நுழைவு உருவாக்கப்பட்டது!`
          : `ℹ️ பிரிவு ${secId} வகுப்பாசிரியர் நீக்கப்பட்டார்.`,
        "#16a34a"
      );
    }
  };

  // 3) Class Teacher Login Modal Open/Close/Submit
  window.openClassTeacherLoginModal = function() {
    const m = document.getElementById("classTeacherLoginModal");
    const err = document.getElementById("ctLoginErrorMsg");
    if (err) { err.style.display = "none"; err.textContent = ""; }
    const sel = document.getElementById("ctLoginSchoolSelect");
    if (sel && Array.isArray(masterSchools)) {
      const preVal = String(document.getElementById("schoolLoginSelect")?.value || sel.value || "").trim();
      const sorted = masterSchools.slice().sort((a, b) => Number(a.uNo || 0) - Number(b.uNo || 0));
      sel.innerHTML = `<option value="">-- தானாகக் கண்டறி (Auto-Detect School) --</option>` +
        sorted.map(s => `<option value="${escCt(s.uNo)}" ${String(s.uNo) === preVal ? "selected" : ""}>[${escCt(s.uNo)}] ${escCt(s.nameTa || s.nameEn || "")}</option>`).join("");
    }
    if (m) m.classList.add("open");
    setTimeout(() => { document.getElementById("ctLoginEmisInput")?.focus(); }, 80);
  };

  window.closeClassTeacherLoginModal = function() {
    document.getElementById("classTeacherLoginModal")?.classList.remove("open");
  };

  window.handleClassTeacherLoginSubmit = async function(evt) {
    if (evt && typeof evt.preventDefault === "function") evt.preventDefault();
    const emisId = String(document.getElementById("ctLoginEmisInput")?.value || "").trim();
    const pass = String(document.getElementById("ctLoginPassInput")?.value || "").trim();
    const errEl = document.getElementById("ctLoginErrorMsg");
    const btn = document.getElementById("ctLoginSubmitBtn");
    const showErr = (msg) => {
      if (errEl) { errEl.textContent = msg; errEl.style.display = "block"; }
    };
    if (!emisId || !pass) { showErr("⚠️ EMIS ID மற்றும் கடவுச்சொல் இரண்டையும் உள்ளிடவும்."); return; }

    if (btn) { btn.disabled = true; btn.textContent = "⏳ சரிபார்க்கப்படுகிறது..."; }
    try {
      // v11.14 Fix: Acquire Worker HMAC Bearer token BEFORE D1 class_teacher_auth lookup (prevents pre-login 401!)
      if (typeof window.refreshWorkerSessionTokenV88 === "function") {
        try { await window.refreshWorkerSessionTokenV88("school", "PRELOGIN", false); } catch (e) {}
      }
      const authPath = `ceosvg_live/class_teacher_auth/${encodeURIComponent(emisId)}`;
      const _nfCt = getNativeFetchForCtV962();
      const _fbCt = getDirectFbBaseForCtV962();
      let authRec = null;

      // Source 1 (v11.14 Fast-Path): Query Cloudflare D1 Primary FIRST (~80ms, zero locked-Firebase delay!)
      try {
        const resp = await fetch(buildFirebaseEndpoint(authPath));
        const jD1 = (resp && resp.ok) ? await resp.json().catch(() => null) : null;
        if (jD1 && typeof jD1 === "object" && jD1.passHash && jD1.uNo) authRec = jD1;
      } catch (e) {}

      // Helper: Self-heal class teacher auth record from a specific school's Result Analysis + EBS/EMIS data
      const trySelfHealFromSchoolUNo = async (candU) => {
        if (!candU) return null;
        let raPkt = null;
        try {
          const rRa = await _nfCt(`${_fbCt}/ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(candU)}.json`);
          if (rRa && rRa.ok) raPkt = await rRa.json().catch(() => null);
        } catch (e) {}
        if (!raPkt) {
          try {
            const rRa2 = await fetch(buildFirebaseEndpoint(`ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(candU)}`));
            if (rRa2 && rRa2.ok) raPkt = await rRa2.json().catch(() => null);
          } catch (e) {}
        }
        if (!raPkt || typeof raPkt !== "object") return null;

        const foundAssigns = [];
        const checkSecs = (secs, stdLabel) => {
          const arr = Array.isArray(secs) ? secs : Object.values(secs || {});
          arr.forEach(sec => {
            if (sec && sec.classTeacher && String(sec.classTeacher.staffId || "").trim() === emisId) {
              foundAssigns.push({ uNo: candU, std: stdLabel, secId: String(sec.secId || "A"), ctObj: sec.classTeacher });
            }
          });
        };
        if (raPkt.cm10 && raPkt.cm10.sections) checkSecs(raPkt.cm10.sections, "10");
        if (raPkt.cm12 && raPkt.cm12.sections) checkSecs(raPkt.cm12.sections, "12");
        if (foundAssigns.length === 0 && raPkt.terms && typeof raPkt.terms === "object") {
          Object.entries(raPkt.terms).forEach(([tk, tr]) => {
            if (tr && tr.sections) {
              const isTk12 = String(tk).startsWith("12_") || String(tk).includes("_12_") || String(tk).endsWith("_12");
              checkSecs(tr.sections, isTk12 ? "12" : "10");
            }
          });
        }
        if (foundAssigns.length === 0) return null;

        let mob = "", dob = "";
        try {
          const rExt = await _nfCt(`${_fbCt}/ceosvg_live/school_extra/${encodeURIComponent(candU)}.json`);
          if (rExt && rExt.ok) {
            const extObj = await rExt.json().catch(() => null);
            const prof = extObj && extObj.ebs2026 && extObj.ebs2026.staffProfiles && extObj.ebs2026.staffProfiles[emisId];
            if (prof) { mob = prof.verifiedMobile || prof.mobile || ""; dob = prof.dob || ""; }
            if ((!mob || !dob) && extObj && Array.isArray(extObj.staff)) {
              const stRow = extObj.staff.find(x => String(x && (x.id || x.staffId) || "").trim() === emisId);
              if (stRow) { mob = mob || stRow.verifiedMobile || stRow.mobile || ""; dob = dob || stRow.dob || ""; }
            }
          }
        } catch (e) {}
        if (!mob || !dob) {
          try {
            const rEm = await _nfCt(`${_fbCt}/ceosvg_live/static_master/emis_staff_by_uno/${encodeURIComponent(candU)}.json`);
            if (rEm && rEm.ok) {
              const emRows = await rEm.json().catch(() => null);
              if (Array.isArray(emRows)) {
                const emMatch = emRows.find(r => Array.isArray(r) && String(r[1] || "").trim() === emisId);
                if (emMatch) {
                  dob = dob || String(emMatch[6] || "");
                  mob = mob || String(emMatch[11] || emMatch[10] || "");
                }
              }
            }
          } catch (e) {}
        }
        const f4 = extractFirst4MobileDigits(mob);
        const byr = extract4DigitBirthYear(dob);
        if (!f4 || !byr) {
          return { _missingCreds: true, uNo: candU, hasMob: Boolean(f4), hasDob: Boolean(byr) };
        }
        const healedHash = computeCtPassHash(emisId, `${f4}@${byr}`);
        const firstA = foundAssigns[0];
        const schM = (masterSchools || []).find(s => String(s.uNo) === candU) || {};
        const rec = {
          emisId: emisId,
          nameTa: (firstA.ctObj && firstA.ctObj.nameTa) || emisId,
          nameEn: (firstA.ctObj && firstA.ctObj.nameEn) || "",
          desig: (firstA.ctObj && firstA.ctObj.desig) || "",
          uNo: candU,
          std: firstA.std,
          secId: firstA.secId,
          assignments: foundAssigns.map(a => ({ uNo: a.uNo, std: a.std, secId: a.secId, schoolNameTa: schM.nameTa || "", schoolNameEn: schM.nameEn || "" })),
          passHash: healedHash,
          updatedAt: new Date().toISOString()
        };
        _nfCt(`${_fbCt}/${authPath}.json`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rec)
        }).catch(() => {});
        return rec;
      };

      // Source 3 & 4: Check explicitly selected school(s) first (Modal dropdown, Main login dropdown, or 3-digit prefix)
      if (!authRec) {
        const candUNos = new Set();
        try {
          const modalSelVal = String(document.getElementById("ctLoginSchoolSelect")?.value || "").trim();
          if (modalSelVal) candUNos.add(modalSelVal);
          const selVal = String(document.getElementById("schoolLoginSelect")?.value || "").trim();
          if (selVal) candUNos.add(selVal);
          const srchVal = String(document.getElementById("schoolLoginSearchInput")?.value || "").trim();
          const mU = srchVal.match(/\b(\d{3})\b/);
          if (mU) candUNos.add(mU[1]);
        } catch (e) {}
        if (/^\d{3,}/.test(emisId) && Array.isArray(masterSchools)) {
          const pref3 = emisId.slice(0, 3);
          if (masterSchools.some(s => String(s && s.uNo) === pref3)) candUNos.add(pref3);
        }

        for (const candU of candUNos) {
          if (authRec) break;
          // Source 3: school_auth/{candU}.classTeachers[emisId]
          try {
            const rSa = await _nfCt(`${_fbCt}/ceosvg_live/school_auth/${encodeURIComponent(candU)}.json`);
            if (rSa && rSa.ok) {
              const saObj = await rSa.json().catch(() => null);
              const ctRec = saObj && saObj.classTeachers && saObj.classTeachers[emisId];
              if (ctRec && ctRec.passHash && ctRec.uNo) {
                authRec = ctRec;
                break;
              }
            }
          } catch (e) {}

          // Source 4: Live self-heal directly from exam_result_analysis_by_uno/{candU} + school_extra/{candU}
          try {
            const rRa = await _nfCt(`${_fbCt}/ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(candU)}.json`);
            if (rRa && rRa.ok) {
              const raPkt = await rRa.json().catch(() => null);
              if (raPkt && typeof raPkt === "object") {
                const foundAssigns = [];
                const checkSecs = (secs, stdLabel) => {
                  const arr = Array.isArray(secs) ? secs : Object.values(secs || {});
                  arr.forEach(sec => {
                    if (sec && sec.classTeacher && String(sec.classTeacher.staffId || "").trim() === emisId) {
                      foundAssigns.push({ uNo: candU, std: stdLabel, secId: String(sec.secId || "A"), ctObj: sec.classTeacher });
                    }
                  });
                };
                if (raPkt.cm10 && raPkt.cm10.sections) checkSecs(raPkt.cm10.sections, "10");
                if (raPkt.cm12 && raPkt.cm12.sections) checkSecs(raPkt.cm12.sections, "12");
                if (foundAssigns.length === 0 && raPkt.terms && typeof raPkt.terms === "object") {
                  Object.entries(raPkt.terms).forEach(([tk, tr]) => {
                    if (tr && tr.sections) {
                      const isTk12 = String(tk).startsWith("12_") || String(tk).includes("_12_") || String(tk).endsWith("_12");
                      checkSecs(tr.sections, isTk12 ? "12" : "10");
                    }
                  });
                }
                if (foundAssigns.length > 0) {
                  // Fetch mobile & DOB from school_extra/{candU} + emis_staff_by_uno/{candU} to verify & heal auth node
                  let mob = "", dob = "";
                  try {
                    const rExt = await _nfCt(`${_fbCt}/ceosvg_live/school_extra/${encodeURIComponent(candU)}.json`);
                    if (rExt && rExt.ok) {
                      const extObj = await rExt.json().catch(() => null);
                      const prof = extObj && extObj.ebs2026 && extObj.ebs2026.staffProfiles && extObj.ebs2026.staffProfiles[emisId];
                      if (prof) {
                        mob = prof.verifiedMobile || prof.mobile || "";
                        dob = prof.dob || "";
                      }
                      if ((!mob || !dob) && extObj && Array.isArray(extObj.staff)) {
                        const stRow = extObj.staff.find(x => String(x && (x.id || x.staffId) || "").trim() === emisId);
                        if (stRow) { mob = mob || stRow.verifiedMobile || stRow.mobile || ""; dob = dob || stRow.dob || ""; }
                      }
                    }
                  } catch (e) {}
                  if (!mob || !dob) {
                    try {
                      const rEm = await _nfCt(`${_fbCt}/ceosvg_live/static_master/emis_staff_by_uno/${encodeURIComponent(candU)}.json`);
                      if (rEm && rEm.ok) {
                        const emRows = await rEm.json().catch(() => null);
                        if (Array.isArray(emRows)) {
                          const emMatch = emRows.find(r => Array.isArray(r) && String(r[1] || "").trim() === emisId);
                          if (emMatch) {
                            dob = dob || String(emMatch[6] || "");
                            mob = mob || String(emMatch[11] || emMatch[10] || "");
                          }
                        }
                      }
                    } catch (e) {}
                  }
                  const f4 = extractFirst4MobileDigits(mob);
                  const byr = extract4DigitBirthYear(dob);
                  if (f4 && byr) {
                    const healedHash = computeCtPassHash(emisId, `${f4}@${byr}`);
                    const firstA = foundAssigns[0];
                    const schM = (masterSchools || []).find(s => String(s.uNo) === candU) || {};
                    authRec = {
                      emisId: emisId,
                      nameTa: (firstA.ctObj && firstA.ctObj.nameTa) || emisId,
                      nameEn: (firstA.ctObj && firstA.ctObj.nameEn) || "",
                      desig: (firstA.ctObj && firstA.ctObj.desig) || "",
                      uNo: candU,
                      std: firstA.std,
                      secId: firstA.secId,
                      assignments: foundAssigns.map(a => ({ uNo: a.uNo, std: a.std, secId: a.secId, schoolNameTa: schM.nameTa || "", schoolNameEn: schM.nameEn || "" })),
                      passHash: healedHash,
                      updatedAt: new Date().toISOString()
                    };
                    // Backfill Firebase class_teacher_auth/{emisId} silently so next login is instant
                    _nfCt(`${_fbCt}/${authPath}.json`, {
                      method: "PUT",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify(authRec)
                    }).catch(() => {});
                  } else {
                    showErr(`⚠️ பள்ளி [${candU}] Class Master-இல் வகுப்பாசிரியர் மேப்பிங் உள்ளது; ஆனால் WhatsApp எண் (${f4 ? "உள்ளது" : "இல்லை"}) அல்லது பிறந்த தேதி (${byr ? "உள்ளது" : "இல்லை"}) EBS சுயவிவரத்தில் முழுமையாக இல்லை.`);
                    return;
                  }
                }
              }
            }
          } catch (e) {}
        }
      }

      // Source 5 (v9.67 Fix): Scan district-wide school_auth map for ANY real 8-digit EMIS ID (works without knowing uNo prefix!)
      if (!authRec) {
        const scanSchoolAuthMap = (saMap) => {
          if (!saMap || typeof saMap !== "object") return null;
          for (const [uKey, saObj] of Object.entries(saMap)) {
            if (!saObj || typeof saObj !== "object" || !saObj.classTeachers) continue;
            const ctRec = saObj.classTeachers[emisId];
            if (ctRec && ctRec.passHash && (ctRec.uNo || uKey)) {
              if (!ctRec.uNo) ctRec.uNo = String(uKey);
              return ctRec;
            }
          }
          return null;
        };
        try {
          if (typeof schoolAuthStore === "object" && schoolAuthStore) {
            authRec = scanSchoolAuthMap(schoolAuthStore);
          }
        } catch (e) {}
        if (!authRec) {
          try {
            const rAllSa = await _nfCt(`${_fbCt}/ceosvg_live/school_auth.json`);
            if (rAllSa && rAllSa.ok) {
              const allSa = await rAllSa.json().catch(() => null);
              authRec = scanSchoolAuthMap(allSa);
            }
          } catch (e) {}
        }
        if (!authRec) {
          try {
            const rAllSa2 = await fetch(buildFirebaseEndpoint("ceosvg_live/school_auth"));
            if (rAllSa2 && rAllSa2.ok) {
              const allSa2 = await rAllSa2.json().catch(() => null);
              authRec = scanSchoolAuthMap(allSa2);
            }
          } catch (e) {}
        }
        if (authRec && authRec.passHash && authRec.uNo) {
          _nfCt(`${_fbCt}/${authPath}.json`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(authRec)
          }).catch(() => {});
        }
      }

      // Source 6 (v9.67 Fix): If still not found (e.g. mapped before v9.67), scan exam_result_analysis_by_uno keys & locate teacher!
      if (!authRec) {
        try {
          const rRaKeys = await _nfCt(`${_fbCt}/ceosvg_live/exam_result_analysis_by_uno.json?shallow=true`);
          if (rRaKeys && rRaKeys.ok) {
            const keysObj = await rRaKeys.json().catch(() => null);
            const allRaUNos = (keysObj && typeof keysObj === "object") ? Object.keys(keysObj) : [];
            // Scan in parallel batches of 12 schools
            for (let bi = 0; bi < allRaUNos.length && !authRec; bi += 12) {
              const batch = allRaUNos.slice(bi, bi + 12);
              const results = await Promise.all(batch.map(u => trySelfHealFromSchoolUNo(u).catch(() => null)));
              for (const res of results) {
                if (res && res._missingCreds) {
                  showErr(`⚠️ பள்ளி [${res.uNo}] Class Master-இல் வகுப்பாசிரியர் மேப்பிங் உள்ளது; ஆனால் WhatsApp எண் (${res.hasMob ? "உள்ளது" : "இல்லை"}) அல்லது பிறந்த தேதி (${res.hasDob ? "உள்ளது" : "இல்லை"}) EBS சுயவிவரத்தில் முழுமையாக இல்லை.`);
                  return;
                }
                if (res && res.passHash && res.uNo) {
                  authRec = res;
                  break;
                }
              }
            }
          }
        } catch (e) {}
      }

      if (!authRec || !authRec.passHash || !authRec.uNo) {
        showErr("❌ இந்த EMIS ID-க்கு வகுப்பாசிரியர் (Class Teacher) மேப்பிங் இல்லை. உங்கள் பள்ளியைத் தேர்ந்தெடுத்து முயற்சிக்கவும் அல்லது Class Master-இல் வகுப்பாசிரியராக இணைக்கப்பட்டுள்ளதா எனச் சரிபார்க்கவும்.");
        return;
      }
      const enteredHash = computeCtPassHash(emisId, pass);
      if (enteredHash !== authRec.passHash) {
        // v9.67: Re-verify against live EBS/EMIS mobile & DOB in case teacher updated WhatsApp/DOB after mapping!
        let liveHealed = null;
        try { liveHealed = await trySelfHealFromSchoolUNo(String(authRec.uNo)); } catch (e) {}
        if (liveHealed && liveHealed.passHash && enteredHash === liveHealed.passHash) {
          authRec = liveHealed;
        } else {
          showErr("❌ தவறான கடவுச்சொல்! வடிவம்: WhatsApp முதல் 4 இலக்கங்கள் + @ + பிறந்த ஆண்டு 4 இலக்கங்கள் (எ.கா: 9626@1980).");
          return;
        }
      }

      const primaryAssign = (Array.isArray(authRec.assignments) && authRec.assignments.length > 0)
        ? authRec.assignments[0]
        : { uNo: authRec.uNo, std: authRec.std, secId: authRec.secId };

      const schObj = (masterSchools || []).find(s => String(s.uNo) === String(primaryAssign.uNo));
      if (!schObj) {
        showErr("❌ பள்ளி விவரம் காணப்படவில்லை.");
        return;
      }

      const _ctAssignsV1154 = Array.isArray(authRec.assignments) && authRec.assignments.length > 0 ? authRec.assignments : [primaryAssign];
      const _ctStdV1154 = String(primaryAssign.std || "10");
      const _ctSecV1154 = String(primaryAssign.secId || "A");
      const _allowedSecsV1154 = Array.from(new Set(
        _ctAssignsV1154
          .filter(a => a && String(a.std || _ctStdV1154) === _ctStdV1154)
          .map(a => String(a.secId || a.sectionId || "").trim())
          .filter(Boolean)
      ));
      if (_ctSecV1154 && !_allowedSecsV1154.includes(_ctSecV1154)) _allowedSecsV1154.push(_ctSecV1154);
      const ctSession = {
        emisId: emisId,
        nameTa: authRec.nameTa || authRec.nameEn || emisId,
        nameEn: authRec.nameEn || "",
        desig: authRec.desig || "",
        uNo: String(primaryAssign.uNo),
        std: _ctStdV1154,
        secId: _ctSecV1154,
        assignments: _ctAssignsV1154,
        allowedSecIds: _allowedSecsV1154
      };
      window.activeClassTeacherSession = ctSession;
      try { sessionStorage.setItem(CT_SESSION_KEY, JSON.stringify(ctSession)); } catch (e) {}

      // v11.14 Ultra-Fast Direct Class Teacher Login:
      // 1) Activate class-teacher-mode BEFORE loginAsSchool so full School Portal NEVER flashes!
      // 2) Fetch ONLY lightweight exam_result_analysis_by_uno/{uNo} from Cloudflare D1 (skip heavy EBS/EMIS pull)!
      document.body.classList.add("class-teacher-mode");
      _activeResultAnalysisStd = String(ctSession.std || "10");
      _raStepStdChosen = true;
      _raSelectedSecId = String(ctSession.secId || "A");
      if (typeof _mtStuFilterSec !== "undefined") _mtStuFilterSec = String(ctSession.secId || "A");
      window._mtStuFilterSec = String(ctSession.secId || "A");
      _activeMidTermMainSection = "MARK_ENTRY";
      _activeMarkEntrySubView = "STU_MARKS";

      if (typeof window.refreshWorkerSessionTokenV88 === "function") {
        try { await window.refreshWorkerSessionTokenV88("school", ctSession.uNo, false); } catch (e) {}
      }
      // Pull ONLY this school's Result Analysis node (~20-40 KB from D1) in ~150ms
      try {
        const raResp = await fetch(buildFirebaseEndpoint(`ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(ctSession.uNo)}`));
        if (raResp && raResp.ok) {
          const raPkt = await raResp.json().catch(() => null);
          if (raPkt && typeof raPkt === "object" && typeof deepMergeExamResultAnalysisStore === "function") {
            const curRa = (typeof getExamResultAnalysisStore === "function" ? getExamResultAnalysisStore() : null) || {};
            const byUnoObj = {};
            byUnoObj[ctSession.uNo] = raPkt;
            const mergedRa = deepMergeExamResultAnalysisStore(curRa, null, byUnoObj);
            if (typeof _examResultAnalysisStoreCache !== "undefined") _examResultAnalysisStoreCache = mergedRa;
            if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", mergedRa, true);
          }
        }
      } catch (_ctRaErr) {}

      window.closeClassTeacherLoginModal();
      // Set activeSchoolSession & switch straight to viewSchool -> midTerm without heavy school home rendering
      if (typeof activeSchoolSession !== "undefined") activeSchoolSession = schObj;
      if (typeof switchMainView === "function") switchMainView("viewSchool");
      window.enterClassTeacherRestrictedWorkspace(ctSession);
    } catch (e) {
      showErr("❌ உள்நுழைவுப் பிழை: இணைய இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.");
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🔓 வகுப்பாசிரியர் முகப்பில் உள்நுழைக"; }
    }
  };

  window.enterClassTeacherRestrictedWorkspace = function(ct) {
    if (!ct) return;
    const _stdCur = String(ct.std || "10");
    const _secCur = String(ct.secId || "A").trim();
    const _derivedAllowed = Array.from(new Set(
      (Array.isArray(ct.assignments) ? ct.assignments : [])
        .filter(a => a && String(a.std || _stdCur) === _stdCur)
        .map(a => String(a.secId || a.sectionId || "").trim())
        .filter(Boolean)
    ));
    if (_secCur && !_derivedAllowed.includes(_secCur)) _derivedAllowed.push(_secCur);
    ct.allowedSecIds = _derivedAllowed;
    window.activeClassTeacherSession = ct;
    document.body.classList.add("class-teacher-mode");

    // Lock standard & section strictly to assigned Class Teacher section (v11.14)
    _activeResultAnalysisStd = String(ct.std || "10");
    _raStepStdChosen = true;
    _raSelectedSecId = String(ct.secId || "A");
    if (typeof _mtStuFilterSec !== "undefined") _mtStuFilterSec = String(ct.secId || "A");
    window._mtStuFilterSec = String(ct.secId || "A");

    if (typeof switchSchoolTab === "function") switchSchoolTab("midTerm");
    if (typeof onRaSelectMainMode === "function") onRaSelectMainMode("MARK_ENTRY");

    // Inject Class Teacher Workspace Banner at top of Result Analysis
    let banner = document.getElementById("ctRestrictedWorkspaceBanner");
    const host = document.getElementById("raDedicatedClassHeaderBar")?.parentElement || document.getElementById("schoolTabMidTerm");
    if (host) {
      if (!banner) {
        banner = document.createElement("div");
        banner.id = "ctRestrictedWorkspaceBanner";
        host.insertBefore(banner, host.firstChild);
      }
      const assignSwitchHtml = (Array.isArray(ct.assignments) && ct.assignments.length > 1)
        ? `<select onchange="window.switchClassTeacherAssignment(this.value)" style="padding:4px 8px; border-radius:6px; font-weight:800; font-size:0.78rem; border:1px solid #86efac; background:#fff; color:#14532d;">
            ${ct.assignments.map((a, idx) => `<option value="${idx}" ${(String(a.std)===String(ct.std) && String(a.secId)===String(ct.secId)) ? "selected" : ""}>${escCt(a.std)}-ஆம் வகுப்பு • பிரிவு ${escCt(a.secId)}</option>`).join("")}
          </select>`
        : "";
      banner.style.cssText = "display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; background:linear-gradient(135deg,#14532d,#166534); color:#fff; padding:10px 16px; border-radius:10px; margin-bottom:12px; border-bottom:3px solid #f59e0b;";
      banner.innerHTML = `
        <div>
          <div style="font-size:0.95rem; font-weight:900;">👑 வகுப்பாசிரியர் முகப்பு: ${escCt(ct.nameTa)} <span style="font-size:0.78rem; color:#fde68a;">(EMIS: ${escCt(ct.emisId)})</span></div>
          <div style="font-size:0.78rem; color:#dcfce7;">அனுமதிக்கப்பட்ட வகுப்பு: <strong>${escCt(ct.std)}-ஆம் வகுப்பு — பிரிவு ${escCt(ct.secId)}</strong> | மதிப்பெண் பதிவு, வகுப்பு மதிப்பெண் பதிவேடு &amp; மாணவர் முன்னேற்ற அறிக்கை மட்டும்</div>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          ${assignSwitchHtml}
          <button type="button" class="btn btn-sm" onclick="switchMarkEntrySubView('CLASS_MARK_REG')" style="background:#f59e0b; color:#1e293b; border:none; font-weight:900; padding:5px 11px; border-radius:7px;">📋 Class Mark Register (மதிப்பெண் பதிவேடு)</button>
          <button type="button" class="btn btn-sm" onclick="switchMarkEntrySubView('PROGRESS_REPORT')" style="background:#fff; color:#14532d; border:none; font-weight:900; padding:5px 11px; border-radius:7px;">🎓 Progress Report</button>
          <button type="button" class="btn btn-sm" onclick="window.logoutClassTeacher()" style="background:#dc2626; color:#fff; border:none; font-weight:900; padding:5px 11px; border-radius:7px;">🚪 Logout</button>
        </div>`;
    }

    // v11.14: Strictly lock section selector pills (_mtStuFilterSec & onRaSelectSection) to ONLY assigned section(s)
    const enforceCtSectionLock = () => {
      const curCt = window.activeClassTeacherSession;
      if (!curCt) return;
      const allowedSecs = new Set(
        (Array.isArray(curCt.assignments) && curCt.assignments.length > 0)
          ? curCt.assignments.filter(a => String(a.std) === String(curCt.std)).map(a => String(a.secId))
          : [String(curCt.secId)]
      );
      document.querySelectorAll("button[onclick*='_mtStuFilterSec'], button[onclick*='onRaSelectSection']").forEach(b => {
        const oc = String(b.getAttribute("onclick") || "");
        const mSec = oc.match(/['"]([^'"]+)['"]/);
        const btnSec = mSec ? mSec[1] : "";
        if (!btnSec || btnSec === "ALL" || btnSec === "ALL_EXPLICIT" || !allowedSecs.has(btnSec)) {
          b.style.display = "none";
        }
      });
      // v11.14: Also restrict top Section dropdown (.mt-sec-select-v1009) to ONLY assigned section(s) for Class Teacher
      document.querySelectorAll('select.mt-sec-select-v1009').forEach(sel => {
        Array.from(sel.options || []).forEach(opt => {
          const ov = String(opt.value || "").trim();
          if (!allowedSecs.has(ov)) { opt.style.display = "none"; opt.disabled = true; }
        });
        if (allowedSecs.size === 1) sel.value = String(curCt.secId || "");
      });
      // Disable Section dropdown inside student rows so Class Teacher cannot reassign students to other sections
      document.querySelectorAll('tr[id^="mtStuRow_"] select[onchange*="section"], tr[id^="mtStuRow_"] select[onchange*="moveMidTermStudentToSection"]').forEach(sel => {
        sel.disabled = true;
      });
    };
    window.__enforceCtSectionLockV977 = enforceCtSectionLock;
    setTimeout(enforceCtSectionLock, 120);
    setTimeout(enforceCtSectionLock, 400);
  };

  window.switchClassTeacherAssignment = function(idxStr) {
    const ct = window.activeClassTeacherSession;
    if (!ct || !Array.isArray(ct.assignments)) return;
    const target = ct.assignments[Number(idxStr)];
    if (!target) return;
    ct.std = String(target.std);
    ct.secId = String(target.secId);
    const _swAllowed = Array.from(new Set(
      ct.assignments
        .filter(a => a && String(a.std) === ct.std)
        .map(a => String(a.secId || a.sectionId || "").trim())
        .filter(Boolean)
    ));
    if (ct.secId && !_swAllowed.includes(ct.secId)) _swAllowed.push(ct.secId);
    ct.allowedSecIds = _swAllowed;
    try { sessionStorage.setItem(CT_SESSION_KEY, JSON.stringify(ct)); } catch (e) {}
    window.enterClassTeacherRestrictedWorkspace(ct);
  };

  window.logoutClassTeacher = function() {
    window.activeClassTeacherSession = null;
    try { sessionStorage.removeItem(CT_SESSION_KEY); } catch (e) {}
    document.body.classList.remove("class-teacher-mode");
    document.getElementById("ctRestrictedWorkspaceBanner")?.remove();
    if (typeof logoutSchool === "function") logoutSchool();
  };

  // Restore Class Teacher mode on page reload if active
  window.addEventListener("load", function() {
    setTimeout(() => {
      try {
        const raw = sessionStorage.getItem(CT_SESSION_KEY);
        if (raw) {
          const ct = JSON.parse(raw);
          if (ct && ct.emisId && ct.uNo) {
            window.enterClassTeacherRestrictedWorkspace(ct);
          }
        }
      } catch (e) {}
    }, 900);
  });

  // Also ensure section pills stay locked after every renderSchoolMidTermModule when in Class Teacher mode
  if (typeof window.renderSchoolMidTermModule === "function") {
    const _origRenderRaV955 = window.renderSchoolMidTermModule;
    window.renderSchoolMidTermModule = function() {
      const ct = window.activeClassTeacherSession;
      if (ct) {
        _activeResultAnalysisStd = String(ct.std || "10");
        _raStepStdChosen = true;
        _raSelectedSecId = String(ct.secId || "A");
        const allowedSecs = new Set(
          (Array.isArray(ct.assignments) && ct.assignments.length > 0)
            ? ct.assignments.filter(a => String(a.std) === String(ct.std)).map(a => String(a.secId))
            : [String(ct.secId)]
        );
        if (typeof _mtStuFilterSec === "undefined" || !allowedSecs.has(String(_mtStuFilterSec))) {
          _mtStuFilterSec = String(ct.secId || "A");
        }
      }
      const res = _origRenderRaV955.apply(this, arguments);
      if (ct && typeof window.__enforceCtSectionLockV977 === "function") {
        setTimeout(window.__enforceCtSectionLockV977, 50);
        setTimeout(window.__enforceCtSectionLockV977, 250);
      }
      return res;
    };
  }

  // 4A) Inline Class Mark Register Tab Renderer (with PDF A4 & Excel .xlsx download right inside the tab!)
  window.renderInlineClassMarkRegisterPane = function(calcArg) {
    const pane = document.getElementById("mtSubPaneClassMarkReg");
    if (!pane || !activeSchoolSession) return;
    const uNo = String(activeSchoolSession.uNo);
    const is12 = String(_activeResultAnalysisStd || "10") === "12";
    const termKey = _activeMidTermTermKey || "2026_QUARTERLY";
    const calc = calcArg || (is12
      ? computeSchool12thResultAnalysis(uNo, termKey)
      : computeSchoolExamResultAnalysis(uNo, termKey, "10"));
    if (!calc || !calc.rec) {
      pane.innerHTML = `<div style="padding:18px; text-align:center; color:#64748b; font-weight:700;">மதிப்பெண் தரவுகள் எதுவும் இல்லை.</div>`;
      return;
    }

    const ct = window.activeClassTeacherSession;
    const sections = Array.isArray(calc.rec.sections) ? calc.rec.sections : [];
    const targetSecId = String((ct && ct.secId) || _raSelectedSecId || (sections[0] && sections[0].secId) || "A");
    const secObj = sections.find(s => String(s.secId) === targetSecId) || {};
    const ctName = (secObj.classTeacher && (secObj.classTeacher.nameTa || secObj.classTeacher.nameEn)) || (ct && ct.nameTa) || "-";
    const termTitle = (calc.termMeta && (calc.termMeta.reportHeaderTa || calc.termMeta.shortName)) || termKey;

    const secPickerHtml = (!ct && sections.length > 1)
      ? `<select onchange="_raSelectedSecId=this.value; window.renderInlineClassMarkRegisterPane();" style="padding:5px 10px; border-radius:7px; border:1.5px solid #0f766e; font-weight:800; font-size:0.80rem; color:#0f294a; background:#fff;">
          ${sections.map(s => `<option value="${escCt(s.secId)}" ${String(s.secId) === targetSecId ? "selected" : ""}>பிரிவு ${escCt(s.secId)}</option>`).join("")}
        </select>`
      : "";

    // v11.14: Render exact PDF-identical Class Mark Register (Header, Roll/Reg.No, Rank, Abstract சுருக்கம் & Signature Footer)
    const pdfView = (typeof window.__ceosvgBuildInlineMarkRegisterHtmlV996 === "function")
      ? window.__ceosvgBuildInlineMarkRegisterHtmlV996(targetSecId)
      : null;

    const bodyHtml = (pdfView && pdfView.html)
      ? `<div style="background:#f1f5f9; border:1px solid #cbd5e1; border-radius:8px; padding:14px 10px; overflow-x:auto;">
           <div style="width:780px; min-width:740px; max-width:100%; margin:0 auto; background:#ffffff; border:1px solid #cbd5e1; border-radius:6px; box-shadow:0 3px 12px rgba(15,41,74,0.10); overflow:hidden;">
             ${pdfView.html}
           </div>
         </div>`
      : `<div style="padding:20px; text-align:center; color:#64748b; font-weight:700;">பிரிவு ${escCt(targetSecId)}-இல் மாணவர் பதிவுகள் இல்லை.</div>`;

    pane.innerHTML = `
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-top:4px solid #0f766e; border-radius:10px; padding:14px;">
        <div style="display:flex; justify-content:flex-end; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px; padding-bottom:8px; border-bottom:1px solid #e2e8f0;">
          <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
            ${secPickerHtml}
            <button type="button" class="btn btn-primary btn-sm" onclick="window.downloadSchoolMarkRegisterPdfPortrait(this)" style="background:#6d28d9; border-color:#5b21b6; color:#fff; font-weight:900; padding:6px 12px;">
              📄 Mark Register PDF (A4)
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.exportSchoolMarkRegisterExcel()" style="background:#ecfdf5; color:#047857; border:1.5px solid #34d399; font-weight:900; padding:6px 12px;">
              📗 Mark Register Excel (.xlsx)
            </button>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.printOrDownloadClassMarkRegister()" style="background:#f8fafc; color:#0f294a; border:1.5px solid #94a3b8; font-weight:900; padding:6px 12px;">
              🖨️ அச்சிடுக (Print)
            </button>
          </div>
        </div>
        ${bodyHtml}
      </div>`;
  };

  // 4) Dedicated Class Mark Register (வகுப்பு மதிப்பெண் பதிவேடு) Print / PDF Generator
  window.printOrDownloadClassMarkRegister = function() {
    if (!activeSchoolSession) return;
    const uNo = String(activeSchoolSession.uNo);
    const is12 = String(_activeResultAnalysisStd || "10") === "12";
    const termKey = _activeMidTermTermKey || "2026_QUARTERLY";
    const calc = is12
      ? computeSchool12thResultAnalysis(uNo, termKey)
      : computeSchoolExamResultAnalysis(uNo, termKey, "10");
    if (!calc || !calc.rec) return;

    const ct = window.activeClassTeacherSession;
    const targetSecId = String((ct && ct.secId) || _raSelectedSecId || (calc.rec.sections && calc.rec.sections[0] && calc.rec.sections[0].secId) || "A");
    const secObj = (calc.rec.sections || []).find(s => String(s.secId) === targetSecId) || {};
    const stuList = (calc.evaluatedStudents || []).filter(st => String(st.section || "") === targetSecId);

    if (stuList.length === 0) {
      if (typeof showToast === "function") showToast(`⚠️ பிரிவு ${targetSecId}-இல் மாணவர்கள் எவரும் இல்லை.`, "#f59e0b");
      return;
    }

    const subKeys = is12
      ? (typeof get12thSection6Subjects === "function" ? get12thSection6Subjects(secObj) : ["LANG", "ENG", "PHY", "CHE", "BIO", "MAT"])
      : ["TAMIL", "ENGLISH", "MATHS", "SCIENCE", "SOCIAL"];
    const subHeaders = subKeys.map(sk => {
      if (is12 && typeof HSC12_SUBJECT_MAP === "object" && HSC12_SUBJECT_MAP[sk]) {
        return String(HSC12_SUBJECT_MAP[sk].shortEn || sk).replace(/\n/g, " ");
      }
      const m10 = { TAMIL: "Tamil", ENGLISH: "English", MATHS: "Maths", SCIENCE: "Science", SOCIAL: "Social" };
      return m10[sk] || sk;
    });

    let passCnt = 0, appCnt = 0;
    const rowsHtml = stuList.map((st, idx) => {
      const isApp = st.status !== "LA" && st.status !== "AB";
      if (isApp) appCnt++;
      if (st.resultType === "PASS") passCnt++;
      const m = st.marks || {};
      const markCells = subKeys.map(sk => {
        const v = String(m[sk] == null ? "" : m[sk]).trim();
        const num = Number(v);
        const failStyle = (v === "AB" || (v !== "" && !isNaN(num) && num < 35)) ? "color:#dc2626; font-weight:900; background:#fef2f2;" : "color:#0f172a; font-weight:700;";
        return `<td style="border:1px solid #334155; padding:4px 5px; text-align:center; ${failStyle}">${escCt(v || "-")}</td>`;
      }).join("");
      const totVal = is12 ? (st.total600 || 0) : (st.total500 || 0);
      const resLabel = st.status === "LA" ? "LA" : (st.status === "AB" ? "AB" : (st.status === "HB" ? "HB" : (st.resultType === "PASS" ? "PASS" : "FAIL")));
      const resColor = resLabel === "PASS" ? "#15803d" : "#dc2626";
      return `
        <tr>
          <td style="border:1px solid #334155; padding:4px; text-align:center;">${idx + 1}</td>
          <td style="border:1px solid #334155; padding:4px 6px; text-align:left; font-weight:700;">${escCt(st.nameTa || st.nameEn || st.name || "")}</td>
          <td style="border:1px solid #334155; padding:4px; text-align:center;">${escCt(st.gender === "Female" ? "F" : "M")}</td>
          ${markCells}
          <td style="border:1px solid #334155; padding:4px; text-align:center; font-weight:900; background:#f8fafc;">${isApp ? totVal : "-"}</td>
          <td style="border:1px solid #334155; padding:4px; text-align:center; font-weight:900; color:${resColor};">${resLabel}</td>
        </tr>`;
    }).join("");

    const passPct = appCnt > 0 ? ((passCnt / appCnt) * 100).toFixed(2) : "0.00";
    const ctName = (secObj.classTeacher && (secObj.classTeacher.nameTa || secObj.classTeacher.nameEn)) || (ct && ct.nameTa) || "-";
    const termTitle = (calc.termMeta && (calc.termMeta.reportHeaderTa || calc.termMeta.shortName)) || termKey;

    const w = window.open("", "_blank");
    if (!w) {
      if (typeof showToast === "function") showToast("⚠️ Pop-up அனுமதியை இயக்கி மீண்டும் அழுத்தவும்.", "#f59e0b");
      return;
    }
    w.document.write(`<!DOCTYPE html><html lang="ta"><head><meta charset="utf-8"><title>Class Mark Register — ${escCt(uNo)} (${escCt(is12 ? "12th" : "10th")} Sec ${escCt(targetSecId)})</title>
      <style>
        @page { size: A4 landscape; margin: 10mm; }
        body { font-family: 'Noto Sans Tamil', 'Segoe UI', Arial, sans-serif; color:#0f172a; margin:0; padding:10px; font-size:12px; }
        table { width:100%; border-collapse:collapse; margin-top:8px; }
        th { border:1px solid #0f294a; background:#e2e8f0; padding:5px 4px; font-weight:900; font-size:11.5px; }
        @media print { .no-print { display:none !important; } }
      </style></head><body>
      <div class="no-print" style="margin-bottom:10px; text-align:right;">
        <button onclick="window.print()" style="background:#0f766e; color:#fff; border:none; padding:7px 16px; border-radius:6px; font-weight:900; cursor:pointer;">🖨️ அச்சிடுக / PDF சேமிக்கவும்</button>
      </div>
      <div style="text-align:center; border:2px solid #0f294a; padding:8px; background:#f8fafc;">
        <div style="font-size:15px; font-weight:900; color:#0f294a;">[${escCt(uNo)}] ${escCt(activeSchoolSession.nameTa || activeSchoolSession.nameEn)}</div>
        <div style="font-size:13px; font-weight:800; color:#1e3a8a; margin-top:2px;">வகுப்பு மதிப்பெண் பதிவேடு (CLASS MARK REGISTER) — ${escCt(is12 ? "12-ஆம் வகுப்பு" : "10-ஆம் வகுப்பு")} • பிரிவு ${escCt(targetSecId)} | ${escCt(termTitle)}</div>
        <div style="font-size:11.5px; font-weight:700; color:#334155; margin-top:3px;">வகுப்பாசிரியர்: <strong>${escCt(ctName)}</strong> | மொத்தம்: <strong>${stuList.length}</strong> | தேர்வெழுதியோர்: <strong>${appCnt}</strong> | தேர்ச்சி: <strong style="color:#15803d;">${passCnt} (${passPct}%)</strong></div>
      </div>
      <table>
        <thead><tr>
          <th style="width:36px;">வ.எண்</th>
          <th style="text-align:left;">மாணவர் பெயர்</th>
          <th style="width:34px;">பால்</th>
          ${subHeaders.map(h => `<th>${escCt(h)}</th>`).join("")}
          <th style="width:54px;">மொத்தம்</th>
          <th style="width:52px;">முடிவு</th>
        </tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      <div style="display:flex; justify-content:space-between; margin-top:24px; font-weight:800; font-size:12px;">
        <div>வகுப்பாசிரியர் கையொப்பம் (${escCt(ctName)})</div>
        <div>தலைமையாசிரியர் கையொப்பம்</div>
      </div>
    </body></html>`);
    w.document.close();
  };
})();
;

// --- [Extracted Script Block #46] ---
// ============================================================================
// === CEOSVG v9.67 FAILED STUDENTS SUBJECT-COUNT REPORT (SCHOOL & CLASS TEACHER) ===
// Groups failed students strictly in order:
//   10th: 1 பாடம், 2 பாடம், 3 பாடம், 4 பாடம், அனைத்துப் பாடம் (5 பாடம்)
//   12th: 1 பாடம், 2 பாடம், 3 பாடம், 4 பாடம், 5 பாடம், அனைத்துப் பாடம் (6 பாடம்)
// Supports Section Filter (auto-scoped for Class Teacher), PDF (A4) & Excel (.xlsx).
// ============================================================================
(function() {
  if (window.__ceosvgV955FailedListLoaded) return;
  window.__ceosvgV955FailedListLoaded = true;

  let _failedListSecFilter = "ALL";
  let _failedListBucketFilter = "ALL";
  let _lastFailedReportCalc = null;

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function getSubDisplayLabel(subKey, is12) {
    if (is12) {
      if (typeof HSC12_SUBJECT_MAP !== "undefined" && HSC12_SUBJECT_MAP[subKey]) {
        return String(HSC12_SUBJECT_MAP[subKey].shortEn || HSC12_SUBJECT_MAP[subKey].labelEn || subKey).replace(/\n/g, " ");
      }
      return subKey;
    }
    const map10 = { TAMIL: "தமிழ்", ENGLISH: "ஆங்கிலம்", MATHS: "கணிதம்", SCIENCE: "அறிவியல்", SOCIAL: "சமூக அறிவியல்" };
    return map10[subKey] || subKey;
  }

  function collectGroupedFailedStudents(calc, secFilter) {
    const is12 = Boolean(calc && String(calc.std || _activeResultAnalysisStd || "10") === "12");
    const maxSubs = is12 ? 6 : 5;
    const allStu = Array.isArray(calc && calc.evaluatedStudents) ? calc.evaluatedStudents : [];

    // Respect Class Teacher section scope automatically
    let allowedSecs = null;
    if (window.activeClassTeacherSession) {
      const _ctS = window.activeClassTeacherSession;
      const _rawAllowed = (Array.isArray(_ctS.allowedSecIds) && _ctS.allowedSecIds.length > 0)
        ? _ctS.allowedSecIds
        : ((Array.isArray(_ctS.assignments) && _ctS.assignments.length > 0)
            ? _ctS.assignments.filter(a => a && String(a.std || _ctS.std) === String(_ctS.std || "10")).map(a => a.secId || a.sectionId).filter(Boolean)
            : (_ctS.secId ? [_ctS.secId] : []));
      if (_rawAllowed.length > 0) {
        allowedSecs = new Set(_rawAllowed.map(x => String(x).trim().toUpperCase()));
      }
    }

    const failedList = [];
    allStu.forEach((st, idx) => {
      if (!st) return;
      const fSubs = Array.isArray(st.failedSubs) ? st.failedSubs : [];
      if (fSubs.length === 0) return;
      const secId = String(st.section || "A").trim();
      if (allowedSecs && !allowedSecs.has(secId.toUpperCase())) return;
      if (secFilter && secFilter !== "ALL" && secId.toUpperCase() !== String(secFilter).trim().toUpperCase()) return;

      const fCount = Math.min(maxSubs, fSubs.length);
      const bucketKey = (fCount >= maxSubs) ? "ALL_SUBS" : ("S" + fCount);
      const bucketLabelTa = (fCount >= maxSubs) ? `அனைத்துப் பாடம் (${maxSubs} பாடங்கள்)` : `${fCount} பாடம் தேர்ச்சி பெறாதவர்கள்`;

      const marksObj = (st.marks && typeof st.marks === "object") ? st.marks : {};
      const failedDetailsArr = fSubs.map(item => {
        const sk = (typeof item === "string") ? item : (item.key || item.subKey || "");
        const lbl = (typeof item === "object" && item && (item.labelEn || item.labelTa || item.label))
          ? String(item.labelEn || item.labelTa || item.label).replace(/\n/g, " ")
          : getSubDisplayLabel(sk, is12);
        const mk = (typeof item === "object" && item && item.mark !== undefined)
          ? item.mark
          : (marksObj[sk] !== undefined ? marksObj[sk] : "-");
        return `${lbl}: ${mk}`;
      });

      failedList.push({
        origIdx: idx,
        rollNo: String(st.rollNo || (idx + 1)),
        emisId: String(st.emisId || ""),
        nameTa: String(st.nameTa || ""),
        nameEn: String(st.nameEn || st.name || ""),
        nameDisp: String(st.nameTa || st.nameEn || st.name || "-"),
        gender: String(st.gender || ""),
        section: secId,
        fCount,
        bucketKey,
        bucketLabelTa,
        failedDetailsText: failedDetailsArr.join(", "),
        totalMark: is12 ? (st.total600 !== undefined ? st.total600 : "-") : (st.total500 !== undefined ? st.total500 : "-"),
        maxTotal: is12 ? 600 : 500
      });
    });

    // Sort strictly: 1 பாடம் -> 2 பாடம் -> 3 பாடம் -> 4 பாடம் -> 5 பாடம் -> அனைத்துப் பாடம், then section, then rollNo
    failedList.sort((a, b) => {
      if (a.fCount !== b.fCount) return a.fCount - b.fCount;
      if (a.section !== b.section) return a.section.localeCompare(b.section);
      return (Number(a.rollNo) || 0) - (Number(b.rollNo) || 0) || a.nameDisp.localeCompare(b.nameDisp);
    });

    const bucketsOrder = is12
      ? [
          { key: "S1", count: 1, title: "1 பாடம் தேர்ச்சி பெறாதவர்கள் (Single Subject Failed)", short: "1 பாடம்", bg: "#fffbeb", border: "#fcd34d", color: "#92400e" },
          { key: "S2", count: 2, title: "2 பாடங்கள் தேர்ச்சி பெறாதவர்கள் (Two Subjects Failed)", short: "2 பாடம்", bg: "#fff7ed", border: "#fdba74", color: "#9a3412" },
          { key: "S3", count: 3, title: "3 பாடங்கள் தேர்ச்சி பெறாதவர்கள் (Three Subjects Failed)", short: "3 பாடம்", bg: "#fef2f2", border: "#fca5a5", color: "#b91c1c" },
          { key: "S4", count: 4, title: "4 பாடங்கள் தேர்ச்சி பெறாதவர்கள் (Four Subjects Failed)", short: "4 பாடம்", bg: "#fef2f2", border: "#f87171", color: "#991b1b" },
          { key: "S5", count: 5, title: "5 பாடங்கள் தேர்ச்சி பெறாதவர்கள் (Five Subjects Failed)", short: "5 பாடம்", bg: "#fdf2f8", border: "#f472b6", color: "#9d174d" },
          { key: "ALL_SUBS", count: 6, title: "அனைத்துப் பாடங்களிலும் தேர்ச்சி பெறாதவர்கள் (All 6 Subjects Failed)", short: "அனைத்துப் பாடம்", bg: "#fee2e2", border: "#dc2626", color: "#7f1d1d" }
        ]
      : [
          { key: "S1", count: 1, title: "1 பாடம் தேர்ச்சி பெறாதவர்கள் (Single Subject Failed)", short: "1 பாடம்", bg: "#fffbeb", border: "#fcd34d", color: "#92400e" },
          { key: "S2", count: 2, title: "2 பாடங்கள் தேர்ச்சி பெறாதவர்கள் (Two Subjects Failed)", short: "2 பாடம்", bg: "#fff7ed", border: "#fdba74", color: "#9a3412" },
          { key: "S3", count: 3, title: "3 பாடங்கள் தேர்ச்சி பெறாதவர்கள் (Three Subjects Failed)", short: "3 பாடம்", bg: "#fef2f2", border: "#fca5a5", color: "#b91c1c" },
          { key: "S4", count: 4, title: "4 பாடங்கள் தேர்ச்சி பெறாதவர்கள் (Four Subjects Failed)", short: "4 பாடம்", bg: "#fef2f2", border: "#f87171", color: "#991b1b" },
          { key: "ALL_SUBS", count: 5, title: "அனைத்துப் பாடங்களிலும் தேர்ச்சி பெறாதவர்கள் (All 5 Subjects Failed)", short: "அனைத்துப் பாடம்", bg: "#fee2e2", border: "#dc2626", color: "#7f1d1d" }
        ];

    const grouped = bucketsOrder.map(b => ({
      ...b,
      students: failedList.filter(s => s.bucketKey === b.key)
    }));

    return { is12, maxSubs, failedList, grouped };
  }

  function buildPrintableFailedListHtml(calc, data, forPdf) {
    const s = (calc && calc.sch) || activeSchoolSession || { uNo: "", nameTa: "", nameEn: "", udiseNo: "" };
    const termTitleTa = (calc && calc.termMeta && calc.termMeta.reportHeaderTa) ? calc.termMeta.reportHeaderTa : "";
    const termTitleEn = (calc && calc.termMeta && calc.termMeta.reportHeaderEn) ? calc.termMeta.reportHeaderEn : "";
    const stdLabel = data.is12 ? "12-ஆம் வகுப்பு (HSC +2)" : "10-ஆம் வகுப்பு (SSLC)";
    const secLabel = (_failedListSecFilter && _failedListSecFilter !== "ALL") ? `பிரிவு: ${_failedListSecFilter}` : (window.activeClassTeacherSession ? "வகுப்பாசிரியர் பிரிவு" : "அனைத்துப் பிரிவுகள்");

    const visibleGroups = data.grouped.filter(g => g.students.length > 0 && (_failedListBucketFilter === "ALL" || _failedListBucketFilter === g.key));
    const totalShown = visibleGroups.reduce((acc, g) => acc + g.students.length, 0);

    const summaryCells = data.grouped.map(g => `
      <td style="border:1.5px solid #0f294a; padding:5px 4px; text-align:center; background:${g.bg};">
        <div style="font-size:0.70rem; font-weight:800; color:${g.color};">${esc(g.short)}</div>
        <div style="font-family:'Segoe UI',Arial,sans-serif; font-size:1.05rem; font-weight:900; color:#0f172a;">${g.students.length}</div>
      </td>
    `).join("");

    let globalSn = 0;
    const sectionsHtml = visibleGroups.length === 0
      ? `<div style="padding:22px; text-align:center; background:#f0fdf4; border:1.5px solid #86efac; border-radius:8px; color:#166534; font-weight:900; font-size:0.95rem;">🎉 தேர்ந்தெடுக்கப்பட்ட பிரிவில் தேர்ச்சி பெறாத மாணவர்கள் எவரும் இல்லை (100% தேர்ச்சி)!</div>`
      : visibleGroups.map(g => {
          const rows = g.students.map(st => {
            globalSn++;
            return `
              <tr style="page-break-inside:avoid;">
                <td style="border:1px solid #94a3b8; padding:5px 6px; text-align:center; font-weight:800;">${globalSn}</td>
                <td style="border:1px solid #94a3b8; padding:5px 6px; text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:800;">${esc(st.rollNo)}</td>
                <td style="border:1px solid #94a3b8; padding:5px 7px; text-align:left; font-weight:800; color:#0f294a;">${esc(st.nameDisp)}</td>
                <td style="border:1px solid #94a3b8; padding:5px 6px; text-align:center; font-weight:800;">${esc(st.section)}</td>
                <td style="border:1px solid #94a3b8; padding:5px 7px; text-align:left; font-weight:800; color:#b91c1c;">${esc(st.failedDetailsText)}</td>
                <td style="border:1px solid #94a3b8; padding:5px 6px; text-align:center; font-family:'Segoe UI',Arial,sans-serif; font-weight:900; color:#0f294a;">${esc(st.totalMark)}/${st.maxTotal}</td>
              </tr>`;
          }).join("");
          return `
            <div style="margin-top:12px;">
              <div style="background:${g.bg}; border:1.5px solid ${g.border}; border-left:5px solid ${g.color}; padding:6px 10px; font-weight:900; color:${g.color}; font-size:0.86rem; border-radius:6px 6px 0 0;">
                ${esc(g.title)} — மொத்தம்: ${g.students.length} மாணவர்கள்
              </div>
              <table style="width:100%; border-collapse:collapse; font-size:0.80rem; background:#ffffff;">
                <thead>
                  <tr style="background:#f1f5f9; color:#0f294a;">
                    <th style="border:1px solid #94a3b8; padding:5px 6px; width:6%;">வ.எண்</th>
                    <th style="border:1px solid #94a3b8; padding:5px 6px; width:9%;">Roll No</th>
                    <th style="border:1px solid #94a3b8; padding:5px 7px; text-align:left; width:28%;">மாணவர் பெயர்</th>
                    <th style="border:1px solid #94a3b8; padding:5px 6px; width:8%;">பிரிவு</th>
                    <th style="border:1px solid #94a3b8; padding:5px 7px; text-align:left; width:37%;">தேர்ச்சி பெறாத பாடங்கள் &amp; மதிப்பெண்கள்</th>
                    <th style="border:1px solid #94a3b8; padding:5px 6px; width:12%;">மொத்தம்</th>
                  </tr>
                </thead>
                <tbody>${rows}</tbody>
              </table>
            </div>`;
        }).join("");

    return `
      <div style="background:#ffffff; color:#0f172a; padding:${forPdf ? '6px' : '14px'}; border:${forPdf ? 'none' : '1.5px solid #cbd5e1; border-radius:10px;'}; font-family:'Noto Sans Tamil','Segoe UI',Arial,sans-serif;">
        <div style="border:2px solid #0f294a; border-radius:6px; padding:8px 12px; background:#fef2f2; margin-bottom:10px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
            <div>
              <div style="font-size:0.78rem; font-weight:900; color:#991b1b;">முதன்மைக் கல்வி அலுவலகம், சிவகங்கை மாவட்டம் — தேர்ச்சி பெறாத மாணவர்கள் பட்டியல்</div>
              <div style="font-size:0.96rem; font-weight:900; color:#0f294a;">[${esc(s.uNo)}] ${esc(s.nameTa || s.nameEn)}</div>
              <div style="font-size:0.78rem; font-weight:800; color:#334155;">${esc(stdLabel)} | ${esc(termTitleTa || termTitleEn)} | ${esc(secLabel)}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:0.72rem; font-weight:800; color:#64748b;">மொத்த தேர்ச்சி பெறாதோர்</div>
              <div style="font-family:'Segoe UI',Arial,sans-serif; font-size:1.45rem; font-weight:900; color:#dc2626; line-height:1;">${totalShown}</div>
            </div>
          </div>
        </div>

        <table style="width:100%; border-collapse:collapse; margin-bottom:10px; table-layout:fixed;">
          <tr>${summaryCells}</tr>
        </table>

        ${sectionsHtml}

        <div style="display:flex; justify-content:space-between; margin-top:18px; padding-top:8px; border-top:1px solid #cbd5e1; font-size:0.80rem; font-weight:800; color:#0f294a;">
          <span>நாள்: ${typeof formatDateDisplayDMY === "function" ? formatDateDisplayDMY(new Date().toISOString().slice(0, 10)) : new Date().toLocaleDateString("en-IN")}</span>
          <span>${window.activeClassTeacherSession ? "வகுப்பாசிரியர் கையொப்பம்" : "தலைமையாசிரியர் கையொப்பம்"}</span>
        </div>
      </div>`;
  }

  window.renderSchoolFailedStudentsReportPane = function(calc) {
    const pane = document.getElementById("mtSubPaneFailedList");
    if (!pane || !calc) return;
    _lastFailedReportCalc = calc;

    const secs = Array.isArray(calc.rec && calc.rec.sections) ? calc.rec.sections : [];
    let allowedSecs = null;
    if (window.activeClassTeacherSession) {
      const _ctP = window.activeClassTeacherSession;
      const _rawAllowedP = (Array.isArray(_ctP.allowedSecIds) && _ctP.allowedSecIds.length > 0)
        ? _ctP.allowedSecIds
        : ((Array.isArray(_ctP.assignments) && _ctP.assignments.length > 0)
            ? _ctP.assignments.filter(a => a && String(a.std || _ctP.std) === String(_ctP.std || "10")).map(a => a.secId || a.sectionId).filter(Boolean)
            : (_ctP.secId ? [_ctP.secId] : []));
      if (_rawAllowedP.length > 0) {
        allowedSecs = new Set(_rawAllowedP.map(x => String(x).trim().toUpperCase()));
      }
    }
    const visibleSecs = allowedSecs ? secs.filter(s => s && allowedSecs.has(String(s.secId || "").toUpperCase())) : secs;
    if (_failedListSecFilter !== "ALL" && !visibleSecs.some(s => String(s.secId) === String(_failedListSecFilter))) {
      _failedListSecFilter = "ALL";
    }

    const data = collectGroupedFailedStudents(calc, _failedListSecFilter);
    const secOpts = `<option value="ALL" ${_failedListSecFilter === "ALL" ? "selected" : ""}>அனைத்துப் பிரிவுகள் (All)</option>` +
      visibleSecs.map(s => `<option value="${esc(s.secId)}" ${_failedListSecFilter === String(s.secId) ? "selected" : ""}>பிரிவு ${esc(s.secId)}</option>`).join("");

    const bucketOpts = `<option value="ALL" ${_failedListBucketFilter === "ALL" ? "selected" : ""}>அனைத்து வகைகளும் (1 ➔ அனைத்துப் பாடம்)</option>` +
      data.grouped.map(g => `<option value="${esc(g.key)}" ${_failedListBucketFilter === g.key ? "selected" : ""}>${esc(g.short)} (${g.students.length})</option>`).join("");

    pane.innerHTML = `
      <div style="background:#fef2f2; border:1.5px solid #fca5a5; border-radius:10px; padding:10px 14px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <strong style="color:#991b1b; font-size:0.86rem;">⚠️ தேர்ச்சி பெறாதோர் வடிகட்டி:</strong>
          <select class="form-control" style="width:auto; padding:4px 8px; font-size:0.80rem; font-weight:800;" onchange="window.onFailedListFilterChange('sec', this.value)">${secOpts}</select>
          <select class="form-control" style="width:auto; padding:4px 8px; font-size:0.80rem; font-weight:800;" onchange="window.onFailedListFilterChange('bucket', this.value)">${bucketOpts}</select>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" onclick="window.downloadFailedStudentsReportPdf(this)" style="background:#dc2626; border-color:#b91c1c; color:#fff; font-weight:900;">
            📥 தேர்ச்சி பெறாதோர் PDF (A4)
          </button>
          <button type="button" class="btn btn-outline btn-sm" onclick="window.exportFailedStudentsReportExcel()" style="background:#f0fdf4; color:#15803d; border:1.5px solid #16a34a; font-weight:900;">
            📗 தேர்ச்சி பெறாதோர் Excel (.xlsx)
          </button>
        </div>
      </div>
      ${buildPrintableFailedListHtml(calc, data, false)}
    `;
  };

  window.onFailedListFilterChange = function(kind, val) {
    if (kind === "sec") _failedListSecFilter = val || "ALL";
    if (kind === "bucket") _failedListBucketFilter = val || "ALL";
    if (_lastFailedReportCalc) window.renderSchoolFailedStudentsReportPane(_lastFailedReportCalc);
  };

  window.downloadFailedStudentsReportPdf = async function(btnEl) {
    const calc = _lastFailedReportCalc;
    if (!calc) {
      if (typeof showToast === "function") showToast("⚠️ முதலில் தேர்ச்சி பெறாதோர் பட்டியலைத் திறக்கவும்.", "#f59e0b");
      return;
    }
    const data = collectGroupedFailedStudents(calc, _failedListSecFilter);
    const htmlStr = buildPrintableFailedListHtml(calc, data, true);
    const s = calc.sch || activeSchoolSession || { uNo: "School" };
    const stdTag = data.is12 ? "12th" : "10th";
    const termTag = String(_activeMidTermTermKey || "Exam");
    const fileName = `[${s.uNo}]_${stdTag}_${termTag}_Failed_Students_List.pdf`;

    const hasCanvasAndJsPdf = (typeof html2canvas === "function") && (typeof window.jspdf !== "undefined" && typeof window.jspdf.jsPDF === "function");
    if (!hasCanvasAndJsPdf && typeof html2pdf !== "function") {
      const w = window.open("", "_blank");
      if (w) { w.document.write(`<html><head><meta charset="utf-8"><title>${esc(fileName)}</title></head><body>${htmlStr}</body></html>`); w.document.close(); w.print(); }
      return;
    }
    const origTxt = btnEl ? btnEl.textContent : "";
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = "⏳ PDF உருவாகிறது..."; }
    let container = null;
    try {
      // v9.67 Fix: Render at left:0, top:0 (NEVER left:-99999px which causes html2canvas blank white PDF!)
      container = document.createElement("div");
      container.style.cssText = "position:fixed; left:0; top:0; width:794px; padding:18px 20px; background:#ffffff; color:#0f172a; z-index:-9999; pointer-events:none; box-sizing:border-box;";
      container.innerHTML = htmlStr;
      document.body.appendChild(container);
      // Wait for browser layout & Tamil font paint before capture
      await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 120)));

      if (hasCanvasAndJsPdf) {
        const canvas = await html2canvas(container, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
          scrollX: 0,
          scrollY: 0,
          windowWidth: 794,
          windowHeight: Math.max(container.scrollHeight, 1123)
        });
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
        const pageW = pdf.internal.pageSize.getWidth();
        const pageH = pdf.internal.pageSize.getHeight();
        const margin = 8;
        const usableW = pageW - margin * 2;
        const usableH = pageH - margin * 2;

        const imgW = canvas.width;
        const imgH = canvas.height;
        const pxPerMm = imgW / usableW;
        const sliceHpx = Math.floor(usableH * pxPerMm);

        let yOffsetPx = 0;
        let pageIdx = 0;
        while (yOffsetPx < imgH) {
          const curSliceH = Math.min(sliceHpx, imgH - yOffsetPx);
          const pageCanvas = document.createElement("canvas");
          pageCanvas.width = imgW;
          pageCanvas.height = curSliceH;
          const ctx = pageCanvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, imgW, curSliceH);
          ctx.drawImage(canvas, 0, yOffsetPx, imgW, curSliceH, 0, 0, imgW, curSliceH);
          const imgData = pageCanvas.toDataURL("image/jpeg", 0.96);
          if (pageIdx > 0) pdf.addPage();
          pdf.addImage(imgData, "JPEG", margin, margin, usableW, curSliceH / pxPerMm);
          yOffsetPx += curSliceH;
          pageIdx++;
        }
        pdf.save(fileName);
      } else {
        await html2pdf().set({
          margin: [8, 8, 8, 8],
          filename: fileName,
          image: { type: "jpeg", quality: 0.96 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff", scrollX: 0, scrollY: 0, logging: false },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          pagebreak: { mode: ["css", "legacy"] }
        }).from(container).save();
      }
      if (typeof showToast === "function") showToast(`✅ ${fileName} வெற்றிகரமாகப் பதிவிறக்கப்பட்டது!`, "#16a34a");
    } catch (err) {
      if (typeof showToast === "function") showToast("❌ PDF உருவாக்கத்தில் பிழை: " + (err && err.message ? err.message : err), "#dc2626");
    } finally {
      if (container && container.parentNode) container.parentNode.removeChild(container);
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = origTxt; }
    }
  };

  window.exportFailedStudentsReportExcel = function() {
    const calc = _lastFailedReportCalc;
    if (!calc) return;
    const data = collectGroupedFailedStudents(calc, _failedListSecFilter);
    const visibleList = data.failedList.filter(st => _failedListBucketFilter === "ALL" || st.bucketKey === _failedListBucketFilter);
    const s = calc.sch || activeSchoolSession || { uNo: "School", nameTa: "" };
    const stdTag = data.is12 ? "12th" : "10th";
    const termTag = String(_activeMidTermTermKey || "Exam");

    const rows = [
      ["வ.எண்", "Roll No", "EMIS ID", "மாணவர் பெயர்", "பிரிவு", "தோல்வி வகை (1-அனைத்துப் பாடம்)", "தோல்விப் பாட எண்ணிக்கை", "தேர்ச்சி பெறாத பாடங்கள் & மதிப்பெண்கள்", `மொத்த மதிப்பெண் (${data.is12 ? 600 : 500})`]
    ];
    visibleList.forEach((st, i) => {
      rows.push([
        i + 1,
        st.rollNo,
        st.emisId || "-",
        st.nameDisp,
        st.section,
        st.bucketLabelTa,
        st.fCount,
        st.failedDetailsText,
        st.totalMark
      ]);
    });

    if (typeof XLSX !== "undefined" && XLSX.utils) {
      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.aoa_to_sheet(rows);
      ws["!cols"] = [{ wch: 6 }, { wch: 10 }, { wch: 14 }, { wch: 28 }, { wch: 8 }, { wch: 24 }, { wch: 12 }, { wch: 42 }, { wch: 14 }];
      XLSX.utils.book_append_sheet(wb, ws, "Failed_Students");
      const fn = `[${s.uNo}]_${stdTag}_${termTag}_Failed_Students_List.xlsx`;
      XLSX.writeFile(wb, fn);
      if (typeof showToast === "function") showToast(`✅ ${fn} பதிவிறக்கப்பட்டது!`, "#16a34a");
    } else {
      const csv = "\uFEFF" + rows.map(r => r.map(v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `[${s.uNo}]_${stdTag}_${termTag}_Failed_Students_List.csv`;
      a.click();
    }
  };
})();
;

// --- [Extracted Script Block #47] ---
// === CEOSVG v11.14: FIREBASE EXPORT JSON -> CLOUDFLARE D1 DIRECT UPLOADER (0 FIREBASE DOWNLOAD) ===
(function() {
  if (window.__ceosvgV970FbJsonUploaderReady) return;
  window.__ceosvgV970FbJsonUploaderReady = true;

  function getWorkerBaseV970() {
    try {
      const inp = document.getElementById("cfgCfKvProxyUrl");
      const raw = (inp && inp.value) ? inp.value : (localStorage.getItem("CEOSVG_CF_KV_PROXY_URL") || "https://ceosvg-fb-cache.poovalingam1980.workers.dev");
      return String(raw || "").trim().replace(/\/+$/, "");
    } catch (e) {
      return "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    }
  }

  function setProgressV970(html) {
    const el = document.getElementById("cfD1SyncProgressText");
    if (el) el.innerHTML = html;
  }

  function buildD1ItemsFromFirebaseExport(rawObj) {
    const items = [];
    const skipped = [];
    const summary = { ra: 0, extra: 0, ebs: 0, auth: 0, master: 0, stores: 0, other: 0 };

    const pushItem = (k, v, bucket) => {
      if (!k || v === undefined || v === null) return;
      const str = JSON.stringify(v);
      const isLarge = str.length > 350000;
      if (str.length > 700000) {
        skipped.push({ k, sizeKB: Math.round(str.length / 1024) }); // Tracked as Auto-Chunked Mega-Schools (NOT skipped!)
      }
      items.push({ k, v, _isLarge: isLarge });
      if (bucket && summary[bucket] !== undefined) summary[bucket]++;
      else summary.other++;
    };

    if (!rawObj || typeof rawObj !== "object") return { items, skipped, summary };

    // Detect Case A: Full Firebase Root Export ({ ceosvg_live: { ... } })
    // Detect Case B: ceosvg_live Export ({ exam_result_analysis_by_uno: {...}, ... })
    // Detect Case C: Single Node Export (e.g. exam_result_analysis_by_uno only -> numeric uNo keys)
    let live = null;
    if (rawObj.ceosvg_live && typeof rawObj.ceosvg_live === "object") {
      live = rawObj.ceosvg_live;
    } else if (
      rawObj.exam_result_analysis_by_uno || rawObj.school_extra || rawObj.ebs_2026_27 ||
      rawObj.school_auth || rawObj.master_schools_by_uno || rawObj.stores
    ) {
      live = rawObj;
    } else {
      // Check if keys look like numeric school uNos (101, 156, 206...)
      const topKeys = Object.keys(rawObj);
      const numKeys = topKeys.filter(k => /^[0-9]{1,4}$/.test(k));
      if (numKeys.length > 0 && numKeys.length >= topKeys.length * 0.5) {
        const sample = rawObj[numKeys[0]];
        if (sample && typeof sample === "object") {
          if (sample.terms || sample.std10 || sample.std12 || sample.classMaster || sample.classMaster12) {
            live = { exam_result_analysis_by_uno: rawObj };
          } else if (sample.password !== undefined || sample.registeredAt !== undefined || sample.udiseNo !== undefined && sample.pin !== undefined) {
            live = { school_auth: rawObj };
          } else if (sample.f1 || sample.staffProfiles || sample.hmFinalLock !== undefined) {
            live = { ebs_2026_27: rawObj };
          } else if (sample.staff || sample.hssGroups || sample.students) {
            live = { school_extra: rawObj };
          } else {
            live = { exam_result_analysis_by_uno: rawObj };
          }
        }
      }
    }

    if (!live) return { items, skipped, summary };

    const perSchoolCollections = [
      ["master_schools_by_uno", "master"],
      ["school_auth", "auth"],
      ["school_summary_index", "other"],
      ["school_extra", "extra"],
      ["ebs_2026_27", "ebs"],
      ["exam_result_analysis_by_uno", "ra"],
      ["class_teacher_auth", "other"]
    ];

    for (const [col, bucket] of perSchoolCollections) {
      const node = live[col];
      if (node && typeof node === "object") {
        for (const [childKey, childVal] of Object.entries(node)) {
          if (childVal !== null && childVal !== undefined) {
            pushItem(`ceosvg_live/${col}/${childKey}`, childVal, bucket);
          }
        }
      }
    }

    if (live.stores && typeof live.stores === "object") {
      for (const [storeKey, storeVal] of Object.entries(live.stores)) {
        if (storeVal !== null && storeVal !== undefined) {
          pushItem(`ceosvg_live/stores/${storeKey}`, storeVal, "stores");
        }
      }
    }

    if (live.static_master && typeof live.static_master === "object") {
      if (live.static_master.emis_staff_meta) {
        pushItem("ceosvg_live/static_master/emis_staff_meta", live.static_master.emis_staff_meta, "other");
      }
      if (live.static_master.emis_staff_by_uno && typeof live.static_master.emis_staff_by_uno === "object") {
        for (const [uNo, rows] of Object.entries(live.static_master.emis_staff_by_uno)) {
          if (rows !== null && rows !== undefined) {
            pushItem(`ceosvg_live/static_master/emis_staff_by_uno/${uNo}`, rows, "other");
          }
        }
      }
    }

    const directNodes = [
      "exam_centres_10", "exam_centres_12", "verified_otp_vault",
      "meta_versions", "site_maintenance", "admin_security", "teachers_sheet_meta"
    ];
    for (const dn of directNodes) {
      if (live[dn] !== null && live[dn] !== undefined) {
        pushItem(`ceosvg_live/${dn}`, live[dn], "other");
      }
    }

    return { items, skipped, summary };
  }

  window.triggerFbJsonExportToD1Upload = function() {
    if (typeof window.isCurrentActorSuperAdmin === "function" && !window.isCurrentActorSuperAdmin()) {
      if (typeof showToast === "function") showToast("🔒 முதன்மை நிர்வாகி (Super Admin) மட்டுமே JSON ➔ D1 பதிவேற்றம் செய்ய முடியும்.", "#dc2626", true);
      return;
    }
    const inp = document.getElementById("cfD1FbJsonUploadInput");
    if (inp) { inp.value = ""; inp.click(); }
  };

  window.handleFbJsonExportToD1Upload = async function(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const btn = document.getElementById("cfD1FbJsonUploadBtn");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ JSON படிக்கப்படுகிறது..."; }
    setProgressV970(`⏳ <strong>${file.name}</strong> (${(file.size / 1024 / 1024).toFixed(2)} MB) கோப்பு படிக்கப்படுகிறது...`);

    try {
      const rawText = await file.text();
      const parsed = JSON.parse(rawText);
      const { items, skipped, summary } = buildD1ItemsFromFirebaseExport(parsed);

      if (items.length === 0) {
        setProgressV970("⚠️ இந்த JSON கோப்பில் D1-க்கு ஏற்றத் தகுந்த <code>ceosvg_live</code> தரவுகள் எதுவும் கிடைக்கவில்லை.");
        if (typeof showToast === "function") showToast("⚠️ சரியான Firebase Export JSON கோப்பைத் தேர்ந்தெடுக்கவும்.", "#d97706", true);
        return;
      }

      // Ensure HMAC Worker token is present
      if (typeof window.refreshWorkerSessionTokenV88 === "function") {
        try { await window.refreshWorkerSessionTokenV88("superadmin", "ALL", false); } catch (e) {}
      }
      const workerBase = getWorkerBaseV970();
      const tok = String(sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") || "").trim();
      const hdrs = { "Content-Type": "application/json" };
      if (tok) {
        hdrs["Authorization"] = "Bearer " + tok;
        hdrs["X-CEOSVG-Token"] = tok;
      }

      const nativeFetch = window.__CEOSVG_NATIVE_FETCH__ || window.fetch.bind(window);
      // v11.14: Group normal items in batches of 8, and send mega-schools (>350 KB, e.g. U.No 434) individually for Auto-Chunking!
      const batches = [];
      let curBatch = [];
      for (const it of items) {
        if (it._isLarge) {
          if (curBatch.length > 0) { batches.push(curBatch); curBatch = []; }
          batches.push([{ k: it.k, v: it.v }]);
        } else {
          curBatch.push({ k: it.k, v: it.v });
          if (curBatch.length >= 8) { batches.push(curBatch); curBatch = []; }
        }
      }
      if (curBatch.length > 0) batches.push(curBatch);

      let uploaded = 0;
      let failedChunks = 0;

      for (let bi = 0; bi < batches.length; bi++) {
        const batch = batches[bi];
        setProgressV970(
          `⏳ Firebase JSON ➔ Cloudflare D1 பதிவேற்றம்: <strong>${uploaded} / ${items.length}</strong> ` +
          `(Result Analysis: <strong>${summary.ra}</strong>, School Extra: <strong>${summary.extra}</strong>, EBS: <strong>${summary.ebs}</strong>, Auth: <strong>${summary.auth}</strong>)...`
        );
        try {
          const resp = await nativeFetch(`${workerBase}/__d1/upsert`, {
            method: "POST",
            headers: hdrs,
            body: JSON.stringify({ items: batch, fbBackup: false })
          });
          if (resp && resp.ok) {
            const j = await resp.json().catch(() => ({}));
            uploaded += Number(j.written || batch.length);
          } else {
            failedChunks++;
          }
        } catch (err) {
          failedChunks++;
        }
      }

      // Bump meta_versions in D1 & purge KV cache so all 155+ schools refresh immediately in Admin tabs
      try {
        const tsNow = Date.now();
        await nativeFetch(`${workerBase}/__d1/upsert`, {
          method: "POST",
          headers: hdrs,
          body: JSON.stringify({
            items: [{ k: "ceosvg_live/meta_versions", v: { ra: tsNow, extra: tsNow, ebs: tsNow, auth: tsNow, master: tsNow, summaryIdx: tsNow, updatedAt: tsNow } }],
            fbBackup: false
          })
        }).catch(() => {});
        if (window.__ceosvgD1CollCacheV982) window.__ceosvgD1CollCacheV982.clear();
        await nativeFetch(`${workerBase}/__purge`, { method: "POST", headers: hdrs }).catch(() => {});
      } catch (e) {}

      const skipNote = skipped.length > 0 ? ` | பெரிய பள்ளிகள் (>700KB Auto-Chunked): <strong>${skipped.length}</strong>` : "";
      const errNote = failedChunks > 0 ? ` | ⚠️ தோல்வித் தொகுதிகள்: ${failedChunks}` : "";
      setProgressV970(
        `✅ <strong>Firebase Export JSON ➔ D1 பதிவேற்றம் நிறைவடைந்தது!</strong> ` +
        `மொத்தம் <strong>${uploaded}</strong> பதிவுகள் (Result Analysis: <strong>${summary.ra}</strong> பள்ளிகள், Extra: <strong>${summary.extra}</strong>, EBS: <strong>${summary.ebs}</strong>, Auth: <strong>${summary.auth}</strong>, Master: <strong>${summary.master}</strong>)${skipNote}${errNote}.`
      );
      if (typeof showToast === "function") {
        showToast(`✅ ${uploaded} பதிவுகள் (Result Analysis: ${summary.ra} பள்ளிகள்) Cloudflare D1-இல் வெற்றிகரமாகப் பதிவேற்றப்பட்டன!`, "#16a34a", true);
      }
      if (typeof window.checkCloudflareD1Status === "function") {
        try { await window.checkCloudflareD1Status(false); } catch (e) {}
      }
    } catch (err) {
      console.error("[v11.14 Firebase JSON -> D1 Upload]", err);
      setProgressV970(`❌ JSON பதிவேற்றப் பிழை: ${err && err.message ? err.message : err}`);
      if (typeof showToast === "function") showToast("❌ JSON கோப்பைப் படிக்க முடியவில்லை.", "#dc2626", true);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "📤 7. Firebase Export JSON ➔ D1 பதிவேற்றம்"; }
    }
  };
})();
;

// --- [Extracted Script Block #48] ---
// === CEOSVG v11.14: MOBILE-FIRST MARK ENTRY CARD ENGINE & DYNAMIC ACCESSIBILITY AUTO-LINKER ===
(function() {
  if (window.__ceosvgV974MobileA11yReady) return;
  window.__ceosvgV974MobileA11yReady = true;

  const MOBILE_MODE_KEY = "CEOSVG_MOBILE_MARK_CARDS_V974";
  let _a11ySeq = 1;
  let _enhanceTimer = null;

  // v11.14 Fix: Keep primary toggle state in memory so Table/Card switch ALWAYS works even if localStorage is full!
  let _mobileCardsOn = true;
  try {
    if (localStorage.getItem(MOBILE_MODE_KEY) === "0") _mobileCardsOn = false;
  } catch (e) {}

  function applyMobileCardBodyClass() {
    document.body.classList.toggle("ceosvg-mobile-cards-on", _mobileCardsOn);
    document.querySelectorAll('.ceosvg-mobile-icon-btn[data-mode="card"]').forEach(b => b.classList.toggle("active", _mobileCardsOn));
    document.querySelectorAll('.ceosvg-mobile-icon-btn[data-mode="table"]').forEach(b => b.classList.toggle("active", !_mobileCardsOn));
  }

  window.setMobileMarkViewModeV978 = function(mode) {
    _mobileCardsOn = (mode !== "table");
    try { localStorage.setItem(MOBILE_MODE_KEY, _mobileCardsOn ? "1" : "0"); } catch (e) {}
    applyMobileCardBodyClass();
  };

  window.toggleMobileMarkCardViewV974 = function() {
    window.setMobileMarkViewModeV978(_mobileCardsOn ? "table" : "card");
  };

  function enhanceMarkTablesForMobile() {
    const rows = document.querySelectorAll('tr[id^="mtStuRow_"]');
    document.body.classList.toggle("ceosvg-has-mark-table", Boolean(rows && rows.length > 0));
    if (!rows || rows.length === 0) return;
    const seenTables = new Set();

    rows.forEach(tr => {
      const tbl = tr.closest("table");
      if (!tbl) return;
      if (!seenTables.has(tbl)) {
        seenTables.add(tbl);
        tbl.classList.add("ceosvg-mark-table-mobile");
        const tblWrapEl = tbl.closest(".table-responsive") || tbl.parentElement;
        if (tblWrapEl) {
          tblWrapEl.classList.add("ceosvg-mark-wrap-mobile");
          // v11.14: Walk up ancestor wrappers up to #viewSchool to strip all 3 nested left/right frames on phones!
          let anc = tblWrapEl.parentElement;
          let depth = 0;
          while (anc && anc !== document.body && depth < 8) {
            anc.classList.add("ceosvg-mobile-edge-ancestor");
            if (anc.id === "viewSchool") break;
            anc = anc.parentElement;
            depth++;
          }
        }

        // Extract clean column labels from thead for mobile cards
        const headers = [];
        const headerRow = tbl.querySelector("thead tr");
        if (headerRow) {
          Array.from(headerRow.children).forEach(th => {
            const txt = String(th.textContent || "").replace(/\s+/g, " ").trim().slice(0, 34);
            const span = Math.max(1, parseInt(th.getAttribute("colspan") || "1", 10) || 1);
            for (let k = 0; k < span; k++) headers.push(txt);
          });
        }
        tbl.__v974Headers = headers;

        // v11.14: Inject compact ICON-ONLY switcher (📱 / 📊) with no verbose text
        const wrap = tbl.parentElement;
        if (wrap && !wrap.previousElementSibling?.classList?.contains("ceosvg-mobile-mark-toggle-bar")) {
          const bar = document.createElement("div");
          bar.className = "ceosvg-mobile-mark-toggle-bar";
          bar.innerHTML =
            '<div class="ceosvg-mobile-icon-pill" role="group" aria-label="View Mode">' +
              '<button type="button" class="ceosvg-mobile-icon-btn" data-mode="card" title="மொபைல் அட்டை" aria-label="மொபைல் அட்டை" onclick="window.setMobileMarkViewModeV978(\'card\')">📱</button>' +
              '<button type="button" class="ceosvg-mobile-icon-btn" data-mode="table" title="அட்டவணைக் காட்சி" aria-label="அட்டவணைக் காட்சி" onclick="window.setMobileMarkViewModeV978(\'table\')">📊</button>' +
            '</div>';
          wrap.parentElement?.insertBefore(bar, wrap);
        }
      }

      const headers = tbl.__v974Headers || [];
      Array.from(tr.children).forEach((td, idx) => {
        if (!td.hasAttribute("data-m-label") && headers[idx]) {
          td.setAttribute("data-m-label", headers[idx]);
        }
        // Any subject cell with 2+ mark inputs (12th Th/Pr/Int or 10th Science Th/Pr) spans full phone width
        if (idx >= 4 && td.querySelectorAll("input").length >= 2) {
          td.classList.add("ceosvg-mobile-full-cell");
        }
      });

      // Upgrade mark inputs with numeric mobile keypad, aria-label & Enter-to-Next focus
      tr.querySelectorAll('input[type="text"]').forEach(inp => {
        const ml = inp.getAttribute("maxlength");
        const ttl = inp.getAttribute("title") || "";
        if ((ml === "2" || ml === "3") && !inp.hasAttribute("inputmode")) {
          inp.setAttribute("inputmode", "decimal");
          inp.setAttribute("enterkeyhint", "next");
        }
        if (ttl && !inp.hasAttribute("aria-label")) {
          inp.setAttribute("aria-label", ttl);
        }
        if ((ml === "2" || ml === "3") && !inp.__v974EnterBound) {
          inp.__v974EnterBound = true;
          inp.addEventListener("keydown", function(ev) {
            if (ev.key === "Enter") {
              ev.preventDefault();
              const allMarkInps = Array.from(tbl.querySelectorAll('tr[id^="mtStuRow_"] input[inputmode="decimal"]:not([disabled])'));
              const cur = allMarkInps.indexOf(inp);
              if (cur >= 0 && cur + 1 < allMarkInps.length) {
                allMarkInps[cur + 1].focus();
                allMarkInps[cur + 1].select?.();
              }
            }
          });
        }
      });
    });

    applyMobileCardBodyClass();
  }

  function enhanceDynamicFormLabels() {
    document.querySelectorAll("label:not([for])").forEach(lbl => {
      if (lbl.querySelector("input, select, textarea")) return;
      let ctrl = null;
      let sib = lbl.nextElementSibling;
      let hops = 0;
      while (sib && hops < 3) {
        if (sib.matches && sib.matches("input, select, textarea")) { ctrl = sib; break; }
        const inside = sib.querySelector && sib.querySelector("input:not([type='hidden']), select, textarea");
        if (inside) { ctrl = inside; break; }
        if (sib.tagName === "LABEL") break;
        sib = sib.nextElementSibling;
        hops++;
      }
      if (!ctrl && lbl.parentElement) {
        ctrl = lbl.parentElement.querySelector("input:not([type='hidden']), select, textarea");
      }
      if (ctrl) {
        if (!ctrl.id) ctrl.id = "ceosvgAutoFld_" + (_a11ySeq++);
        lbl.setAttribute("for", ctrl.id);
      }
    });
  }

  function runAllV974Enhancements() {
    try { enhanceDynamicFormLabels(); } catch (e) {}
    try { enhanceMarkTablesForMobile(); } catch (e) {}
  }

  function scheduleV974Enhance() {
    if (_enhanceTimer) clearTimeout(_enhanceTimer);
    _enhanceTimer = setTimeout(runAllV974Enhancements, 120);
  }

  // Guard: Block navigating to School Home when Class Teacher restricted mode is active
  if (typeof window.exitRaStandaloneToSchoolHome === "function" && !window.exitRaStandaloneToSchoolHome.__v975CtGuard) {
    const _origExitRa = window.exitRaStandaloneToSchoolHome;
    window.exitRaStandaloneToSchoolHome = function() {
      if (document.body.classList.contains("class-teacher-mode")) return;
      return _origExitRa.apply(this, arguments);
    };
    window.exitRaStandaloneToSchoolHome.__v975CtGuard = true;
  }

  applyMobileCardBodyClass();
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", runAllV974Enhancements);
  } else {
    runAllV974Enhancements();
  }

  try {
    const obs = new MutationObserver(scheduleV974Enhance);
    obs.observe(document.body || document.documentElement, { childList: true, subtree: true });
  } catch (e) {}
})();
;

// --- [Extracted Script Block #49] ---
// === CEOSVG v11.14: SCHOOL UNLOCK REQUEST + ADMIN 3-YEAR PUBLIC EXAM PASS % (2023-24, 2024-25, 2025-26) ===
(function() {
  if (window.__ceosvgV986UnlockAndPub3YrReady) return;
  window.__ceosvgV986UnlockAndPub3YrReady = true;

  const PUB3YR_KEY = "CEOSVG_PUBLIC_EXAM_PASS_PCT_3YR_V1";
  const PUB3YR_NODE = "ceosvg_live/stores/" + PUB3YR_KEY;
  let _pub3YrCache = null;
  let _pub3YrLoadedFromCloud = false;

  // 1) School-Side Unlock Request Handler
  window.requestSchoolMidTermUnlockV986 = function() {
    if (!activeSchoolSession) return;
    const uNo = String(activeSchoolSession.uNo);
    const stdStr = String(_activeResultAnalysisStd || "10");
    const termKey = String(_activeMidTermTermKey || "2026_MIDTERM_2");
    const calc = computeSchoolExamResultAnalysis(uNo, termKey, stdStr);
    if (!calc || !calc.rec || !calc.rec.isSubmitted) return;
    const reason = prompt(
      "🔓 இறுதிச் சமர்ப்பிப்பைத் திறக்க (Unlock Request) நிர்வாகிக்குக் கோரிக்கை அனுப்பவா?\n\nகாரணத்தைச் சுருக்கமாகக் குறிப்பிடவும் (விரும்பினால்):",
      calc.rec.unlockRequestReason || "மதிப்பெண் திருத்தம் செய்ய வேண்டும்"
    );
    if (reason === null) return;
    calc.rec.unlockRequested = true;
    calc.rec.unlockRequestReason = String(reason || "மதிப்பெண் திருத்தம் செய்ய வேண்டும்").trim();
    calc.rec.unlockRequestedAt = new Date().toISOString();
    calc.rec.updatedAt = new Date().toISOString();
    saveExamResultAnalysisStore();
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] requested Unlock for ${stdStr}th ${termKey}`, uNo);
    }
    if (typeof showToast === "function") {
      showToast("🔔 Unlock கோரிக்கை மாவட்ட நிர்வாகிக்கு வெற்றிகரமாக அனுப்பப்பட்டது!", "#0284c7", true);
    }
    if (typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();
  };

  // 2) Admin 3-Year Public Exam Pass % Store Helpers
  // v11.14: Normalize Excel percentage decimals (e.g. 1 -> 100, 0.96 -> 96, 0.9 -> 90) & format 100% without decimals
  function normalizePub3YrValV999(rawVal) {
    const s = String(rawVal == null ? "" : rawVal).trim().replace(/%$/g, "").trim();
    if (!s) return "";
    let n = parseFloat(s);
    if (isNaN(n) || n < 0) return "";
    if (n > 0 && n <= 1) n = n * 100;
    if (n > 100) n = 100;
    if (Math.abs(n - 100) < 0.005) return "100";
    return String(Number(n.toFixed(2)));
  }
  function fmtPub3YrPctDisplayV999(num) {
    if (isNaN(num)) return "-";
    if (Math.abs(num - 100) < 0.005) return "100%";
    if (Math.abs(num - Math.round(num)) < 0.005) return Math.round(num) + "%";
    return Number(num.toFixed(2)) + "%";
  }
  function fmtPub3YrDiffDisplayV999(diff) {
    if (isNaN(diff)) return "-";
    if (Math.abs(diff) < 0.005) return "• 0%";
    const absStr = Math.abs(diff - Math.round(diff)) < 0.005 ? String(Math.abs(Math.round(diff))) : String(Number(Math.abs(diff).toFixed(2)));
    return (diff > 0 ? "▲ +" : "▼ -") + absStr + "%";
  }
  function autoHealPub3YrBucketV999(bucket) {
    if (!bucket || typeof bucket !== "object") return false;
    let changed = false;
    Object.keys(bucket).forEach(u => {
      const r = bucket[u];
      if (!r || typeof r !== "object") return;
      ["y2324", "y2425", "y2526"].forEach(k => {
        if (r[k] !== undefined && r[k] !== null && String(r[k]).trim() !== "") {
          const fixed = normalizePub3YrValV999(r[k]);
          if (fixed !== String(r[k])) { r[k] = fixed; changed = true; }
        }
      });
    });
    return changed;
  }

  function getPub3YrStore() {
    if (_pub3YrCache && typeof _pub3YrCache === "object") return _pub3YrCache;
    let saved = {};
    try {
      const raw = localStorage.getItem(PUB3YR_KEY);
      if (raw) saved = JSON.parse(raw) || {};
    } catch (e) {}
    if (!saved.std10 || typeof saved.std10 !== "object") saved.std10 = {};
    if (!saved.std12 || typeof saved.std12 !== "object") saved.std12 = {};
    autoHealPub3YrBucketV999(saved.std10);
    autoHealPub3YrBucketV999(saved.std12);
    _pub3YrCache = saved;
    return _pub3YrCache;
  }

  async function hydratePub3YrFromCloud() {
    if (_pub3YrLoadedFromCloud) return;
    _pub3YrLoadedFromCloud = true;
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        const resp = await fetch(buildFirebaseEndpoint(PUB3YR_NODE));
        if (resp && resp.ok) {
          const remote = await resp.json().catch(() => null);
          if (remote && typeof remote === "object") {
            const loc = getPub3YrStore();
            if (remote.std10 && typeof remote.std10 === "object") Object.assign(loc.std10, remote.std10);
            if (remote.std12 && typeof remote.std12 === "object") Object.assign(loc.std12, remote.std12);
            autoHealPub3YrBucketV999(loc.std10);
            autoHealPub3YrBucketV999(loc.std12);
            try { localStorage.setItem(PUB3YR_KEY, JSON.stringify(loc)); } catch (se) {}
            if (typeof _activeAdminMidTermSubView !== "undefined" && _activeAdminMidTermSubView === "PUB3YR") window.renderAdminPublicExam3YrPassPctPane(true);
            // v11.14: Also refresh open Review Report pane immediately after D1 hydration
            try {
              const revPane = document.getElementById("mtSubPaneReview");
              if (revPane && revPane.style.display !== "none" && typeof renderSchoolMidTermModule === "function") {
                renderSchoolMidTermModule();
              }
            } catch (_rr) {}
          }
        }
      }
    } catch (e) {}
  }

  // v11.14: Global lookup for 10th & 12th Review Reports (R1 Inline + PDF)
  window.getAdminPub3YrPassPctForSchoolV1002 = function(uNo, stdStr) {
    const u = String(uNo || "").trim();
    if (!u) return null;
    if (!_pub3YrLoadedFromCloud) hydratePub3YrFromCloud();
    const store = getPub3YrStore();
    const bucket = String(stdStr) === "12" ? store.std12 : store.std10;
    const rec = bucket && bucket[u];
    if (!rec || typeof rec !== "object") return null;
    const fmt = (raw) => {
      const norm = normalizePub3YrValV999(raw);
      return norm ? (norm + "%") : "";
    };
    return {
      y2324: fmt(rec.y2324),
      y2425: fmt(rec.y2425),
      y2526: fmt(rec.y2526)
    };
  };
  // Eagerly hydrate 3-Year Public Exam Pass % from Cloudflare D1 once on load (tiny ~12 KB store)
  setTimeout(() => { try { hydratePub3YrFromCloud(); } catch (_e) {} }, 1200);

  window.onAdminPub3YrInput = function(stdStr, uNo, yrKey, rawVal) {
    const store = getPub3YrStore();
    const bucket = stdStr === "12" ? store.std12 : store.std10;
    if (!bucket[uNo]) bucket[uNo] = { y2324: "", y2425: "", y2526: "" };
    const clean = String(rawVal || "").replace(/[^0-9.]/g, "").slice(0, 6);
    bucket[uNo][yrKey] = clean;
    try { localStorage.setItem(PUB3YR_KEY, JSON.stringify(store)); } catch (e) {}
    const rec = bucket[uNo];
    const nums = [rec.y2324, rec.y2425, rec.y2526].map(v => parseFloat(v)).filter(n => !isNaN(n) && n >= 0 && n <= 100);
    const avgEl = document.getElementById(`pub3Avg_${stdStr}_${uNo}`);
    if (avgEl) avgEl.textContent = nums.length > 0 ? fmtPub3YrPctDisplayV999(nums.reduce((a, b) => a + b, 0) / nums.length) : "-";
    const trEl = document.getElementById(`pub3Trend_${stdStr}_${uNo}`);
    if (trEl) {
      const n25 = parseFloat(rec.y2425), n26 = parseFloat(rec.y2526);
      if (!isNaN(n25) && !isNaN(n26)) {
        const diff = n26 - n25;
        trEl.textContent = fmtPub3YrDiffDisplayV999(diff);
        trEl.style.color = diff > 0.005 ? "#15803d" : (diff < -0.005 ? "#dc2626" : "#475569");
      } else {
        trEl.textContent = "-";
        trEl.style.color = "#64748b";
      }
    }
  };
  window.onAdminPub3YrBlurV999 = function(el, stdStr, uNo, yrKey) {
    if (!el) return;
    const norm = normalizePub3YrValV999(el.value);
    el.value = norm ? (norm + "%") : "";
    window.onAdminPub3YrInput(stdStr, uNo, yrKey, norm);
  };

  window.saveAdminPub3YrPassPctToCloud = async function(btnEl) {
    const store = getPub3YrStore();
    store.updatedAt = new Date().toISOString();
    try { localStorage.setItem(PUB3YR_KEY, JSON.stringify(store)); } catch (e) {}
    if (btnEl) { btnEl.disabled = true; btnEl.textContent = "⏳ D1-இல் சேமிக்கப்படுகிறது..."; }
    try {
      if (typeof buildFirebaseEndpoint === "function") {
        await fetch(buildFirebaseEndpoint(PUB3YR_NODE), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(store)
        });
      }
      if (typeof showToast === "function") showToast("✅ 2023–26 பொதுத்தேர்வு தேர்ச்சி % Cloudflare D1-இல் சேமிக்கப்பட்டது!", "#16a34a", true);
    } catch (err) {
      if (typeof showToast === "function") showToast("⚠️ சேமிப்பதில் பிழை ஏற்பட்டது.", "#dc2626", true);
    } finally {
      if (btnEl) { btnEl.disabled = false; btnEl.textContent = "💾 Save All (D1)"; }
    }
  };

  window.pasteAdminPub3YrFromExcel = function(stdStr) {
    const raw = prompt(
      `📋 ${stdStr}-ஆம் வகுப்பு பொதுத்தேர்வு தேர்ச்சி % (Excel Copy-Paste)\n\nஒவ்வொரு வரியிலும்: U.No [Tab] 2023-24 [Tab] 2024-25 [Tab] 2025-26\nஎ.கா: 101\t94.5\t96.2\t98.0`
    );
    if (!raw || !raw.trim()) return;
    const store = getPub3YrStore();
    const bucket = stdStr === "12" ? store.std12 : store.std10;
    let cnt = 0;
    raw.trim().split(/\r?\n/).forEach(line => {
      const cols = line.split(/\t|,/).map(c => c.trim().replace(/%$/g, ""));
      if (cols.length >= 2 && /^[0-9]{1,4}$/.test(cols[0])) {
        const uNo = cols[0];
        if (!bucket[uNo]) bucket[uNo] = { y2324: "", y2425: "", y2526: "" };
        if (cols[1] !== undefined && cols[1] !== "") bucket[uNo].y2324 = cols[1];
        if (cols[2] !== undefined && cols[2] !== "") bucket[uNo].y2425 = cols[2];
        if (cols[3] !== undefined && cols[3] !== "") bucket[uNo].y2526 = cols[3];
        cnt++;
      }
    });
    try { localStorage.setItem(PUB3YR_KEY, JSON.stringify(store)); } catch (e) {}
    if (typeof showToast === "function") showToast(`✅ ${cnt} பள்ளிகளின் தேர்ச்சி % உள்ளிடப்பட்டது! "D1-இல் சேமி" அழுத்தவும்.`, "#0284c7", true);
    window.renderAdminPublicExam3YrPassPctPane(true);
  };

  function getPub3YrEligibleSchools(stdStr) {
    const base = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools.slice() : [];
    // v11.14: Ensure U.No 268 (Sivagangai District Model School, Arasanur-Thirumanjolai) is ALWAYS included for 12th Std
    const has268 = base.some(s => s && String(s.uNo) === "268");
    if (!has268) {
      const init268 = (typeof INITIAL_MASTER_SCHOOLS !== "undefined" && Array.isArray(INITIAL_MASTER_SCHOOLS))
        ? INITIAL_MASTER_SCHOOLS.find(s => s && String(s.uNo) === "268")
        : null;
      base.push(init268 ? Object.assign({}, init268, { level: "HSS" }) : {
        uNo: "268",
        udiseNo: "33230104204",
        block: "12 Sivagangai",
        mgmt1: "1G",
        level: "HSS",
        nameEn: "SIVAGANGAI DISTRICT MODEL SCHOOL, ARASANUR-THIRUMANJOLAI",
        nameTa: "சிவகங்கை மாவட்ட மாதிரிப் பள்ளி, அரசனூர் - திருமாஞ்சோலை"
      });
    }
    const filtered = base.filter(s => {
      if (!s || !s.uNo) return false;
      if (stdStr !== "12") return true;
      const u = String(s.uNo).trim();
      if (u === "268") return true;
      const lvl = String(s.level || "").toUpperCase();
      const nm = String(s.nameEn || "").toUpperCase();
      return lvl === "HSS" || lvl.includes("HSS") || nm.includes("HSS") || nm.includes("MODEL SCHOOL");
    });
    filtered.sort((a, b) => (Number(a.uNo) || 9999) - (Number(b.uNo) || 9999));
    return filtered;
  }

  window.exportAdminPub3YrExcel = function(stdStr) {
    if (typeof XLSX === "undefined") { showPortalAlertToastV1131("Excel நூலகம் ஏற்றப்படவில்லை."); return; }
    const store = getPub3YrStore();
    const bucket = stdStr === "12" ? store.std12 : store.std10;
    const list = getPub3YrEligibleSchools(stdStr);
    const rows = [["S.No", "U.No", "UDISE", "Block", "Management", "School Name (Tamil)", "School Name (English)", "2023-24 (%)", "2024-25 (%)", "2025-26 (%)", "3-Yr Avg (%)"]];
    list.forEach((s, idx) => {
      const r = bucket[String(s.uNo)] || {};
      const nums = [r.y2324, r.y2425, r.y2526].map(v => parseFloat(v)).filter(n => !isNaN(n));
      const avg = nums.length ? Number((nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(2)) : "";
      rows.push([idx + 1, s.uNo, s.udiseNo || "", s.block || "", s.mgmt1 || "", s.nameTa || "", s.nameEn || "", r.y2324 || "", r.y2425 || "", r.y2526 || "", avg]);
    });
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, `${stdStr}th_Public_3Yr`);
    XLSX.writeFile(wb, `Sivagangai_${stdStr}th_Public_Exam_PassPct_2023_2026.xlsx`);
  };

  window.renderAdminPublicExam3YrPassPctPane = function(skipCloud) {
    if (!skipCloud) hydratePub3YrFromCloud();
    const tblContainer = document.getElementById("admMidTermTableContainer");
    if (!tblContainer) return;
    const stdStr = String(_activeResultAnalysisStd || "10");
    const store = getPub3YrStore();
    const bucket = stdStr === "12" ? store.std12 : store.std10;

    const blkFilter = (document.getElementById("admMtFilterBlock")?.value || "").trim();
    const mgmtFilter = (document.getElementById("admMtFilterMgmt")?.value || "").trim();
    const lvlFilter = (document.getElementById("admMtFilterLevel")?.value || "").trim();
    const q = (document.getElementById("admMtSearchInput")?.value || "").trim().toLowerCase();

    const allSch = getPub3YrEligibleSchools(stdStr);
    const filtered = allSch.filter(s => {
      if (blkFilter && String(s.block || "") !== blkFilter) return false;
      if (mgmtFilter && String(s.mgmt1 || "") !== mgmtFilter) return false;
      if (lvlFilter && String(s.level || "") !== lvlFilter) return false;
      if (q) {
        const hay = `${s.uNo} ${s.udiseNo || ""} ${s.nameTa || ""} ${s.nameEn || ""} ${s.block || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const esc = (v) => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const trs = filtered.map((s, idx) => {
      const uNo = String(s.uNo);
      const r = bucket[uNo] || { y2324: "", y2425: "", y2526: "" };
      const v23 = normalizePub3YrValV999(r.y2324);
      const v24 = normalizePub3YrValV999(r.y2425);
      const v25 = normalizePub3YrValV999(r.y2526);
      const nums = [v23, v24, v25].map(v => parseFloat(v)).filter(n => !isNaN(n) && n >= 0 && n <= 100);
      const avgStr = nums.length > 0 ? fmtPub3YrPctDisplayV999(nums.reduce((a, b) => a + b, 0) / nums.length) : "-";
      const n25 = parseFloat(v24), n26 = parseFloat(v25);
      let trStr = "-", trClr = "#64748b";
      if (!isNaN(n25) && !isNaN(n26)) {
        const d = n26 - n25;
        trStr = fmtPub3YrDiffDisplayV999(d);
        trClr = d > 0.005 ? "#15803d" : (d < -0.005 ? "#dc2626" : "#475569");
      }
      const inpStyle = "width:88px; text-align:center; font-weight:900; font-size:0.90rem; padding:4px 6px; border:1.5px solid #94a3b8; border-radius:6px;";
      return `
        <tr>
          <td style="text-align:center; font-weight:800;">${idx + 1}</td>
          <td style="text-align:center; font-weight:900; color:#c2410c;">${esc(uNo)}</td>
          <td>
            <div style="font-weight:900; color:#0f294a; font-size:0.86rem;">${esc(s.nameTa || s.nameEn)}</div>
            <div style="font-size:0.74rem; color:#475569;">${esc(s.block)} | ${esc(s.mgmt1)} | ${esc(s.level)}</div>
          </td>
          <td style="text-align:center;"><input type="text" inputmode="decimal" style="${inpStyle}" value="${esc(v23 ? v23 + "%" : "")}" placeholder="%" onfocus="this.value=this.value.replace(/%$/,'')" oninput="window.onAdminPub3YrInput('${stdStr}','${esc(uNo)}','y2324',this.value)" onblur="window.onAdminPub3YrBlurV999(this,'${stdStr}','${esc(uNo)}','y2324')"></td>
          <td style="text-align:center;"><input type="text" inputmode="decimal" style="${inpStyle}" value="${esc(v24 ? v24 + "%" : "")}" placeholder="%" onfocus="this.value=this.value.replace(/%$/,'')" oninput="window.onAdminPub3YrInput('${stdStr}','${esc(uNo)}','y2425',this.value)" onblur="window.onAdminPub3YrBlurV999(this,'${stdStr}','${esc(uNo)}','y2425')"></td>
          <td style="text-align:center;"><input type="text" inputmode="decimal" style="${inpStyle} border-color:#7c3aed; background:#faf5ff;" value="${esc(v25 ? v25 + "%" : "")}" placeholder="%" onfocus="this.value=this.value.replace(/%$/,'')" oninput="window.onAdminPub3YrInput('${stdStr}','${esc(uNo)}','y2526',this.value)" onblur="window.onAdminPub3YrBlurV999(this,'${stdStr}','${esc(uNo)}','y2526')"></td>
          <td id="pub3Avg_${stdStr}_${esc(uNo)}" style="text-align:center; font-weight:900; color:#1e3a8a;">${avgStr}</td>
          <td id="pub3Trend_${stdStr}_${esc(uNo)}" style="text-align:center; font-weight:900; color:${trClr};">${trStr}</td>
        </tr>`;
    }).join("");

    tblContainer.innerHTML = `
      <div style="background:#faf5ff; border:1.5px solid #c4b5fd; border-radius:10px; padding:12px 14px; margin-bottom:10px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
        <div>
          <div style="font-size:0.96rem; font-weight:900; color:#4c1d95;">🏆 ${stdStr}-ஆம் வகுப்பு பொதுத்தேர்வு தேர்ச்சி சதவீதம் (2023-24, 2024-25, 2025-26)</div>
          <div style="font-size:0.76rem; color:#475569; font-weight:700;">காட்டப்படும் பள்ளிகள்: <strong>${filtered.length}</strong> | 10th / 12th வகுப்பை மேலே மாற்றலாம்</div>
        </div>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button type="button" class="btn btn-outline btn-sm" onclick="window.exportAdminPub3YrExcel('${stdStr}')" style="background:#ecfdf5; color:#047857; border-color:#10b981; font-weight:900;">📥 Excel Template (.xlsx)</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.triggerAdminPub3YrExcelUpload('${stdStr}')" style="background:#0f766e; border-color:#0f766e; font-weight:900;">📤 Excel பதிவேற்று (.xlsx)</button>
          <input type="file" id="admPub3YrExcelFileInput" accept=".xlsx,.xls,.csv" style="display:none;" onchange="window.handleAdminPub3YrExcelUpload(this, '${stdStr}')">
          <button type="button" class="btn btn-outline btn-sm" onclick="window.pasteAdminPub3YrFromExcel('${stdStr}')" style="background:#ffffff; color:#0f766e; border-color:#0f766e; font-weight:900;">📋 Copy-Paste</button>
          <button type="button" class="btn btn-primary btn-sm" onclick="window.saveAdminPub3YrPassPctToCloud(this)" style="background:linear-gradient(135deg,#7c3aed,#1d4ed8); border:none; font-weight:900;">💾 Save All (D1)</button>
        </div>
      </div>
      <div class="table-responsive" style="max-height:560px; overflow:auto; border:1.5px solid #cbd5e1; border-radius:10px;">
        <table class="data-table" style="margin:0; width:100%; font-size:0.86rem;">
          <thead style="position:sticky; top:0; z-index:5;">
            <tr style="background:#4c1d95; color:#ffffff;">
              <th style="width:46px; text-align:center;">SN</th>
              <th style="width:66px; text-align:center;">U.No</th>
              <th style="min-width:240px;">பள்ளியின் பெயர் &amp; ஒன்றியம்</th>
              <th style="width:110px; text-align:center;">2023-24 (%)</th>
              <th style="width:110px; text-align:center;">2024-25 (%)</th>
              <th style="width:110px; text-align:center; background:#6d28d9;">2025-26 (%)</th>
              <th style="width:96px; text-align:center;">3-ஆண்டு சராசரி</th>
              <th style="width:104px; text-align:center;">மாற்றம் (25→26)</th>
            </tr>
          </thead>
          <tbody>${trs}</tbody>
        </table>
      </div>`;
  };
})();
;

// --- [Extracted Script Block #50] ---
// === CEOSVG v11.14: DIRECT EXCEL (.xlsx) UPLOAD FOR ADMIN 3-YR PUBLIC EXAM % & 10th/12th MARK ENTRY ===
(function() {
  if (window.__ceosvgV988ExcelUploadReady) return;
  window.__ceosvgV988ExcelUploadReady = true;

  // ----------------------------------------------------------------
  // A) ADMIN 3-YEAR PUBLIC EXAM PASS % — DIRECT .xlsx UPLOAD -> D1 SAVE
  // ----------------------------------------------------------------
  window.triggerAdminPub3YrExcelUpload = function(stdStr) {
    const inp = document.getElementById("admPub3YrExcelFileInput");
    if (inp) { inp.dataset.std = String(stdStr || "10"); inp.value = ""; inp.click(); }
  };

  window.handleAdminPub3YrExcelUpload = async function(inputEl, stdArg) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    if (typeof XLSX === "undefined") { showPortalAlertToastV1131("Excel நூலகம் ஏற்றப்படவில்லை."); return; }
    const stdStr = String(stdArg || inputEl.dataset.std || _activeResultAnalysisStd || "10");
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
      if (!rows || rows.length < 2) {
        if (typeof showToast === "function") showToast("⚠️ Excel கோப்பில் தரவு வரிசைகள் இல்லை.", "#d97706", true);
        return;
      }
      const hdr = rows[0].map(h => String(h || "").trim().toLowerCase());
      const findCol = (pats, fallback) => {
        const idx = hdr.findIndex(h => pats.some(p => h.includes(p)));
        return idx >= 0 ? idx : fallback;
      };
      const iUNo = findCol(["u.no", "uno", "u no"], 1);
      const iUdise = findCol(["udise"], 2);
      const i2324 = findCol(["2023-24", "2023_24", "23-24", "2024"], 7);
      const i2425 = findCol(["2024-25", "2024_25", "24-25", "2025"], 8);
      const i2526 = findCol(["2025-26", "2025_26", "25-26", "2026"], 9);

      const udiseToUNo = {};
      if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) {
        masterSchools.forEach(s => { if (s && s.udiseNo) udiseToUNo[String(s.udiseNo).trim()] = String(s.uNo); });
      }
      udiseToUNo["33230104204"] = "268";

      const cleanPct = (v) => {
        const s = String(v == null ? "" : v).trim().replace(/%$/g, "").trim();
        if (!s) return "";
        let n = parseFloat(s);
        if (isNaN(n) || n < 0) return "";
        if (n > 0 && n <= 1) n = n * 100;
        if (n > 100) n = 100;
        if (Math.abs(n - 100) < 0.005) return "100";
        return String(Number(n.toFixed(2)));
      };

      let updated = 0;
      for (let r = 1; r < rows.length; r++) {
        const row = rows[r];
        if (!row || row.length === 0) continue;
        let uNo = String(row[iUNo] == null ? "" : row[iUNo]).trim().replace(/\.0$/, "");
        if (!/^[0-9]{1,4}$/.test(uNo) && iUdise >= 0) {
          const ud = String(row[iUdise] == null ? "" : row[iUdise]).trim().replace(/\.0$/, "");
          if (udiseToUNo[ud]) uNo = udiseToUNo[ud];
        }
        if (!/^[0-9]{1,4}$/.test(uNo)) continue;
        const v23 = cleanPct(row[i2324]);
        const v24 = cleanPct(row[i2425]);
        const v25 = cleanPct(row[i2526]);
        if (v23 === "" && v24 === "" && v25 === "") continue;
        if (v23 !== "") window.onAdminPub3YrInput(stdStr, uNo, "y2324", v23);
        if (v24 !== "") window.onAdminPub3YrInput(stdStr, uNo, "y2425", v24);
        if (v25 !== "") window.onAdminPub3YrInput(stdStr, uNo, "y2526", v25);
        updated++;
      }

      if (updated === 0) {
        if (typeof showToast === "function") showToast("⚠️ பொருந்தும் U.No மற்றும் தேர்ச்சி % மதிப்புகள் கோப்பில் கிடைக்கவில்லை.", "#d97706", true);
        return;
      }
      if (typeof window.renderAdminPublicExam3YrPassPctPane === "function") window.renderAdminPublicExam3YrPassPctPane(true);
      if (typeof window.saveAdminPub3YrPassPctToCloud === "function") await window.saveAdminPub3YrPassPctToCloud(null);
      if (typeof showToast === "function") {
        showToast(`✅ ${updated} பள்ளிகளின் ${stdStr}-ஆம் வகுப்பு பொதுத்தேர்வு தேர்ச்சி % Excel-இலிருந்து பதிவேற்றப்பட்டு D1-இல் சேமிக்கப்பட்டது!`, "#16a34a", true);
      }
    } catch (err) {
      console.error("[v11.14 Pub3Yr Excel Upload]", err);
      if (typeof showToast === "function") showToast("❌ Excel கோப்பைப் படிக்க முடியவில்லை.", "#dc2626", true);
    }
  };

  // ----------------------------------------------------------------
  // B) 10th & 12th STD MARK ENTRY — PRE-FILLED TEMPLATE DOWNLOAD & DIRECT .xlsx UPLOAD
  // ----------------------------------------------------------------
  function ensureMarkExcelFileInput() {
    let inp = document.getElementById("ceosvgMarkEntryExcelFileInputV988");
    if (!inp) {
      inp = document.createElement("input");
      inp.type = "file";
      inp.id = "ceosvgMarkEntryExcelFileInputV988";
      inp.accept = ".xlsx,.xls,.csv";
      inp.style.display = "none";
      inp.onchange = function() { window.handleMarkEntryExcelUploadV988(this); };
      document.body.appendChild(inp);
    }
    return inp;
  }

  function getActiveMarkEntryContextV988() {
    if (!activeSchoolSession) return null;
    const uNo = String(activeSchoolSession.uNo).trim();
    const stdStr = String(_activeResultAnalysisStd || "10");
    const is12 = stdStr === "12";
    const termKey = String(_activeMidTermTermKey || "2026_MIDTERM_2");
    const rec = getSchoolMidTermRecord(uNo, termKey, stdStr);
    if (!rec || !Array.isArray(rec.students)) return null;
    const ct = window.activeClassTeacherSession;
    const activeSec = (ct && ct.secId)
      ? String(ct.secId)
      : (typeof _mtStuFilterSec !== "undefined" && _mtStuFilterSec && _mtStuFilterSec !== "ALL" && _mtStuFilterSec !== "ALL_EXPLICIT" ? String(_mtStuFilterSec) : "ALL");
    const students = rec.students.map((s, idx) => ({ stu: s, idx })).filter(x => {
      if (activeSec === "ALL") return true;
      return String(x.stu.section || "A") === activeSec;
    });
    let subKeys = ["TAMIL", "ENGLISH", "MATHS", "SCIENCE", "SOCIAL"];
    if (is12) {
      const secObj = (rec.sections || []).find(s => String(s.secId) === (activeSec !== "ALL" ? activeSec : (students[0]?.stu?.section || "A"))) || (rec.sections && rec.sections[0]) || {};
      subKeys = (typeof get12thSection6Subjects === "function") ? get12thSection6Subjects(secObj) : ["LANG", "ENG", "PHY", "CHE", "BIO", "MAT"];
    }
    return { uNo, stdStr, is12, termKey, rec, activeSec, students, subKeys };
  }

  // v11.14 Helper: Build exact Excel columns per subject (Split Theory/Practical/Internal for non-MidTerm exams)
  function buildMarkExcelColumnsV1014(ctx) {
    const isSplit = (typeof isSplitMarkExamTerm === "function") ? isSplitMarkExamTerm(ctx.termKey) : false;
    const cols = [];
    (ctx.subKeys || []).forEach(sk => {
      if (!isSplit) {
        cols.push({ sk, part: "total", label: `${sk} (100)`, max: 100 });
        return;
      }
      if (ctx.stdStr === "10") {
        if (sk === "SCIENCE") {
          cols.push({ sk, part: "th", label: "SCIENCE_TH (75)", max: 75 });
          cols.push({ sk, part: "pr", label: "SCIENCE_PR (25)", max: 25 });
        } else {
          cols.push({ sk, part: "total", label: `${sk} (100)`, max: 100 });
        }
        return;
      }
      const rule = (typeof getSubjectSplitRule === "function") ? getSubjectSplitRule("12", sk) : { mode: "TH_INT", maxTh: 90, maxPr: 0, maxInt: 10 };
      if (rule.mode === "TH_PR_INT") {
        cols.push({ sk, part: "th", label: `${sk}_TH (${rule.maxTh || 70})`, max: rule.maxTh || 70 });
        cols.push({ sk, part: "pr", label: `${sk}_PR (${rule.maxPr || 20})`, max: rule.maxPr || 20 });
        cols.push({ sk, part: "in", label: `${sk}_INT (${rule.maxInt || 10})`, max: rule.maxInt || 10 });
      } else if (rule.mode === "PR_INT_VOC") {
        cols.push({ sk, part: "pr", label: `${sk}_PR (${rule.maxPr || 75})`, max: rule.maxPr || 75 });
        cols.push({ sk, part: "in", label: `${sk}_INT (${rule.maxInt || 25})`, max: rule.maxInt || 25 });
      } else {
        cols.push({ sk, part: "th", label: `${sk}_TH (${rule.maxTh || 90})`, max: rule.maxTh || 90 });
        cols.push({ sk, part: "in", label: `${sk}_INT (${rule.maxInt || 10})`, max: rule.maxInt || 10 });
      }
    });
    return { isSplit, cols };
  }

  window.downloadMarkEntryExcelTemplateV988 = function() {
    if (typeof XLSX === "undefined") { showPortalAlertToastV1131("Excel நூலகம் ஏற்றப்படவில்லை."); return; }
    const ctx = getActiveMarkEntryContextV988();
    if (!ctx || ctx.students.length === 0) {
      if (typeof showToast === "function") showToast("⚠️ முதலில் மாணவர் பட்டியலை (Class Master) உள்ளிடவும்.", "#f59e0b", true);
      return;
    }
    const { isSplit, cols } = buildMarkExcelColumnsV1014(ctx);
    const header = ["S.No", "Roll_Reg_No", "EMIS_ID", "Student_Name_Tamil", "Student_Name_English", "Section", "Status(PRESENT/AB/LA/HB)", ...cols.map(c => c.label)];
    const aoa = [header];
    const fmtCell = (v) => {
      if (v === undefined || v === null || String(v).trim() === "") return "";
      const s = String(v).trim().toUpperCase();
      const n = Number(s);
      return (!isNaN(n) && s !== "") ? n : s;
    };
    ctx.students.forEach((item, i) => {
      const s = item.stu;
      const m = s.marks || {};
      const markVals = cols.map(c => {
        if (c.part === "total") return fmtCell(m[c.sk]);
        const ep = (typeof ensureStudentSubjectMarkParts === "function")
          ? ensureStudentSubjectMarkParts(s, c.sk, ctx.stdStr, false)
          : ((s.markParts && s.markParts[c.sk]) || {});
        return fmtCell(ep ? ep[c.part] : "");
      });
      aoa.push([
        i + 1,
        String(s.rollNo || ""),
        String(s.emisId || ""),
        String(s.nameTa || ""),
        String(s.nameEn || s.name || ""),
        String(s.section || "A"),
        String(s.status || "PRESENT"),
        ...markVals
      ]);
    });
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(aoa);
    ws["!cols"] = [{ wch: 6 }, { wch: 14 }, { wch: 15 }, { wch: 24 }, { wch: 24 }, { wch: 9 }, { wch: 16 }, ...cols.map(() => ({ wch: 13 }))];
    XLSX.utils.book_append_sheet(wb, ws, `${ctx.stdStr}th_Sec_${ctx.activeSec}`);
    const fn = `[${ctx.uNo}]_${ctx.stdStr}th_${ctx.termKey}_Sec_${ctx.activeSec}_${isSplit ? "SplitMarks" : "Marks"}_Template.xlsx`;
    XLSX.writeFile(wb, fn);
    if (typeof showToast === "function") {
      showToast(`📥 ${ctx.students.length} மாணவர்களுக்கான ${isSplit ? "Theory / Practical / Internal " : ""}Mark Excel Template பதிவிறக்கப்பட்டது!`, "#0284c7", true);
    }
  };

  window.triggerMarkEntryExcelUploadV988 = function() {
    const ctx = getActiveMarkEntryContextV988();
    if (!ctx || ctx.students.length === 0) {
      if (typeof showToast === "function") showToast("⚠️ மாணவர் பட்டியல் காலியாக உள்ளது.", "#f59e0b", true);
      return;
    }
    if (ctx.rec.isSubmitted) {
      if (typeof showToast === "function") showToast("🔒 இந்தத் தேர்வு Final Submit செய்யப்பட்டுப் பூட்டப்பட்டுள்ளது. முதலில் Unlock கோரிக்கை அனுப்பவும்.", "#dc2626", true);
      return;
    }
    const inp = ensureMarkExcelFileInput();
    inp.value = "";
    inp.click();
  };

  window.handleMarkEntryExcelUploadV988 = async function(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    if (typeof XLSX === "undefined") { showPortalAlertToastV1131("Excel நூலகம் ஏற்றப்படவில்லை."); return; }
    const ctx = getActiveMarkEntryContextV988();
    if (!ctx) return;

    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: "" });
      if (!rows || rows.length < 2) {
        if (typeof showToast === "function") showToast("⚠️ Excel கோப்பில் மதிப்பெண் வரிசைகள் இல்லை.", "#d97706", true);
        return;
      }

      // v11.14: Direct EMIS 10th "Student Marks Register" Excel Auto-Detection & Section-Scoped Name Matching
      let emisHdrRowIdx = -1;
      for (let ri = 0; ri < Math.min(rows.length, 16); ri++) {
        const rr = (rows[ri] || []).map(c => String(c || "").trim().toUpperCase());
        const hasName = rr.some(c => c === "NAME" || c === "STUDENT NAME");
        const hasLang = rr.some(c => c === "LANGUAGE" || c === "TAMIL");
        const hasEng = rr.some(c => c === "ENGLISH");
        const hasMat = rr.some(c => c === "MATHS" || c === "MATHEMATICS");
        const hasSoc = rr.some(c => c.includes("SOCIAL"));
        if (hasName && hasLang && hasEng && hasMat && hasSoc && ri >= 1) {
          emisHdrRowIdx = ri;
          break;
        }
      }
      if (emisHdrRowIdx >= 1) {
        if (ctx.stdStr !== "10") {
          if (typeof showToast === "function") {
            showToast("⚠️ EMIS நேரடி மதிப்பெண் Excel பதிவேற்றம் தற்போது 10-ஆம் வகுப்பிற்கு மட்டுமே ஆதரிக்கப்படுகிறது. 12-ஆம் வகுப்பிற்கு Portal Excel Template-ஐப் பயன்படுத்தவும்.", "#d97706", true);
          }
          inputEl.value = "";
          return;
        }
        // Parse metadata rows above header (UDISE Code, Class & Section)
        let fileUdise = "";
        let fileSec = "";
        let fileSchoolName = "";
        for (let mi = 0; mi < emisHdrRowIdx; mi++) {
          const lineTxt = (rows[mi] || []).map(c => String(c || "").trim()).filter(Boolean).join(" ");
          const um = lineTxt.match(/UDISE\s*CODE\s*[:\-]\s*(\d{11})/i);
          if (um) fileUdise = um[1];
          const sm = lineTxt.match(/CLASS\s*(?:&|AND)?\s*SECTION\s*[:\-]\s*(?:X|10)\s*[\-\s]\s*([A-Z0-9]+)/i);
          if (sm) fileSec = sm[1].toUpperCase();
          const nm = lineTxt.match(/SCHOOL\s*NAME\s*[:\-]\s*(.+)/i);
          if (nm) fileSchoolName = nm[1].trim();
        }
        const myUdise = String((activeSchoolSession && activeSchoolSession.udiseNo) || "").trim();
        if (fileUdise && myUdise && fileUdise !== myUdise) {
          showPortalAlertToastV1131(`⚠️ தவறான பள்ளி கோப்பு!\n\nஇந்த EMIS கோப்பின் UDISE எண்: ${fileUdise}${fileSchoolName ? " (" + fileSchoolName + ")" : ""}\nஉங்கள் பள்ளியின் UDISE எண்: ${myUdise}\n\nமற்ற பள்ளியின் மதிப்பெண் கோப்பைப் பதிவேற்ற முடியாது.`);
          inputEl.value = "";
          return;
        }
        const targetSec = fileSec || (ctx.activeSec && ctx.activeSec !== "ALL" ? String(ctx.activeSec).trim().toUpperCase() : "A");
        const secRoster = (ctx.rec.students || []).filter(s => s && String(s.section || "A").trim().toUpperCase() === targetSec);
        if (secRoster.length === 0) {
          if (typeof showToast === "function") {
            showToast(`⚠️ 10-ஆம் வகுப்பு பிரிவு ${targetSec}-இல் மாணவர்கள் இல்லை. முதலில் Class Master-இல் பிரிவு ${targetSec} மாணவர்களைச் சேர்க்கவும்.`, "#dc2626", true);
          }
          inputEl.value = "";
          return;
        }

        const eh = (rows[emisHdrRowIdx] || []).map(c => String(c || "").trim().toUpperCase());
        const iSnoE = eh.findIndex(c => c.includes("S.NO") || c === "SNO" || c === "SL.NO");
        const iNameE = eh.findIndex(c => c === "NAME" || c === "STUDENT NAME");
        const iLangE = eh.findIndex(c => c === "LANGUAGE" || c === "TAMIL");
        const iEngE = eh.findIndex(c => c === "ENGLISH");
        const iMatE = eh.findIndex(c => c === "MATHS" || c === "MATHEMATICS");
        const iSciThE = eh.findIndex(c => c === "THEORY" || c.includes("SCIENCE_TH"));
        const iSciPrE = eh.findIndex(c => c === "PRACTICAL" || c.includes("SCIENCE_PR"));
        const iSciTotE = eh.findIndex((c, idxC) => (c === "TOTAL" || c === "SCIENCE") && idxC > iMatE && idxC < eh.findIndex(x => x.includes("SOCIAL")));
        const iSocE = eh.findIndex(c => c.includes("SOCIAL"));

        const normStuName = (v) => String(v || "").toUpperCase().replace(/[^A-Z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
        const portalNameBuckets = new Map();
        secRoster.forEach(stu => {
          const nk = normStuName(stu.nameEn || stu.name || "");
          if (!nk) return;
          if (!portalNameBuckets.has(nk)) portalNameBuckets.set(nk, []);
          portalNameBuckets.get(nk).push(stu);
        });

        // Pre-scan Excel rows to detect duplicate names inside the uploaded file too
        const excelNameCounts = new Map();
        const dataRows = [];
        for (let r = emisHdrRowIdx + 1; r < rows.length; r++) {
          const row = rows[r];
          if (!row) continue;
          const rawNm = iNameE >= 0 ? String(row[iNameE] || "").trim() : "";
          if (!rawNm) continue;
          const nk = normStuName(rawNm);
          if (!nk) continue;
          excelNameCounts.set(nk, (excelNameCounts.get(nk) || 0) + 1);
          dataRows.push({ r, sno: iSnoE >= 0 ? String(row[iSnoE] || (dataRows.length + 1)).trim() : String(dataRows.length + 1), rawNm, nk, row });
        }

        const normEmisMark = (raw, maxV) => {
          const s = String(raw == null ? "" : raw).trim().toUpperCase();
          if (!s || s === "-" || s === "--") return "";
          if (s === "AB" || s === "A" || s === "ABS" || s === "ABSENT") return "AB";
          if (s === "EX" || s === "EXEMPT" || s === "EXEMPTED") return "EX";
          const n = Number(s);
          if (isNaN(n)) return "";
          return String(Math.max(0, Math.min(maxV, Math.round(n))));
        };

        const isSplitNow = (typeof isSplitMarkExamTerm === "function") ? isSplitMarkExamTerm(ctx.termKey) : true;
        let matchedCount = 0;
        const skippedList = []; // { sno, name, reason }

        dataRows.forEach(item => {
          const portalMatches = portalNameBuckets.get(item.nk) || [];
          const excelCnt = excelNameCounts.get(item.nk) || 0;
          if (portalMatches.length > 1 || excelCnt > 1) {
            skippedList.push({ sno: item.sno, name: item.rawNm, reason: "ஒரே பிரிவில் ஒரே பெயரில் இரு மாணவர்கள் (Duplicate Name)" });
            return;
          }
          if (portalMatches.length === 0) {
            skippedList.push({ sno: item.sno, name: item.rawNm, reason: `பிரிவு ${targetSec} பட்டியலில் பெயர் பொருந்தவில்லை (எழுத்துப்பிழை / விடுபட்ட மாணவர்)` });
            return;
          }

          const stu = portalMatches[0];
          if (!stu.marks) stu.marks = {};
          if (!stu.markParts) stu.markParts = {};
          const rw = item.row;

          const mTam = iLangE >= 0 ? normEmisMark(rw[iLangE], 100) : "";
          const mEng = iEngE >= 0 ? normEmisMark(rw[iEngE], 100) : "";
          const mMat = iMatE >= 0 ? normEmisMark(rw[iMatE], 100) : "";
          const mSoc = iSocE >= 0 ? normEmisMark(rw[iSocE], 100) : "";

          if (iLangE >= 0) { stu.marks.TAMIL = mTam; stu.markParts.TAMIL = { th: mTam, pr: "", in: "" }; }
          if (iEngE >= 0) { stu.marks.ENGLISH = mEng; stu.markParts.ENGLISH = { th: mEng, pr: "", in: "" }; }
          if (iMatE >= 0) { stu.marks.MATHS = mMat; stu.markParts.MATHS = { th: mMat, pr: "", in: "" }; }
          if (iSocE >= 0) { stu.marks.SOCIAL = mSoc; stu.markParts.SOCIAL = { th: mSoc, pr: "", in: "" }; }

          if (isSplitNow && (iSciThE >= 0 || iSciPrE >= 0)) {
            const sTh = iSciThE >= 0 ? normEmisMark(rw[iSciThE], 75) : "";
            const sPr = iSciPrE >= 0 ? normEmisMark(rw[iSciPrE], 25) : "";
            stu.markParts.SCIENCE = { th: sTh, pr: sPr, in: "" };
            if (typeof ensureStudentSubjectMarkParts === "function") {
              ensureStudentSubjectMarkParts(stu, "SCIENCE", "10", true);
            }
          } else if (iSciTotE >= 0) {
            const sTot = normEmisMark(rw[iSciTotE], 100);
            stu.marks.SCIENCE = sTot;
          }

          if (stu.status !== "LA" && stu.status !== "HB") {
            const allAb = [stu.marks.TAMIL, stu.marks.ENGLISH, stu.marks.MATHS, stu.marks.SCIENCE, stu.marks.SOCIAL].filter(Boolean);
            if (allAb.length > 0 && allAb.every(v => v === "AB")) stu.status = "AB";
            else stu.status = "PRESENT";
          }
          matchedCount++;
        });

        ctx.rec.updatedAt = new Date().toISOString();
        if (typeof _dirtyRaTermKeysByUNo === "object") {
          if (!_dirtyRaTermKeysByUNo[ctx.uNo]) _dirtyRaTermKeysByUNo[ctx.uNo] = new Set();
          _dirtyRaTermKeysByUNo[ctx.uNo].add(ctx.termKey);
        }
        if (typeof window._dirtyRaSectionsByUNo === "object") {
          if (!window._dirtyRaSectionsByUNo[ctx.uNo]) window._dirtyRaSectionsByUNo[ctx.uNo] = new Set();
          window._dirtyRaSectionsByUNo[ctx.uNo].add(targetSec);
        }
        if (typeof saveExamResultAnalysisStore === "function") saveExamResultAnalysisStore();
        if (typeof pushCloudUpdate === "function") {
          pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${ctx.uNo}] imported 10th EMIS Excel Sec ${targetSec} (${matchedCount}/${dataRows.length})`, ctx.uNo);
        }
        if (typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();

        // Show clear Tamil Verification & Skipped-Student Summary Modal
        let oldM = document.getElementById("ceosvgEmis10ImportReportModalV1054");
        if (oldM) oldM.remove();
        const escM = (v) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(v) : String(v || "");
        const skippedRowsHtml = skippedList.map((sk, idxS) => `
          <tr>
            <td style="text-align:center;padding:6px;border-bottom:1px solid #fecaca;font-weight:700;">${escM(sk.sno)}</td>
            <td style="padding:6px;border-bottom:1px solid #fecaca;font-weight:800;color:#991b1b;">${escM(sk.name)}</td>
            <td style="padding:6px;border-bottom:1px solid #fecaca;color:#7f1d1d;">${escM(sk.reason)}</td>
          </tr>`).join("");
        const mEl = document.createElement("div");
        mEl.id = "ceosvgEmis10ImportReportModalV1054";
        mEl.style.cssText = "position:fixed;inset:0;z-index:100035;background:rgba(15,23,42,0.62);display:flex;align-items:center;justify-content:center;padding:14px;";
        mEl.innerHTML = `
          <div style="background:#fff;border-radius:12px;max-width:660px;width:100%;max-height:88vh;display:flex;flex-direction:column;padding:18px 20px;box-shadow:0 22px 48px rgba(0,0,0,0.3);border-top:5px solid ${skippedList.length > 0 ? '#d97706' : '#15803d'};">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <div style="font-size:1.02rem;font-weight:900;color:#0f294a;">📥 10-ஆம் வகுப்பு EMIS மதிப்பெண் பதிவேற்ற அறிக்கை (பிரிவு ${escM(targetSec)})</div>
              <button type="button" id="v1054RepCloseX" style="background:none;border:none;font-size:1.2rem;cursor:pointer;color:#64748b;font-weight:900;">✕</button>
            </div>
            <div style="font-size:0.80rem;color:#0f294a;background:#f0fdfa;border:1px solid #99f6e4;border-left:4px solid #0f766e;border-radius:8px;padding:9px 11px;margin-bottom:10px;line-height:1.5;">
              <strong>ℹ️ பொருத்த விதி (பிரிவு ${escM(targetSec)}-க்குள் மட்டும்):</strong> மாணவர் பெயரைக் கொண்டே (<strong>பிரிவு ${escM(targetSec)}-க்குள் மட்டும்</strong>) பொருத்தப்பட்டது. ஒரே பிரிவில் ஒரே பெயரில் இரு மாணவர்கள் இருந்தாலோ, பெயர் எழுத்துப்பிழை இருந்தாலோ அந்த வரிசை தவறாக நிரப்பாமல் தவிர்க்கப்பட்டு கீழே தனிப் பட்டியலாகக் காட்டப்பட்டுள்ளது.
            </div>
            <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:10px;text-align:center;">
              <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:8px;"><div style="font-size:1.25rem;font-weight:900;color:#0f294a;">${dataRows.length}</div><div style="font-size:0.74rem;color:#475569;font-weight:700;">Excel மாணவர்கள்</div></div>
              <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:8px;"><div style="font-size:1.25rem;font-weight:900;color:#15803d;">${matchedCount}</div><div style="font-size:0.74rem;color:#166534;font-weight:700;">சரியாகப் பதிவானவை</div></div>
              <div style="background:${skippedList.length > 0 ? '#fef2f2' : '#f8fafc'};border:1px solid ${skippedList.length > 0 ? '#fca5a5' : '#cbd5e1'};border-radius:8px;padding:8px;"><div style="font-size:1.25rem;font-weight:900;color:${skippedList.length > 0 ? '#dc2626' : '#64748b'};">${skippedList.length}</div><div style="font-size:0.74rem;color:${skippedList.length > 0 ? '#991b1b' : '#475569'};font-weight:700;">பொருந்தாத / ஒரே பெயர்</div></div>
            </div>
            ${skippedList.length > 0 ? `
              <div style="font-size:0.84rem;font-weight:900;color:#991b1b;margin-bottom:6px;">⚠️ பொருந்தாத / ஒரே பெயர் மாணவர்கள் (${skippedList.length}) — இவர்களுக்கு மட்டும் நேரடியாக மதிப்பெண் உள்ளிடவும்:</div>
              <div style="overflow-y:auto;flex:1;border:1px solid #fca5a5;border-radius:8px;">
                <table style="width:100%;border-collapse:collapse;font-size:0.80rem;">
                  <thead><tr style="background:#991b1b;color:#fff;"><th style="padding:6px;width:54px;">S.No</th><th style="padding:6px;text-align:left;">Excel மாணவர் பெயர்</th><th style="padding:6px;text-align:left;">தவிர்க்கப்பட்ட காரணம்</th></tr></thead>
                  <tbody>${skippedRowsHtml}</tbody>
                </table>
              </div>
            ` : `<div style="padding:10px;background:#f0fdf4;border:1px solid #86efac;border-radius:8px;color:#166534;font-weight:800;font-size:0.84rem;text-align:center;">✅ பிரிவு ${escM(targetSec)}-இன் அனைத்து ${matchedCount} மாணவர்களின் மதிப்பெண்களும் 100% துல்லியமாகப் பதிவாகிவிட்டன!</div>`}
            <div style="display:flex;justify-content:flex-end;margin-top:12px;">
              <button type="button" id="v1054RepOkBtn" class="btn btn-primary btn-sm" style="background:#0f294a;border-color:#0f294a;font-weight:800;">சரி (Close)</button>
            </div>
          </div>`;
        document.body.appendChild(mEl);
        const closeRep = () => { if (mEl) mEl.remove(); };
        document.getElementById("v1054RepCloseX").onclick = closeRep;
        document.getElementById("v1054RepOkBtn").onclick = closeRep;
        mEl.onclick = (e) => { if (e.target === mEl) closeRep(); };
        inputEl.value = "";
        return;
      }

      const hdr = rows[0].map(h => String(h || "").trim().toUpperCase());
      const iRoll = hdr.findIndex(h => h.includes("ROLL") || h.includes("REG"));
      const iEmis = hdr.findIndex(h => h.includes("EMIS"));
      const iNameTa = hdr.findIndex(h => h.includes("NAME_TAMIL") || h.includes("TAMIL_NAME"));
      const iNameEn = hdr.findIndex(h => h.includes("NAME_ENGLISH") || h.includes("ENGLISH_NAME") || h === "NAME");
      const iStatus = hdr.findIndex(h => h.includes("STATUS"));

      // v11.14: Map BOTH split columns (SK_TH / SK_PR / SK_INT) AND legacy single-total columns cleanly
      const subSplitMap = {}; // { sk: { th: colIdx, pr: colIdx, in: colIdx } }
      const subColMap = {};
      ctx.subKeys.forEach((sk, si) => {
        const up = String(sk).toUpperCase();
        const iTh = hdr.findIndex(h => h.startsWith(up + "_TH"));
        const iPr = hdr.findIndex(h => h.startsWith(up + "_PR"));
        const iIn = hdr.findIndex(h => h.startsWith(up + "_INT") || h.startsWith(up + "_IN "));
        if (iTh >= 0 || iPr >= 0 || iIn >= 0) {
          subSplitMap[sk] = { th: iTh, pr: iPr, in: iIn };
        } else {
          let ci = hdr.findIndex(h => h === up || h.startsWith(up + " (") || h.startsWith(up + " "));
          if (ci < 0 && hdr.length === 7 + ctx.subKeys.length) ci = 7 + si;
          if (ci >= 0) subColMap[sk] = ci;
        }
      });

      // Build fast student lookup maps within active scope
      const byEmis = new Map();
      const byRoll = new Map();
      const byName = new Map();
      ctx.students.forEach(({ stu }) => {
        const em = String(stu.emisId || "").trim();
        const rl = String(stu.rollNo || "").trim();
        const nm = String(stu.nameEn || stu.nameTa || stu.name || "").trim().toUpperCase();
        if (em) byEmis.set(em, stu);
        if (rl) byRoll.set(rl, stu);
        if (nm) byName.set(nm, stu);
      });

      const normMark = (raw) => {
        const s = String(raw == null ? "" : raw).trim().toUpperCase();
        if (!s) return "";
        if (s === "AB" || s === "A" || s === "ABS" || s === "ABSENT") return "AB";
        if (s === "EX" || s === "EXEMPT" || s === "EXEMPTED") return "EX";
        const n = Number(s);
        if (isNaN(n)) return "";
        return String(Math.max(0, Math.min(100, Math.round(n))));
      };

      const isSplit = (typeof isSplitMarkExamTerm === "function") ? isSplitMarkExamTerm(ctx.termKey) : false;
      let matchedStudents = 0;

      for (let r = 1; r < rows.length; r++) {
        const row = rows[r];
        if (!row || row.length === 0) continue;
        const em = iEmis >= 0 ? String(row[iEmis] == null ? "" : row[iEmis]).trim().replace(/\.0$/, "") : "";
        const rl = iRoll >= 0 ? String(row[iRoll] == null ? "" : row[iRoll]).trim().replace(/\.0$/, "") : "";
        const nmEn = iNameEn >= 0 ? String(row[iNameEn] == null ? "" : row[iNameEn]).trim().toUpperCase() : "";
        const nmTa = iNameTa >= 0 ? String(row[iNameTa] == null ? "" : row[iNameTa]).trim().toUpperCase() : "";

        let targetStu = (em && byEmis.get(em)) || (rl && byRoll.get(rl)) || (nmEn && byName.get(nmEn)) || (nmTa && byName.get(nmTa)) || null;
        if (!targetStu && ctx.students[r - 1]) targetStu = ctx.students[r - 1].stu;
        if (!targetStu) continue;

        if (iStatus >= 0) {
          const stRaw = String(row[iStatus] == null ? "" : row[iStatus]).trim().toUpperCase();
          if (["PRESENT", "AB", "LA", "HB"].includes(stRaw)) targetStu.status = stRaw;
        }
        if (!targetStu.marks) targetStu.marks = {};
        if (!targetStu.markParts) targetStu.markParts = {};

        const normPartV1014 = (raw, maxVal) => {
          const s = String(raw == null ? "" : raw).trim().toUpperCase();
          if (!s) return "";
          if (s === "AB" || s === "A" || s === "ABS" || s === "ABSENT") return "AB";
          if (s === "EX" || s === "EXEMPT" || s === "EXEMPTED") return "EX";
          const n = Number(s);
          if (isNaN(n)) return "";
          return String(Math.max(0, Math.min(maxVal, Math.round(n))));
        };
        // Apply split Theory/Practical/Internal columns directly into markParts & recompute total
        Object.entries(subSplitMap).forEach(([sk, partsIdx]) => {
          const rule = (typeof getSubjectSplitRule === "function") ? getSubjectSplitRule(ctx.stdStr, sk) : { maxTh: 90, maxPr: 20, maxInt: 10 };
          const maxTh = (ctx.stdStr === "10" && sk === "SCIENCE") ? 75 : (rule.maxTh || 90);
          const maxPr = (ctx.stdStr === "10" && sk === "SCIENCE") ? 25 : (rule.maxPr || 20);
          const maxIn = rule.maxInt || 10;
          const curP = Object.assign({ th: "", pr: "", in: "" }, targetStu.markParts[sk] || {});
          if (partsIdx.th >= 0) curP.th = normPartV1014(row[partsIdx.th], maxTh);
          if (partsIdx.pr >= 0) curP.pr = normPartV1014(row[partsIdx.pr], maxPr);
          if (partsIdx.in >= 0) curP.in = normPartV1014(row[partsIdx.in], maxIn);
          targetStu.markParts[sk] = curP;
          if (typeof ensureStudentSubjectMarkParts === "function") {
            ensureStudentSubjectMarkParts(targetStu, sk, ctx.stdStr, true);
          }
        });
        // Apply single-total columns (Mid-Term exams, 10th non-Science subjects, or legacy templates)
        Object.entries(subColMap).forEach(([sk, ci]) => {
          const val = normMark(row[ci]);
          if (val !== "" || String(row[ci] || "").trim() === "") {
            targetStu.marks[sk] = val;
            if (isSplit) {
              targetStu.markParts[sk] = { th: "", pr: "", in: "" };
              if (typeof ensureStudentSubjectMarkParts === "function") {
                ensureStudentSubjectMarkParts(targetStu, sk, ctx.stdStr, true);
              }
            }
          }
        });
        matchedStudents++;
      }

      if (matchedStudents === 0) {
        if (typeof showToast === "function") showToast("⚠️ Excel கோப்பில் பொருந்தும் மாணவர்கள் கிடைக்கவில்லை.", "#d97706", true);
        return;
      }

      ctx.rec.updatedAt = new Date().toISOString();
      if (typeof saveExamResultAnalysisStore === "function") saveExamResultAnalysisStore();
      if (typeof pushCloudUpdate === "function") {
        pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `Excel uploaded ${matchedStudents} marks [${ctx.uNo}] ${ctx.stdStr}th ${ctx.termKey}`, ctx.uNo);
      }
      if (typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();
      if (typeof showToast === "function") {
        showToast(`✅ ${matchedStudents} மாணவர்களின் மதிப்பெண்கள் Excel-இலிருந்து பதிவேற்றப்பட்டு D1-இல் சேமிக்கப்பட்டன!`, "#16a34a", true);
      }
    } catch (err) {
      console.error("[v11.14 Mark Entry Excel Upload]", err);
      if (typeof showToast === "function") showToast("❌ Excel கோப்பைப் படிக்க முடியவில்லை.", "#dc2626", true);
    }
  };
})();
;

// --- [Extracted Script Block #51] ---
// === CEOSVG v11.14: SUPER ADMIN FULL RESET OF CLASS MASTER SECTIONS & STUDENTS (DIRECT D1 OVERWRITE) ===
(function() {
  if (window.__ceosvgV989FullResetReady) return;
  window.__ceosvgV989FullResetReady = true;

  function isSuperAdminInspectingSchool() {
    if (window.activeClassTeacherSession || document.body.classList.contains("class-teacher-mode")) return false;
    if (typeof window.isCurrentActorSuperAdmin !== "function" || !window.isCurrentActorSuperAdmin()) return false;
    const backBtn = document.getElementById("schBackToAdminBtn");
    const backBtnVisible = Boolean(backBtn && backBtn.style.display && backBtn.style.display !== "none");
    const sessInspect = Boolean(typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.isAdminInspection === true);
    let uiInspect = false;
    try {
      const uiRaw = sessionStorage.getItem("CEOSVG_ACTIVE_UI_STATE") || localStorage.getItem("CEOSVG_ACTIVE_UI_STATE");
      if (uiRaw) {
        const uiObj = JSON.parse(uiRaw);
        if (uiObj && uiObj.role === "admin") uiInspect = true;
      }
    } catch (e) {}
    let adminSessActive = false;
    try {
      const sRaw = sessionStorage.getItem("CEOSVG_ACTIVE_SESSION") || localStorage.getItem("CEOSVG_ACTIVE_SESSION");
      if (sRaw) {
        const sObj = JSON.parse(sRaw);
        if (sObj && sObj.role === "admin") adminSessActive = true;
      }
    } catch (e) {}
    let ssInspect = false;
    try { ssInspect = (sessionStorage.getItem("CEOSVG_SUPER_ADMIN_INSPECT_V1082") === "1"); } catch (e) {}
    return backBtnVisible || sessInspect || uiInspect || ssInspect || adminSessActive;
  }

  function syncSuperAdminFullResetBtnVisibility() {
    const btn = document.getElementById("raCmSuperAdminFullResetBtn");
    if (!btn) return;
    btn.style.display = isSuperAdminInspectingSchool() ? "inline-flex" : "none";
  }

  if (typeof window.renderSchoolMidTermModule === "function" && !window.renderSchoolMidTermModule.__v989ResetVisWrap) {
    const _prevRenderV989 = window.renderSchoolMidTermModule;
    window.renderSchoolMidTermModule = function() {
      const res = _prevRenderV989.apply(this, arguments);
      try { syncSuperAdminFullResetBtnVisibility(); } catch (e) {}
      return res;
    };
    window.renderSchoolMidTermModule.__v989ResetVisWrap = true;
  }

  window.superAdminFullResetClassMasterV989 = async function() {
    if (!isSuperAdminInspectingSchool()) {
      if (typeof showToast === "function") showToast("🔒 முதன்மை நிர்வாகி (Super Admin) மட்டுமே முழு மீட்டமைப்பு செய்ய முடியும்.", "#dc2626", true);
      return;
    }
    if (!activeSchoolSession || !activeSchoolSession.uNo) return;
    const uNo = String(activeSchoolSession.uNo).trim();
    const stdStr = String(_activeResultAnalysisStd || "10");
    const is12 = stdStr === "12";
    const schName = activeSchoolSession.nameTa || activeSchoolSession.nameEn || ("U.No " + uNo);

    const typed = prompt(
      `⚠️ எச்சரிக்கை — முழு மீட்டமைப்பு (FULL RESET)\n\n` +
      `பள்ளி: [${uNo}] ${schName}\n` +
      `வகுப்பு: ${stdStr}-ஆம் வகுப்பு\n\n` +
      `இப்பள்ளியின் ${stdStr}-ஆம் வகுப்பு அனைத்துப் பிரிவுகள், மாணவர் பெயர்ப்பட்டியல் மற்றும் அனைத்துத் தேர்வு மதிப்பெண்களும் D1-இல் நிரந்தரமாக நீக்கப்படும்.\n\n` +
      `உறுதிப்படுத்த இப்பள்ளியின் U.No எண் "${uNo}" என்பதைத் தட்டச்சு செய்க:`
    );
    if (typed === null) return;
    if (String(typed).trim() !== uNo) {
      if (typeof showToast === "function") showToast(`❌ U.No (${uNo}) பொருந்தவில்லை — நீக்கம் ரத்து செய்யப்பட்டது.`, "#d97706", true);
      return;
    }

    const btn = document.getElementById("raCmSuperAdminFullResetBtn");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ D1-இல் நீக்கப்படுகிறது..."; }

    try {
      const store = getExamResultAnalysisStore();
      const nowIso = new Date().toISOString();
      const cmKey = is12 ? "_classMaster12ByUNo" : "_classMasterByUNo";
      const emptyCm = {
        sections: [{ secId: "A", medium: "TM", teachers: {} }],
        roster: [],
        updatedAt: nowIso,
        fullResetByAdminAt: nowIso
      };

      // 1) Update local in-memory store cleanly
      if (!store[cmKey]) store[cmKey] = {};
      store[cmKey][uNo] = emptyCm;

      const isTerm12Key = (tk) => String(tk).endsWith("__STD12") || String(tk).startsWith("12TH_") || String(tk).startsWith("12_") || String(tk).includes("_12_") || String(tk).endsWith("_12");
      Object.keys(store).forEach(tk => {
        if (tk.startsWith("_")) return;
        if (is12 === isTerm12Key(tk) && store[tk] && store[tk][uNo]) {
          delete store[tk][uNo];
        }
      });

      // 2) Fetch existing D1 packet for this school ONLY to preserve the OTHER standard (10th vs 12th)
      const raPath = `ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(uNo)}`;
      let prevPkt = null;
      try {
        const pr = await fetch(buildFirebaseEndpoint(raPath));
        if (pr && pr.ok) prevPkt = await pr.json().catch(() => null);
      } catch (e) {}

      const preservedTerms = {};
      if (prevPkt && prevPkt.terms && typeof prevPkt.terms === "object") {
        Object.keys(prevPkt.terms).forEach(tk => {
          if (is12 !== isTerm12Key(tk)) preservedTerms[tk] = prevPkt.terms[tk];
        });
      }

      const cleanCloudPacket = {
        uNo: uNo,
        updatedAt: nowIso,
        fullResetByAdminAt: nowIso,
        cm10: is12 ? ((prevPkt && prevPkt.cm10) || (store._classMasterByUNo && store._classMasterByUNo[uNo]) || null) : emptyCm,
        cm12: is12 ? emptyCm : ((prevPkt && prevPkt.cm12) || (store._classMaster12ByUNo && store._classMaster12ByUNo[uNo]) || null),
        terms: preservedTerms
      };

      // 3) Authoritative DIRECT PUT to Cloudflare D1 (+ silent FB backup) — bypasses Collision Shield 100%!
      const putResp = await fetch(buildFirebaseEndpoint(raPath), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(cleanCloudPacket)
      });

      if (!putResp || !putResp.ok) {
        throw new Error("D1 PUT failed (" + (putResp ? putResp.status : "network") + ")");
      }

      if (typeof _mtStuFilterSec !== "undefined") _mtStuFilterSec = "ALL";
      if (typeof _raSelectedSecId !== "undefined") _raSelectedSecId = "A";
      if (window.__ceosvgD1CollCacheV982) {
        window.__ceosvgD1CollCacheV982.delete("ceosvg_live/exam_result_analysis_by_uno");
      }
      if (typeof cancelPendingDebouncedCloudSync === "function") {
        cancelPendingDebouncedCloudSync("examResultAnalysis2026", uNo);
      }
      try { safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", store, true); } catch (se) {}

      if (typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();
      if (typeof showToast === "function") {
        showToast(`✅ [${uNo}] ${stdStr}-ஆம் வகுப்பு அனைத்துப் பிரிவுகளும் மாணவர் விவரங்களும் D1-இல் நிரந்தரமாக நீக்கப்பட்டன!`, "#16a34a", true);
      }
    } catch (err) {
      console.error("[v11.14 Full Reset]", err);
      if (typeof showToast === "function") showToast("❌ D1 முழு மீட்டமைப்பில் பிழை: " + (err && err.message ? err.message : err), "#dc2626", true);
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "🗑️ அனைத்துப் பிரிவு & மாணவர் நீக்கு (Full Reset)"; }
      syncSuperAdminFullResetBtnVisibility();
    }
  };
})();
;

// --- [Extracted Script Block #52] ---
// v11.14: One-click Super Admin EBS 2026-27 Recovery from Cloudflare D1 (ceosvg_live/ebs_2026_27/* -> ceosvg_live/school_extra/* + optional Google Sheet sync)
window.recoverEbsFromD1BackupNodeV993 = async function() {
  try {
    const rawInput = prompt(
      "♻️ EBS 2026–27 தரவு மீட்பு (Cloudflare D1 ebs_2026_27 ➔ school_extra)\n\n" +
      "குறிப்பிட்ட பள்ளிகளின் U.No-களை கமா இட்டு உள்ளிடவும் (எ.கா: 163, 105)\n" +
      "அல்லது அனைத்துப் பள்ளிகளையும் மீட்க ALL என உள்ளிடவும்:",
      "163, 105"
    );
    if (rawInput === null) return;
    const cleaned = String(rawInput || "").trim().toUpperCase();
    if (!cleaned) return;
    const alsoSyncSheet = confirm(
      "மீட்டெடுக்கப்பட்ட பள்ளிகளின் F1–F4 விவரங்களைத் தனி EBS Google Sheet-இலும் (CEO_Sivagangai_EBS_2026_27_DB) உடனடியாகப் புதுப்பிக்கவா?"
    );

    const statusEl = document.getElementById("admEbsSyncProgressText");
    const setStatus = (msg) => {
      if (statusEl) { statusEl.style.display = "block"; statusEl.textContent = msg; }
      if (typeof showToast === "function") showToast(msg, "#b45309");
    };

    const hdrs = { "Content-Type": "application/json" };
    let tok = "";
    try {
      tok = (typeof window.getCfWorkerSessionToken === "function" ? window.getCfWorkerSessionToken() : "") ||
            (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
            (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
    } catch (_te) {}
    if (tok) {
      hdrs["Authorization"] = "Bearer " + tok;
      hdrs["X-CEOSVG-Token"] = tok;
    }

    let targetUNos = [];
    let ebsMap = {};
    let extraMap = {};

    if (cleaned === "ALL") {
      setStatus("⏳ Cloudflare D1-இலிருந்து அனைத்துப் பள்ளிகளின் ebs_2026_27 & school_extra தரவுகள் பெறப்படுகின்றன...");
      const [allEbs, allExt] = await Promise.all([
        typeof fetchFbSlice === "function" ? fetchFbSlice("ceosvg_live/ebs_2026_27") : Promise.resolve({}),
        typeof fetchFbSlice === "function" ? fetchFbSlice("ceosvg_live/school_extra") : Promise.resolve({})
      ]);
      ebsMap = (allEbs && typeof allEbs === "object") ? allEbs : {};
      extraMap = (allExt && typeof allExt === "object") ? allExt : {};
      targetUNos = Object.keys(ebsMap).filter(u => /^\d{1,4}$/.test(String(u).trim()));
    } else {
      targetUNos = cleaned.split(/[,\s]+/).map(x => x.trim()).filter(x => /^\d{1,4}$/.test(x));
      if (!targetUNos.length) {
        showPortalAlertToastV1131("⚠️ சரியான U.No எண்களை உள்ளிடவும் (எ.கா: 163, 105 அல்லது ALL).");
        return;
      }
      setStatus(`⏳ D1-இலிருந்து ${targetUNos.join(", ")} பள்ளிகளின் தரவுகள் பெறப்படுகின்றன...`);
      await Promise.all(targetUNos.map(async (u) => {
        const uEnc = encodeURIComponent(u);
        const [rEbs, rExt] = await Promise.all([
          fetch(buildFirebaseEndpoint("ceosvg_live/ebs_2026_27/" + uEnc), { headers: tok ? { "X-CEOSVG-Token": tok } : {} }).then(r => r.ok ? r.json() : null).catch(() => null),
          fetch(buildFirebaseEndpoint("ceosvg_live/school_extra/" + uEnc), { headers: tok ? { "X-CEOSVG-Token": tok } : {} }).then(r => r.ok ? r.json() : null).catch(() => null)
        ]);
        if (rEbs && typeof rEbs === "object") ebsMap[u] = rEbs;
        if (rExt && typeof rExt === "object") extraMap[u] = rExt;
      }));
    }

    if (!targetUNos.length) {
      showPortalAlertToastV1131("ℹ️ D1 ceosvg_live/ebs_2026_27 கணுவில் மீட்கக்கூடிய பள்ளிகள் எதுவும் இல்லை.");
      return;
    }

    let recoveredCount = 0;
    let totalProfilesRestored = 0;
    let sheetSyncedCount = 0;
    const reportLines = [];

    for (let i = 0; i < targetUNos.length; i++) {
      const u = targetUNos[i];
      const pkt = ebsMap[u];
      const curExt = extraMap[u] || (typeof schoolExtraDataStore !== "undefined" ? schoolExtraDataStore[u] : null) || {};
      if (!pkt || typeof pkt !== "object") {
        reportLines.push(`• U.No ${u}: ebs_2026_27 கணுவில் தரவு இல்லை`);
        continue;
      }
      // Seed local store with live D1 school_extra first, then smart-merge ebs_2026_27 packet on top
      if (typeof schoolExtraDataStore !== "undefined") {
        schoolExtraDataStore[u] = deepMergeSchoolExtraPreserveOtp(schoolExtraDataStore[u] || {}, curExt, u);
      }
      const beforeCount = Object.keys((((schoolExtraDataStore || {})[u] || {}).ebs2026 || {}).staffProfiles || {}).length;
      if (typeof mergeSingleSchoolEbs27PacketIntoLocal === "function") {
        mergeSingleSchoolEbs27PacketIntoLocal(u, pkt);
      }
      const mergedExt = (schoolExtraDataStore || {})[u] || {};
      if (!mergedExt.ebs2026) mergedExt.ebs2026 = {};
      // Sync lock flags cleanly
      const effLock = (mergedExt.ebs2026.finalLock && mergedExt.ebs2026.finalLock.locked)
        ? mergedExt.ebs2026.finalLock
        : ((mergedExt.ebs2026.hmFinalLock && mergedExt.ebs2026.hmFinalLock.locked) ? mergedExt.ebs2026.hmFinalLock : null);
      if (effLock) {
        mergedExt.ebs2026.finalLock = effLock;
        mergedExt.ebs2026.hmFinalLock = effLock;
      }
      mergedExt.updatedAt = Date.now();
      const afterCount = Object.keys(mergedExt.ebs2026.staffProfiles || {}).length;
      totalProfilesRestored += afterCount;

      // Direct atomic PUT to Cloudflare D1 ceosvg_live/school_extra/{u}
      const putRes = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(u)), {
        method: "PUT",
        headers: hdrs,
        body: JSON.stringify(mergedExt)
      }).catch(() => null);

      if (putRes && putRes.ok) {
        recoveredCount++;
        let sheetNote = "";
        if (alsoSyncSheet && typeof buildSchoolEbsSheetPacket === "function" && typeof sendToGoogleSheetBackend === "function") {
          try {
            const schObj = (typeof masterSchools !== "undefined" ? masterSchools : []).find(s => String(s.uNo) === u) || { uNo: u, sn: i + 1 };
            const sPkt = buildSchoolEbsSheetPacket(u, schObj.sn || 1);
            const ebsSheetId = typeof getDedicatedEbsSheetId === "function" ? getDedicatedEbsSheetId() : "";
            await sendToGoogleSheetBackend({
              action: "sync_ebs_school_data",
              ebsSheetId: ebsSheetId,
              uNo: u,
              f1Row: sPkt.f1Row,
              f2Row: sPkt.f2Row,
              f3Rows: sPkt.f3Rows,
              f4Rows: sPkt.f4Rows
            });
            sheetSyncedCount++;
            sheetNote = " + Google Sheet ஒத்திசைவு ✅";
          } catch (_gsE) {
            sheetNote = " (Sheet ஒத்திசைவு பிழை)";
          }
        }
        const hmName = (mergedExt.ebs2026.f1 && mergedExt.ebs2026.f1.hmName) ? mergedExt.ebs2026.f1.hmName : "-";
        const lockTxt = effLock ? "🔒 Locked" : "🔓 Open";
        reportLines.push(`• U.No ${u}: ✅ மீட்கப்பட்டது | HM: ${hmName} | பணியாளர்கள்: ${beforeCount} ➔ ${afterCount} | ${lockTxt}${sheetNote}`);
      } else {
        reportLines.push(`• U.No ${u}: ❌ D1 சேமிப்பு தோல்வி`);
      }
      if ((i + 1) % 5 === 0 || i === targetUNos.length - 1) {
        setStatus(`♻️ மீட்பு முன்னேற்றம்: ${i + 1}/${targetUNos.length} பள்ளிகள் (வெற்றி: ${recoveredCount})...`);
      }
    }

    // v11.14: Properly invalidate Map-based D1 collection cache + rebuild school_summary_index in D1!
    if (window.__ceosvgD1CollCacheV982) {
      if (typeof window.__ceosvgD1CollCacheV982.delete === "function") {
        window.__ceosvgD1CollCacheV982.delete("ceosvg_live/school_extra");
        window.__ceosvgD1CollCacheV982.delete("ceosvg_live/ebs_2026_27");
        window.__ceosvgD1CollCacheV982.delete("ceosvg_live/school_summary_index");
      } else {
        delete window.__ceosvgD1CollCacheV982["ceosvg_live/school_extra"];
        delete window.__ceosvgD1CollCacheV982["ceosvg_live/ebs_2026_27"];
        delete window.__ceosvgD1CollCacheV982["ceosvg_live/school_summary_index"];
      }
    }
    if (typeof safeSetStorage === "function" && typeof schoolExtraDataStore !== "undefined") {
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }
    if (typeof window.rebuildAll282SchoolSummaryIndexToFirebase === "function") {
      try {
        setStatus("⚡ 282 பள்ளி சுருக்க அட்டவணை (school_summary_index) D1-இல் புதுப்பிக்கப்படுகிறது...");
        await window.rebuildAll282SchoolSummaryIndexToFirebase(false);
      } catch (_siErr) {}
    }
    if (typeof renderAdminEbsMasterDashboard === "function") {
      try { renderAdminEbsMasterDashboard(); } catch (_re0) {}
    }
    if (typeof renderAdminEbsTrackerTable === "function") {
      try { renderAdminEbsTrackerTable(); } catch (_re) {}
    }

    const summary =
      `✅ EBS 2026–27 தரவு மீட்பு நிறைவடைந்தது!\n\n` +
      `• மீட்கப்பட்ட பள்ளிகள்: ${recoveredCount} / ${targetUNos.length}\n` +
      `• மொத்த பணியாளர் சுயவிவரங்கள்: ${totalProfilesRestored}\n` +
      (alsoSyncSheet ? `• Google Sheet ஒத்திசைக்கப்பட்டவை: ${sheetSyncedCount}\n` : "") +
      `\nவிவரம்:\n` + reportLines.slice(0, 25).join("\n") +
      (reportLines.length > 25 ? `\n...மேலும் ${reportLines.length - 25} பள்ளிகள்` : "");
    setStatus(`✅ EBS மீட்பு முடிந்தது: ${recoveredCount}/${targetUNos.length} பள்ளிகள் மீட்கப்பட்டன.`);
    showPortalAlertToastV1131(summary);
  } catch (err) {
    showPortalAlertToastV1131("❌ EBS மீட்பு பிழை: " + (err && err.message ? err.message : String(err)));
  }
};
;

// --- [Extracted Script Block #53] ---
// v11.14: Copy drop-in Google Apps Script Code.gs patch (LockService + F4 45-col header fix + trim 11,118 blank rows)
window.copyEbsLockServiceCodeGsPatchV994 = function() {
  const gsPatch = [
    "// ===========================================================================",
    "// CEOSVG Portal v11.14 — EBS 2026-27 Google Sheet Sync Patch (Code.gs)",
    "// Fixes: (1) LockService concurrency guard, (2) F4 45-column header shift,",
    "//        (3) Auto-delete 11,118+ trailing blank rows in F1/F2/F3/F4.",
    "// Call handleEbsSyncV994_(payload) inside doPost(e) when action is",
    "// 'sync_ebs_school_data' or 'sync_ebs_district_batch'.",
    "// ===========================================================================",
    "function trimTrailingBlankRowsV994_(sh, keepMinRows) {",
    "  if (!sh) return;",
    "  var lastDataRow = Math.max(keepMinRows || 1, sh.getLastRow());",
    "  var maxRows = sh.getMaxRows();",
    "  if (maxRows > lastDataRow + 5) {",
    "    sh.deleteRows(lastDataRow + 1, maxRows - lastDataRow);",
    "  }",
    "}",
    "",
    "function ensureHeaderRowV994_(sh, headers) {",
    "  if (!sh || !Array.isArray(headers) || !headers.length) return;",
    "  if (sh.getMaxColumns() < headers.length) {",
    "    sh.insertColumnsAfter(sh.getMaxColumns(), headers.length - sh.getMaxColumns());",
    "  }",
    "  sh.getRange(1, 1, 1, headers.length).setValues([headers]);",
    "}",
    "",
    "function replaceSchoolRowsAtomicV994_(sh, uNoColIdx, uNoStr, newRows, headers) {",
    "  if (!sh) return;",
    "  if (headers) ensureHeaderRowV994_(sh, headers);",
    "  var lastRow = sh.getLastRow();",
    "  var colCount = Math.max(sh.getLastColumn(), (headers ? headers.length : 1), (newRows && newRows[0] ? newRows[0].length : 1));",
    "  var kept = [];",
    "  if (lastRow > 1) {",
    "    var existing = sh.getRange(2, 1, lastRow - 1, colCount).getValues();",
    "    for (var i = 0; i < existing.length; i++) {",
    "      var row = existing[i];",
    "      var hasAny = false;",
    "      for (var c = 0; c < row.length; c++) { if (row[c] !== '' && row[c] !== null && row[c] !== undefined) { hasAny = true; break; } }",
    "      if (!hasAny) continue;",
    "      var cellUNo = String(row[uNoColIdx] || '').replace(/\\.0$/, '').trim();",
    "      if (cellUNo !== uNoStr) kept.push(row);",
    "    }",
    "  }",
    "  if (Array.isArray(newRows)) {",
    "    for (var j = 0; j < newRows.length; j++) {",
    "      var nr = newRows[j].slice();",
    "      while (nr.length < colCount) nr.push('');",
    "      kept.push(nr.slice(0, colCount));",
    "    }",
    "  }",
    "  if (lastRow > 1) sh.getRange(2, 1, lastRow - 1, colCount).clearContent();",
    "  if (kept.length > 0) {",
    "    if (sh.getMaxRows() < kept.length + 1) sh.insertRowsAfter(sh.getMaxRows(), (kept.length + 1) - sh.getMaxRows());",
    "    sh.getRange(2, 1, kept.length, colCount).setValues(kept);",
    "  }",
    "  trimTrailingBlankRowsV994_(sh, kept.length + 1);",
    "}",
    "",
    "function handleEbsSyncV994_(payload) {",
    "  var lock = LockService.getScriptLock();",
    "  if (!lock.tryLock(25000)) {",
    "    return { ok: false, busy: true, error: 'Sheet busy (LockService timeout). Retry shortly.' };",
    "  }",
    "  try {",
    "    var ss = SpreadsheetApp.openById(payload.ebsSheetId || '1EPyFeEoJRHg_7OFN8k9nY6VJSngoT3HicF2zcu9-fRc');",
    "    var shF1 = ss.getSheetByName('F1');",
    "    var shF2 = ss.getSheetByName('F2');",
    "    var shF3 = ss.getSheetByName('F3');",
    "    var shF4 = ss.getSheetByName('F4');",
    "    if (payload.action === 'sync_ebs_school_data') {",
    "      var uStr = String(payload.uNo || '').trim();",
    "      if (payload.f1Row && shF1) replaceSchoolRowsAtomicV994_(shF1, 0, uStr, [payload.f1Row], null);",
    "      if (payload.f2Row && shF2) replaceSchoolRowsAtomicV994_(shF2, 3, uStr, [payload.f2Row], null);",
    "      if (Array.isArray(payload.f3Rows) && shF3) replaceSchoolRowsAtomicV994_(shF3, 1, uStr, payload.f3Rows, null);",
    "      if (Array.isArray(payload.f4Rows) && shF4) replaceSchoolRowsAtomicV994_(shF4, 0, uStr, payload.f4Rows, payload.f4Headers || null);",
    "      SpreadsheetApp.flush();",
    "      return { ok: true, mode: 'v11.14_single', uNo: uStr };",
    "    }",
    "    if (payload.action === 'sync_ebs_district_batch') {",
    "      var writeBatch = function(sh, rows, headers, resetFirst) {",
    "        if (!sh) return;",
    "        if (resetFirst && headers) ensureHeaderRowV994_(sh, headers);",
    "        if (resetFirst) {",
    "          var lr = sh.getLastRow();",
    "          if (lr > 1) sh.getRange(2, 1, lr - 1, sh.getMaxColumns()).clearContent();",
    "          trimTrailingBlankRowsV994_(sh, 2);",
    "        }",
    "        if (Array.isArray(rows) && rows.length > 0) {",
    "          var cols = Math.max(rows[0].length, headers ? headers.length : 0);",
    "          var norm = rows.map(function(r) { var a = r.slice(); while (a.length < cols) a.push(''); return a.slice(0, cols); });",
    "          var startRow = resetFirst ? 2 : (sh.getLastRow() + 1);",
    "          if (sh.getMaxRows() < startRow + norm.length - 1) sh.insertRowsAfter(sh.getMaxRows(), (startRow + norm.length - 1) - sh.getMaxRows());",
    "          sh.getRange(startRow, 1, norm.length, cols).setValues(norm);",
    "        }",
    "        if (payload.cleanBlankRows || payload.isLastBatch) trimTrailingBlankRowsV994_(sh, Math.max(2, sh.getLastRow()));",
    "      };",
    "      if (payload.isFirstBatch) {",
    "        if (Array.isArray(payload.f1Rows) && payload.f1Rows.length) writeBatch(shF1, payload.f1Rows, payload.f1Headers, true);",
    "        if (Array.isArray(payload.f2Rows)) writeBatch(shF2, payload.f2Rows, payload.f2Headers, true);",
    "      }",
    "      writeBatch(shF3, payload.f3Rows || [], payload.f3Headers, Boolean(payload.isFirstBatch));",
    "      writeBatch(shF4, payload.f4Rows || [], payload.f4Headers, Boolean(payload.isFirstBatch));",
    "      SpreadsheetApp.flush();",
    "      return { ok: true, mode: 'v11.14_batch', f3: (payload.f3Rows || []).length, f4: (payload.f4Rows || []).length };",
    "    }",
    "    return { ok: false, error: 'Unknown EBS action' };",
    "  } finally {",
    "    lock.releaseLock();",
    "  }",
    "}"
  ].join("\n");
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(gsPatch).then(() => {
      if (typeof showToast === "function") showToast("✅ v11.14 Code.gs EBS LockService + F4 Fix குறியீடு நகலெடுக்கப்பட்டது!", "#16a34a");
      else showPortalAlertToastV1131("✅ v11.14 Code.gs குறியீடு நகலெடுக்கப்பட்டது!");
    }).catch(() => prompt("கீழ்க்கண்ட v11.14 Code.gs குறியீட்டை நகலெடுக்கவும்:", gsPatch));
  } else {
    prompt("கீழ்க்கண்ட v11.14 Code.gs குறியீட்டை நகலெடுக்கவும்:", gsPatch);
  }
};
;

// --- [Extracted Script Block #54] ---
(function() {
  function isAdminViewActiveV997() {
    if (typeof isAdminLoggedIn !== "undefined" && isAdminLoggedIn) return true;
    const admPane = document.getElementById("adminPanel") || document.getElementById("admMainPortalChooser") || document.getElementById("admSectionSchoolMaster");
    if (admPane && admPane.offsetParent !== null) return true;
    return false;
  }
  function syncGlobalTopLeftNavV997() {
    const bar = document.getElementById("ceosvgGlobalTopLeftNavV997");
    if (bar) bar.style.display = "none";
    const hdrLogout = document.getElementById("headerBannerLogoutBtnV1226");
    if (!hdrLogout) return;
    const isCt = Boolean(window.activeClassTeacherSession);
    const isSch = Boolean(typeof activeSchoolSession !== "undefined" && activeSchoolSession);
    const isAdm = isAdminViewActiveV997();
    hdrLogout.style.display = (isCt || isSch || isAdm) ? "inline-flex" : "none";
  }
  window.ceosvgGlobalHomeClickV997 = function() {
    if (window.activeClassTeacherSession) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (isAdminViewActiveV997()) {
      const chooser = document.getElementById("admMainPortalChooser");
      const secSch = document.getElementById("admSectionSchoolMaster");
      if (chooser) chooser.style.display = "block";
      if (secSch) secSch.style.display = "none";
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    if (typeof activeSchoolSession !== "undefined" && activeSchoolSession) {
      try { if (typeof closeSchoolEbsStandaloneMode === "function") closeSchoolEbsStandaloneMode(); } catch (_e1) {}
      try { if (typeof closeSchoolMidTermStandaloneMode === "function") closeSchoolMidTermStandaloneMode(); } catch (_e2) {}
      try { if (typeof switchSchoolTab === "function") switchSchoolTab("dashboard"); } catch (_e3) {}
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  window.ceosvgGlobalLogoutClickV997 = function() {
    if (window.activeClassTeacherSession && typeof logoutClassTeacher === "function") {
      logoutClassTeacher();
    } else if (isAdminViewActiveV997() && typeof logoutAdmin === "function") {
      logoutAdmin();
    } else if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && typeof logoutSchool === "function") {
      logoutSchool();
    }
    setTimeout(syncGlobalTopLeftNavV997, 150);
  };
  document.addEventListener("DOMContentLoaded", syncGlobalTopLeftNavV997);
  if (window.CEOSVG_MASTER_SCHEDULER && typeof window.CEOSVG_MASTER_SCHEDULER.register === "function") {
    window.CEOSVG_MASTER_SCHEDULER.register("global_top_left_nav_sync", syncGlobalTopLeftNavV997, 1000, { runOnWake: true });
  } else {
    setInterval(syncGlobalTopLeftNavV997, 1000);
  }
})();
;

// --- [Extracted Script Block #55] ---
// v11.14: Guarantee U.No 268 (Sivagangai District Model HSS) in School Master + Full Seniority List for Exams Section Clerk (CLERK_EXAM)
(function() {
  if (window.__ceosvgV998Applied) return;
  window.__ceosvgV998Applied = true;

  const MODEL_SCHOOL_268 = {
    sn: 282,
    uNo: "268",
    udiseNo: "33230104204",
    dgeNo: "208SVGI9101",
    block: "12 Sivagangai",
    assembly: "186 Sivaganga",
    nameEn: "SIVAGANGAI DISTRICT MODEL SCHOOL, ENATHI-THIRUMANJOLAI",
    nameTa: "சிவகங்கை மாவட்டம் அரசு மாதிரி மேல்நிலைப்பள்ளி சிவகங்கை",
    mgmt1: "1G",
    mgmt2: "1",
    mgmt3: "",
    level: "HSS",
    centre10: "208052",
    centre12: "208080",
    hmName: "KALIDOSS R",
    hmTa: "திரு.இரா.காளிதாஸ்",
    mobile: "9965287803",
    email: "ms.sivagangai@tnschools.gov.in",
    isExamCentre: true
  };

  window.ensureModelSchool268InMasterSchoolsV998 = function() {
    try {
      if (!Array.isArray(masterSchools)) return;
      const existing = masterSchools.find(s => s && (String(s.uNo).trim() === "268" || String(s.udiseNo || "").trim() === "33230104204"));
      if (!existing) {
        // Insert cleanly right after U.No 267 if present, else append
        const idx267 = masterSchools.findIndex(s => s && String(s.uNo).trim() === "267");
        if (idx267 >= 0) masterSchools.splice(idx267 + 1, 0, Object.assign({}, MODEL_SCHOOL_268));
        else masterSchools.push(Object.assign({}, MODEL_SCHOOL_268));
        if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools, true);
      } else {
        if (!existing.nameTa || existing.nameTa === existing.nameEn) existing.nameTa = MODEL_SCHOOL_268.nameTa;
        if (!existing.hmName || existing.hmName === "HEADMASTER") existing.hmName = MODEL_SCHOOL_268.hmName;
        if (!existing.mobile) existing.mobile = MODEL_SCHOOL_268.mobile;
        if (!existing.email) existing.email = MODEL_SCHOOL_268.email;
        if (!existing.centre10) existing.centre10 = MODEL_SCHOOL_268.centre10;
        if (!existing.centre12) existing.centre12 = MODEL_SCHOOL_268.centre12;
      }
    } catch (_e268) {}
  };

  // Hook mergeSchoolsIntoMasterList so 268 is never dropped after remote pulls
  if (typeof mergeSchoolsIntoMasterList === "function") {
    const _origMerge = mergeSchoolsIntoMasterList;
    mergeSchoolsIntoMasterList = function() {
      const res = _origMerge.apply(this, arguments);
      window.ensureModelSchool268InMasterSchoolsV998();
      return res;
    };
  }
  window.ensureModelSchool268InMasterSchoolsV998();
  document.addEventListener("DOMContentLoaded", window.ensureModelSchool268InMasterSchoolsV998);

  // Helper: detect Exams Section Clerk (CLERK_EXAM)
  function isExamsClerkActiveV998() {
    try {
      const u = (typeof activeAdminOfficerSession !== "undefined" && activeAdminOfficerSession)
        ? activeAdminOfficerSession
        : (typeof safeGetStorage === "function" ? safeGetStorage("CEOSVG_ACTIVE_OFFICER_USER", null) : null);
      if (!u || typeof u !== "object" || u._isSuperAdminPreview) return false;
      return Boolean(u.rolePreset === "CLERK_EXAM" || u.id === "OU_CLERK_EXAM" || /clerk_exam/i.test(String(u.username || "")));
    } catch (_e) { return false; }
  }

  // Ensure CLERK_EXAM always gets FULL Seniority List (all 7,081 staff + Seniority Config Box visible) when opening emisStaff or seniorityList
  if (typeof openAdminModule === "function") {
    const _origOpenMod998 = openAdminModule;
    openAdminModule = function(modKey) {
      if (isExamsClerkActiveV998() && (modKey === "emisStaff" || modKey === "seniorityList")) {
        const res = _origOpenMod998.call(this, "seniorityList");
        try {
          if (typeof isSeniorityMode !== "undefined") isSeniorityMode = true;
          const senBox = document.getElementById("admSeniorityConfigBox");
          if (senBox) senBox.style.display = "block";
          if (typeof updateSeniorityModeUI === "function") updateSeniorityModeUI();
          if (typeof window.loadAllEmisEbsFromD1ForAdmin === "function") {
            Promise.resolve(window.loadAllEmisEbsFromD1ForAdmin(false)).then(() => {
              if (typeof getDistrictAllStaffList === "function") getDistrictAllStaffList(true);
              if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
            }).catch(() => {});
          } else if (typeof applyAdminStaffFiltersAndRender === "function") {
            applyAdminStaffFiltersAndRender();
          }
        } catch (_se) {}
        return res;
      }
      return _origOpenMod998.apply(this, arguments);
    };
  }

  if (typeof switchAdminTab === "function") {
    const _origSwitchTab998 = switchAdminTab;
    switchAdminTab = function(tabKey) {
      if (isExamsClerkActiveV998() && tabKey === "teacherMaster") {
        tabKey = "seniorityList";
      }
      const res = _origSwitchTab998.call(this, tabKey);
      if (tabKey === "seniorityList") {
        try {
          if (typeof isSeniorityMode !== "undefined") isSeniorityMode = true;
          const senBox = document.getElementById("admSeniorityConfigBox");
          if (senBox) senBox.style.display = "block";
          if (typeof updateSeniorityModeUI === "function") updateSeniorityModeUI();
          const hEl = document.getElementById("admTeacherMasterMainHeading");
          if (hEl) hEl.textContent = "🎖️ பணிமூப்புப் பட்டியல் – சிவகங்கை மாவட்ட ஆசிரியர் & பணியாளர் முன்னுரிமைப் பட்டியல் (Seniority Panel)";
          if (typeof window.loadAllEmisEbsFromD1ForAdmin === "function") {
            Promise.resolve(window.loadAllEmisEbsFromD1ForAdmin(false)).then(() => {
              if (typeof getDistrictAllStaffList === "function") getDistrictAllStaffList(true);
              if (typeof applyAdminStaffFiltersAndRender === "function") applyAdminStaffFiltersAndRender();
            }).catch(() => {});
          }
        } catch (_st) {}
      }
      if (tabKey === "directory") {
        window.ensureModelSchool268InMasterSchoolsV998();
        if (typeof renderAdminDirectoryTable === "function") {
          try { renderAdminDirectoryTable(); } catch (_rd) {}
        }
      }
      return res;
    };
  }
})();
;

// --- [Extracted Script Block #56] ---
// v11.14: Sync Result Analysis 12th Groups with HSS_GROUP_MASTER + Separate Electrical (2972), Electronics (2973) & Agri Practical (2980)
(function() {
  if (window.__ceosvgV1000VocGroupsApplied) return;
  window.__ceosvgV1000VocGroupsApplied = true;

  function mapMasterSubNameToKeyV1000(rawName, groupCode) {
    const s = String(rawName || "").trim().toUpperCase();
    const gc = String(groupCode || "").trim();
    if (!s) return "OTH1";
    if (s.includes("PHYSICS")) return "PHY";
    if (s.includes("CHEMISTRY")) return "CHE";
    if (s.includes("MICRO")) return "OTH1";
    if (s.includes("BIOLOGY")) return "BIO";
    if (s.includes("BOTANY")) return "BOT";
    if (s.includes("ZOOLOGY")) return "ZOO";
    if (s.includes("COMPUTER SCIENCE") || s.includes("COMP.SCI")) return "CS";
    if (s.includes("COMPUTER APP") || s.includes("COM.APP")) return "CA";
    if (s.includes("BUSINESS MATH")) return "BM";
    if (s.includes("MATHEMATICS") || s === "MATHS") return "MAT";
    if (s.includes("HISTORY")) return "HIS";
    if (s.includes("ECONOMICS")) return "ECO";
    if (s.includes("COMMERCE")) return "COM";
    if (s.includes("ACCOUNTANCY")) return "ACC";
    if (s.includes("ADVANCED TAMIL") || s.includes("ADV.TAMIL")) return "AT";
    if (s.includes("EMPLOYABILITY")) return "ES";
    if (s.includes("ELECTRICAL")) return s.includes("PRA") ? "ELEC_PR" : "ELEC_TH";
    if (s.includes("ELECTRONICS")) return s.includes("PRA") ? "ELX_PR" : "ELX_TH";
    if (s.includes("MECHANICAL") || s.includes("BME")) return s.includes("PRA") ? "OTH2" : "BME";
    if (s.includes("AGRICULTURAL") || s.includes("AGRI")) return s.includes("PRA") ? "AGRI_PR" : "AGRI";
    if (s.includes("NURSING")) return s.includes("PRA") ? "OTH2" : "OTH1";
    if (s.includes("OFFICE MANAGEMENT")) return "OTH1";
    if (s.includes("TYPOGRAPHY") || s.includes("AUDITING")) return "OTH2";
    return gc === "2972" ? "ELEC_TH" : (gc === "2973" ? "ELX_TH" : "OTH1");
  }

  window.getSyncedHsc12GroupPresetsV1000 = function() {
    const masterList = (typeof hssGroupMasterStore !== "undefined" && Array.isArray(hssGroupMasterStore) && hssGroupMasterStore.length > 0)
      ? hssGroupMasterStore
      : [];
    if (!masterList.length) return HSC12_GROUP_PRESETS;
    return masterList.map(g => {
      const dge = String(g.groupCode || "").trim();
      const existingPreset = HSC12_GROUP_PRESETS.find(p => String(p.dgeGroup) === dge);
      const cleanName = String(g.groupName || "").replace(/ELECTIRCAL/gi, "ELECTRICAL").replace(/BUSINEES/gi, "BUSINESS").trim();
      const cat = String(g.category || (existingPreset ? existingPreset.stream : "ARTS")).toUpperCase();
      const subs = existingPreset
        ? existingPreset.subs.slice()
        : [
            mapMasterSubNameToKeyV1000(g.sub3, dge),
            mapMasterSubNameToKeyV1000(g.sub4, dge),
            mapMasterSubNameToKeyV1000(g.sub5, dge),
            mapMasterSubNameToKeyV1000(g.sub6, dge)
          ];
      const code = existingPreset ? existingPreset.code : (`${cat}/${dge}/${cleanName}`).replace(/\s+/g, "_");
      const majorDisp = String(g.majorSubjects || "").trim();
      const label = `${dge} - ${cleanName} (${cat})${majorDisp ? " — " + majorDisp : ""}`;
      return {
        dgeGroup: dge,
        code: code,
        label: label,
        stream: cat === "SCIENCE" ? "SCIENCE" : (cat === "VOCATIONAL" ? "VOCATIONAL" : "ARTS"),
        subs: subs
      };
    });
  };

  function detectVocSectionTypeV1000(sec) {
    if (!sec || typeof sec !== "object") return "";
    const dg = String(sec.dgeGroup || "").trim();
    const hay = [sec.groupCode, sec.secName, sec.groupName, sec.groupLabel, sec.label, sec.secId].map(x => String(x || "")).join(" ").toUpperCase();
    if (dg === "2973" || hay.includes("ELECTRONIC") || /\bELX\b/.test(hay)) return "2973";
    if (dg === "2972" || hay.includes("ELECTRICAL") || hay.includes("ELECTIRCAL") || /\bELEC\b/.test(hay)) return "2972";
    if (dg === "2980" || hay.includes("AGRI")) return "2980";
    // Fallback: if section subjects are [MAT, OTH1, OTH2, ES] (Vocational Electrical/Electronics signature)
    const gs = Array.isArray(sec.groupSubjects) ? sec.groupSubjects : [];
    if (gs.includes("MAT") && gs.includes("ES") && gs.includes("OTH1") && gs.includes("OTH2")) {
      return "2972";
    }
    if (gs.includes("AGRI") && gs.includes("OTH2")) {
      return "2980";
    }
    return "";
  }

  window.migrateSchool12thVocationalKeysV1000 = function(rec) {
    if (!rec || typeof rec !== "object") return rec;
    const secs = Array.isArray(rec.sections) ? rec.sections : [];
    const secVocMap = {};
    secs.forEach(sec => {
      const vt = detectVocSectionTypeV1000(sec);
      if (!vt) return;
      secVocMap[String(sec.secId || "").trim().toUpperCase()] = vt;
      if (Array.isArray(sec.groupSubjects)) {
        sec.groupSubjects = sec.groupSubjects.map(k => {
          if (vt === "2972") return k === "OTH1" ? "ELEC_TH" : (k === "OTH2" ? "ELEC_PR" : k);
          if (vt === "2973") return k === "OTH1" ? "ELX_TH" : (k === "OTH2" ? "ELX_PR" : k);
          if (vt === "2980") return k === "OTH2" ? "AGRI_PR" : k;
          return k;
        });
      }
    });
    if (Object.keys(secVocMap).length === 0) return rec;
    const students = Array.isArray(rec.students) ? rec.students : [];
    students.forEach(st => {
      if (!st || typeof st !== "object") return;
      const stSecKey = String(st.section || "").trim().toUpperCase();
      let vt = secVocMap[stSecKey];
      if (!vt && st.marks && (st.marks.OTH1 !== undefined || st.marks.OTH2 !== undefined)) {
        // Fallback by student groupCode if section key differed
        const stHay = String(st.groupCode || st.dgeGroup || "").toUpperCase();
        if (stHay.includes("2973") || stHay.includes("ELECTRONIC")) vt = "2973";
        else if (stHay.includes("2972") || stHay.includes("ELEC")) vt = "2972";
        else if (stHay.includes("2980") || stHay.includes("AGRI")) vt = "2980";
      }
      if (!vt) return;
      const moveKey = (obj, fromK, toK) => {
        if (!obj || typeof obj !== "object") return;
        if (obj[toK] === undefined && obj[fromK] !== undefined) {
          obj[toK] = obj[fromK];
          delete obj[fromK];
        }
      };
      if (vt === "2972") {
        moveKey(st.marks, "OTH1", "ELEC_TH");
        moveKey(st.marks, "OTH2", "ELEC_PR");
        moveKey(st.markParts, "OTH1", "ELEC_TH");
        moveKey(st.markParts, "OTH2", "ELEC_PR");
      } else if (vt === "2973") {
        moveKey(st.marks, "OTH1", "ELX_TH");
        moveKey(st.marks, "OTH2", "ELX_PR");
        moveKey(st.markParts, "OTH1", "ELX_TH");
        moveKey(st.markParts, "OTH2", "ELX_PR");
      } else if (vt === "2980") {
        moveKey(st.marks, "OTH2", "AGRI_PR");
        moveKey(st.markParts, "OTH2", "AGRI_PR");
      }
    });
    return rec;
  };

  if (typeof getSchool12thExamRecord === "function") {
    const _origGet12Rec = getSchool12thExamRecord;
    getSchool12thExamRecord = function(uNo, termKey) {
      const rec = _origGet12Rec.apply(this, arguments);
      return window.migrateSchool12thVocationalKeysV1000(rec);
    };
  }
})();
;

// --- [Extracted Script Block #57] ---
// v11.14: School-side Request Restore for Approved Deleted Staff -> Admin Approval -> Permanent D1 Restore
window.requestSchoolStaffRestoreV1004 = async function(uNo, emisId, reqId) {
  try {
    uNo = String(uNo || (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) || "").trim();
    emisId = String(emisId || "").trim();
    if (!uNo || !emisId) return;
    const reason = prompt(
      `♻️ நீக்கப்பட்ட ஆசிரியரை (EMIS: ${emisId}) மீண்டும் பள்ளியில் இணைக்க மாவட்ட நிர்வாகிக்குக் கோரிக்கை அனுப்பவா?\n\nகாரணத்தைக் குறிப்பிடவும்:`,
      "தவறுதலாக நீக்கப்பட்டது / பணியில் மீண்டும் சேர்ந்துள்ளார்"
    );
    if (reason === null) return;
    if (!Array.isArray(staffDeleteRequests)) return;
    const target = staffDeleteRequests.find(r =>
      r && String(r.uNo).trim() === uNo &&
      String(r.emisId || r.staffRecordId || "").trim() === emisId &&
      (!reqId || String(r.reqId || "") === String(reqId))
    ) || staffDeleteRequests.find(r =>
      r && String(r.uNo).trim() === uNo && String(r.emisId || r.staffRecordId || "").trim() === emisId
    );
    if (!target) {
      if (typeof showToast === "function") showToast("⚠️ சம்பந்தப்பட்ட நீக்கப் பதிவு கிடைக்கவில்லை.", "#dc2626", true);
      return;
    }
    target.restoreRequested = true;
    target.restoreRequestReason = String(reason || "தவறுதலாக நீக்கப்பட்டது / பணியில் மீண்டும் சேர்ந்துள்ளார்").trim();
    target.restoreRequestedAt = new Date().toISOString();
    safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, true);

    const hdrs = { "Content-Type": "application/json" };
    try {
      const tok = (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
                  (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
      if (tok) { hdrs["Authorization"] = "Bearer " + tok; hdrs["X-CEOSVG-Token"] = tok; }
    } catch (_t) {}

    if (typeof buildFirebaseEndpoint === "function") {
      await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_DELETE_REQUESTS"), {
        method: "PUT",
        headers: hdrs,
        body: JSON.stringify(staffDeleteRequests)
      }).catch(() => {});
    }
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, `School [${uNo}] requested restore for staff [${emisId}]`, uNo);
    }
    if (typeof showToast === "function") {
      showToast(`🔔 ஆசிரியர் (EMIS: ${emisId}) மீள்-இணைப்புக் கோரிக்கை மாவட்ட நிர்வாகிக்கு அனுப்பப்பட்டது!`, "#0284c7", true);
    }
    if (typeof renderSchoolEbs2026Module === "function") renderSchoolEbs2026Module();
  } catch (err) {
    console.error("[v11.14 Request Staff Restore]", err);
    if (typeof showToast === "function") showToast("❌ கோரிக்கை அனுப்புவதில் பிழை!", "#dc2626", true);
  }
};
;

// --- [Extracted Script Block #58] ---
// v11.14: Direct School-Side Restore from Permanent EMIS Staff Data + Auto-Unblock in Add Staff EMIS Search
window.schoolDirectRestoreFromEmisV1006 = async function(uNo, staffId) {
  try {
    uNo = String(uNo || (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) || "").trim();
    staffId = String(staffId || "").trim();
    if (!uNo || !staffId) return;
    if (!confirm(`♻️ நீக்கப்பட்ட ஆசிரியரை (EMIS: ${staffId}) நிரந்தர EMIS தரவிலிருந்து மீண்டும் இப்பள்ளியில் [${uNo}] இணைக்கவா?`)) return;

    const hdrs = { "Content-Type": "application/json" };
    try {
      const tok = (typeof localStorage !== "undefined" ? localStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") ||
                  (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
      if (tok) { hdrs["Authorization"] = "Bearer " + tok; hdrs["X-CEOSVG-Token"] = tok; }
    } catch (_t) {}

    // 1) Try to pull permanent EMIS record for this school from Cloudflare D1 if not already hydrated
    let emisFound = null;
    try {
      const emisData = (typeof getEmisStaffData === "function") ? getEmisStaffData() : null;
      const rows = (emisData && emisData.byUNo) ? (emisData.byUNo[uNo] || emisData.byUNo[uNo.replace(/^0+/, "")] || []) : [];
      const pool = (emisData && emisData.pool) || [];
      const hit = rows.find(r => r && String(r[1] || "").trim() === staffId);
      if (hit) {
        emisFound = {
          id: staffId, staffId: staffId,
          isTeaching: hit[0] === 1,
          name: String(hit[2] || "").trim(),
          desig: pool[hit[3]] || "BT ASSISTANT",
          gender: hit[4] === "F" ? "Female" : "Male",
          dob: hit[5] || "",
          nature: hit[6] === "R" ? "Regular (Govt.Salaried )" : "Contract",
          subject: pool[hit[7]] || "-",
          qualification: pool[hit[9]] || "-",
          dojService: hit[10] || "", dojPresPost: hit[11] || "", dojSchool: hit[12] || hit[10] || "",
          nameTa: String(hit[13] || ""), ifhrmsId: String(hit[14] || ""), prefix: String(hit[15] || ""),
          email: String(hit[16] || ""), mobile: String(hit[17] || "")
        };
      }
    } catch (_emErr) {}

    // 2) Clear ALL 4 deletion guards & restore permanently via restoreArchivedStaffMember
    if (typeof restoreArchivedStaffMember === "function") {
      await restoreArchivedStaffMember(uNo, staffId);
    }

    // 3) Enrich restored staff entry with permanent EMIS fields if found
    if (emisFound) {
      const ext = getSchoolExtra(uNo);
      if (!ext.ebs2026) ext.ebs2026 = {};
      if (!ext.ebs2026.staffProfiles) ext.ebs2026.staffProfiles = {};
      ext.ebs2026.staffProfiles[staffId] = Object.assign({}, emisFound, ext.ebs2026.staffProfiles[staffId] || {});
      if (!Array.isArray(ext.staff)) ext.staff = [];
      const idx = ext.staff.findIndex(x => x && String(x.id || x.staffId || "").trim() === staffId);
      if (idx >= 0) ext.staff[idx] = Object.assign({}, emisFound, ext.staff[idx]);
      else ext.staff.push(Object.assign({}, emisFound));
      ext.updatedAt = Date.now();
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
      if (typeof saveSchoolEbs2026Data === "function") await saveSchoolEbs2026Data(false, uNo);
    }

    if (typeof renderSchoolEbs2026Module === "function") renderSchoolEbs2026Module();
    if (typeof showToast === "function") {
      showToast(`✅ ஆசிரியர் (EMIS: ${staffId}) நிரந்தர EMIS தரவிலிருந்து இப்பள்ளியில் மீண்டும் இணைக்கப்பட்டார்!`, "#16a34a", true);
    }
  } catch (err) {
    console.error("[v11.14 Direct School EMIS Restore]", err);
    if (typeof showToast === "function") showToast("❌ மீள்-இணைப்பில் பிழை: " + (err && err.message ? err.message : String(err)), "#dc2626", true);
  }
};

// Also hook selectSearchedEmisStaffForEbs so searching & adding ANY previously deleted EMIS teacher automatically unblocks & restores them!
(function() {
  if (typeof selectSearchedEmisStaffForEbs === "function" && !selectSearchedEmisStaffForEbs.__v1006Wrapped) {
    const _origSel = selectSearchedEmisStaffForEbs;
    selectSearchedEmisStaffForEbs = function(idx) {
      try {
        const list = (typeof _lastEmisAddStaffSearchMatches !== "undefined" && Array.isArray(_lastEmisAddStaffSearchMatches)) ? _lastEmisAddStaffSearchMatches : [];
        const picked = list[idx];
        const sid = picked && String(picked.staffId || picked.id || "").trim();
        const curU = String((typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) || "").trim();
        if (sid && curU) {
          const ext = getSchoolExtra(curU);
          if (ext && ext.ebs2026) {
            if (Array.isArray(ext.ebs2026.removedStaffIds)) {
              ext.ebs2026.removedStaffIds = ext.ebs2026.removedStaffIds.filter(x => String(x).trim() !== sid);
            }
            if (!Array.isArray(ext.ebs2026.restoredStaffIds)) ext.ebs2026.restoredStaffIds = [];
            if (!ext.ebs2026.restoredStaffIds.includes(sid)) ext.ebs2026.restoredStaffIds.push(sid);
          }
          const delMap = (typeof getGlobalEmisDeletedStaffMap === "function") ? getGlobalEmisDeletedStaffMap() : {};
          if (delMap && delMap[sid]) { delete delMap[sid]; safeSetStorage("CEOSVG_EMIS_DELETED_MAP_V1", delMap, true); }
          const ovStore = safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {};
          if (ovStore[sid]) { delete ovStore[sid].deleted; ovStore[sid].uNo = curU; safeSetStorage("CEOSVG_STAFF_OVERRIDES", ovStore, true); }
          if (Array.isArray(staffDeleteRequests)) {
            staffDeleteRequests.forEach(r => {
              if (r && String(r.uNo).trim() === curU && String(r.emisId || r.staffRecordId || "").trim() === sid && r.status === "APPROVED") {
                r.status = "RESTORED"; r.restoreRequested = false;
              }
            });
            safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, true);
          }
        }
      } catch (_uErr) {}
      return _origSel.apply(this, arguments);
    };
    selectSearchedEmisStaffForEbs.__v1006Wrapped = true;
  }
})();
;

// --- [Extracted Script Block #59] ---
window.adminForcePermanentDeleteRestoredStaffV1015 = async function(uNo, staffId, reqId) {
  uNo = String(uNo || "").trim();
  const sid = String(staffId || "").trim();
  reqId = String(reqId || "").trim();
  if (!uNo || !sid) return;
  if (!confirm(`⚠️ பள்ளி [U.No: ${uNo}] பட்டியலிலிருந்து பணியாளர் (${sid}) நிரந்தரமாக நீக்கப்படுவார் (மீண்டும் திரும்ப வராதவாறு). தொடரவா?`)) return;

  const nowTs = Date.now();
  const todayDmy = (typeof formatDateDisplayDMY === "function") ? formatDateDisplayDMY(new Date().toISOString().slice(0, 10)) : new Date().toISOString().slice(0, 10);

  // 1. Update school_extra: remove from restoredStaffIds, staff, addedStaff; add to removedStaffIds & deletedAtMap[sid] = nowTs
  const extra = (typeof getSchoolExtra === "function") ? getSchoolExtra(uNo) : null;
  if (extra) {
    if (!extra.ebs2026) extra.ebs2026 = {};
    if (!Array.isArray(extra.ebs2026.removedStaffIds)) extra.ebs2026.removedStaffIds = [];
    if (!extra.ebs2026.removedStaffIds.includes(sid)) extra.ebs2026.removedStaffIds.push(sid);
    if (Array.isArray(extra.ebs2026.restoredStaffIds)) {
      extra.ebs2026.restoredStaffIds = extra.ebs2026.restoredStaffIds.filter(x => String(x).trim() !== sid);
    }
    if (!extra.ebs2026.deletedAtMap || typeof extra.ebs2026.deletedAtMap !== "object") extra.ebs2026.deletedAtMap = {};
    extra.ebs2026.deletedAtMap[sid] = nowTs;
    if (Array.isArray(extra.staff)) {
      extra.staff = extra.staff.filter(st => String(st && (st.id || st.staffId) || "").trim() !== sid);
    }
    if (Array.isArray(extra.ebs2026.addedStaff)) {
      extra.ebs2026.addedStaff = extra.ebs2026.addedStaff.filter(st => String(st && (st.id || st.staffId) || "").trim() !== sid);
    }
    if (extra.ebs2026.staffProfiles && extra.ebs2026.staffProfiles[sid]) {
      delete extra.ebs2026.staffProfiles[sid];
    }
    extra.updatedAt = new Date().toISOString();
    if (typeof safeSetStorage === "function" && typeof schoolExtraDataStore !== "undefined") {
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }
  }

  // 2. Mark deleted in CEOSVG_STAFF_OVERRIDES & CEOSVG_EMIS_DELETED_MAP_V1
  const ovMap = (typeof safeGetStorage === "function") ? (safeGetStorage("CEOSVG_STAFF_OVERRIDES", {}) || {}) : {};
  ovMap[sid] = Object.assign({}, ovMap[sid] || {}, { deleted: true, deletedAt: new Date().toISOString(), uNo: "" });
  if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_STAFF_OVERRIDES", ovMap, true);

  const emisDel = (typeof getGlobalEmisDeletedStaffMap === "function") ? Object.assign({}, getGlobalEmisDeletedStaffMap()) : {};
  emisDel[sid] = { deleted: true, uNo: uNo, deletedAt: new Date().toISOString() };
  if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_EMIS_DELETED_MAP_V1", emisDel, true);
  if (typeof _cachedEmisDeletedMap !== "undefined") _cachedEmisDeletedMap = emisDel;

  // 3. Update Delete Request & Resolved Map so it NEVER reverts to RESTORED
  let targetReq = null;
  if (Array.isArray(staffDeleteRequests)) {
    staffDeleteRequests.forEach(r => {
      if (!r) return;
      if ((reqId && r.reqId === reqId) || (String(r.uNo).trim() === uNo && String(r.emisId || r.staffRecordId || "").trim() === sid)) {
        r.status = "APPROVED";
        r.resolvedAt = todayDmy;
        r.resolvedTimestamp = nowTs;
        r.restoreRequested = false;
        delete r.restoredAt;
        targetReq = r;
      }
    });
    if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_DELETE_REQUESTS", staffDeleteRequests, true);
  }
  const resMap = (typeof getResolvedDeleteRequestsMap === "function") ? Object.assign({}, getResolvedDeleteRequestsMap()) : {};
  const resEntry = { reqId: reqId || (targetReq && targetReq.reqId) || "", uNo: uNo, emisId: sid, status: "APPROVED", resolvedAt: todayDmy, resolvedTimestamp: nowTs, rejectNote: "", toUNo: "" };
  if (resEntry.reqId) resMap["REQ_" + resEntry.reqId] = resEntry;
  resMap["STF_" + uNo + "_" + sid] = resEntry;
  if (typeof saveResolvedDeleteRequestsMap === "function") saveResolvedDeleteRequestsMap(resMap, true);

  // 4. Persist atomically to Cloudflare D1 across ALL relevant nodes
  if (typeof buildFirebaseEndpoint === "function") {
    const tasks = [];
    if (extra) {
      tasks.push(fetch(buildFirebaseEndpoint("ceosvg_live/school_extra/" + encodeURIComponent(uNo)), {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(extra)
      }).catch(() => {}));
      tasks.push(fetch(buildFirebaseEndpoint("ceosvg_live/ebs_2026_27/" + encodeURIComponent(uNo)), {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ uNo, ebs2026: extra.ebs2026 || {}, updatedAt: extra.updatedAt })
      }).catch(() => {}));
    }
    if (targetReq && targetReq.reqId) {
      tasks.push(fetch(buildFirebaseEndpoint("ceosvg_live/DeleteRequests/" + encodeURIComponent(targetReq.reqId)), {
        method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(targetReq)
      }).catch(() => {}));
    }
    tasks.push(fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_RESOLVED_DELETE_REQ_MAP_V1"), {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(resMap)
    }).catch(() => {}));
    tasks.push(fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_STAFF_OVERRIDES"), {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ovMap)
    }).catch(() => {}));
    tasks.push(fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_EMIS_DELETED_MAP_V1"), {
      method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(emisDel)
    }).catch(() => {}));
    await Promise.all(tasks);
    if (typeof window.pushSingleSchoolSummaryIndexToFirebase === "function") {
      try { await window.pushSingleSchoolSummaryIndexToFirebase(uNo); } catch (e) {}
    }
  }

  if (typeof getDistrictAllStaffList === "function") getDistrictAllStaffList(true);
  if (typeof renderAdminDeleteRequestsTable === "function") renderAdminDeleteRequestsTable();
  if (typeof renderAdminEbsDeleteReqsBox === "function") renderAdminEbsDeleteReqsBox();
  if (typeof renderAdminEbsMasterDashboard === "function") renderAdminEbsMasterDashboard();
  if (typeof showToast === "function") {
    showToast(`✅ பணியாளர் (${sid}) பள்ளி [U.No: ${uNo}] பட்டியலிலிருந்து நிரந்தரமாக நீக்கப்பட்டார்!`, "#16a34a", true);
  }
};
;

// --- [Extracted Script Block #60] ---
(function() {
  window.dismissCtAppFloatBtnV1019 = function() {
    const el = document.getElementById("ceosvgCtAppFloatWrapV1019");
    if (!el) return;
    el.classList.add("hiding");
    setTimeout(() => { el.style.display = "none"; }, 460);
  };
  // Auto-hide smoothly after 2 minutes (120,000 ms) so it never clutters ongoing work
  setTimeout(() => {
    if (typeof window.dismissCtAppFloatBtnV1019 === "function") {
      window.dismissCtAppFloatBtnV1019();
    }
  }, 120000);
})();
;

// --- [Extracted Script Block #61] ---
// === CEOSVG v11.14: School Login Multi-Tab Guard, Multi-PC Alert & Section Dirty Tracker ===
(function() {
  if (window.__ceosvgV1035MultiUserShieldApplied) return;
  window.__ceosvgV1035MultiUserShieldApplied = true;
  window._dirtyRaSectionsByUNo = window._dirtyRaSectionsByUNo || {};
  window.__ceosvgIsDuplicateTab = false;

  const TAB_ID = "tab_" + Math.random().toString(36).slice(2, 10) + "_" + Date.now();
  let bc = null;

  function getActiveSchoolUNoNow() {
    try {
      if (document.body && document.body.classList.contains("admin-mode")) return "";
      if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) {
        return String(activeSchoolSession.uNo).trim();
      }
      if (typeof window.currentSchoolUNo === "string" && window.currentSchoolUNo.trim()) {
        return window.currentSchoolUNo.trim();
      }
    } catch (e) {}
    return "";
  }

  // Track which section is being edited inside #mtSubPaneStuMarks for Section-Level Merge
  document.addEventListener("input", function(ev) {
    try {
      const t = ev.target;
      if (!t || !t.closest) return;
      const pane = t.closest("#mtSubPaneStuMarks");
      if (!pane) return;
      const uNo = getActiveSchoolUNoNow();
      if (!uNo) return;
      let sec = "";
      const tr = t.closest("tr");
      if (tr) {
        sec = tr.getAttribute("data-sec") || tr.getAttribute("data-section") || "";
        if (!sec) {
          const secSel = tr.querySelector("select[onchange*='Section'], select[data-field='section']");
          if (secSel && secSel.value) sec = String(secSel.value).trim();
        }
      }
      if (!sec) {
        const filterSel = pane.querySelector("select");
        if (filterSel && filterSel.value && filterSel.value !== "ALL") {
          sec = String(filterSel.value).trim();
        }
      }
      if (sec) {
        if (!window._dirtyRaSectionsByUNo[uNo]) window._dirtyRaSectionsByUNo[uNo] = new Set();
        window._dirtyRaSectionsByUNo[uNo].add(sec);
      }
    } catch (e) {}
  }, true);

  // Shield #2: Single-Tab Guard Banner (BroadcastChannel)
  function renderDuplicateTabBanner(show, uNo) {
    window.__ceosvgIsDuplicateTab = Boolean(show);
    let el = document.getElementById("ceosvgDupTabBanner");
    if (!show) {
      if (el) el.remove();
      return;
    }
    if (!el) {
      el = document.createElement("div");
      el.id = "ceosvgDupTabBanner";
      el.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:99999;background:#b91c1c;color:#fff;padding:10px 14px;font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;box-shadow:0 4px 12px rgba(0,0,0,0.25);";
      document.body.appendChild(el);
    }
    el.innerHTML = `<span>⚠️ எச்சரிக்கை: இந்தப் பள்ளி கணக்கு (U.No ${uNo}) ஏற்கெனவே வேறொரு Tab-இல் திறக்கப்பட்டுள்ளது! தரவு இழப்பைத் தவிர்க்க இந்த Tab-இல் சேமிப்பு முடக்கப்பட்டுள்ளது. முதல் Tab-இல் தொடரவும்.</span>` +
      `<button type="button" id="ceosvgTakeoverTabBtn" style="background:#fff;color:#991b1b;border:none;border-radius:6px;padding:5px 10px;font-weight:700;cursor:pointer;">இந்த Tab-ஐ முதன்மை Tab ஆக்கு</button>`;
    const btn = document.getElementById("ceosvgTakeoverTabBtn");
    if (btn) {
      btn.onclick = function() {
        renderDuplicateTabBanner(false, uNo);
        if (bc) {
          try { bc.postMessage({ type: "TAKEOVER", uNo, tabId: TAB_ID }); } catch (e) {}
        }
        if (typeof showToast === "function") showToast("✅ இந்த Tab முதன்மை Tab ஆக மாற்றப்பட்டது.", "#15803d");
      };
    }
  }

  function initSingleTabChannel() {
    if (typeof BroadcastChannel === "undefined") return;
    try {
      bc = new BroadcastChannel("CEOSVG_SINGLE_TAB_V1035");
      bc.onmessage = function(ev) {
        const msg = ev && ev.data;
        if (!msg || msg.tabId === TAB_ID) return;
        const myUNo = getActiveSchoolUNoNow();
        if (!myUNo || msg.uNo !== myUNo) return;
        if (msg.type === "HELLO" && !window.__ceosvgIsDuplicateTab) {
          bc.postMessage({ type: "EXISTS", uNo: myUNo, tabId: TAB_ID });
        } else if (msg.type === "EXISTS" || msg.type === "TAKEOVER") {
          renderDuplicateTabBanner(true, myUNo);
        }
      };
      let lastAnnouncedUNo = "";
      setInterval(function() {
        const u = getActiveSchoolUNoNow();
        if (u && u !== lastAnnouncedUNo) {
          lastAnnouncedUNo = u;
          bc.postMessage({ type: "HELLO", uNo: u, tabId: TAB_ID });
        } else if (!u && lastAnnouncedUNo) {
          lastAnnouncedUNo = "";
          renderDuplicateTabBanner(false, "");
        }
      }, 2000);
    } catch (e) {}
  }

  // Shield #3: Multi-Computer Active School Session Alert Banner
  window.updateCeosvgMultiPcBannerV1035 = function(otherCount) {
    const uNo = getActiveSchoolUNoNow();
    let el = document.getElementById("ceosvgMultiPcBanner");
    if (!uNo || otherCount <= 0 || window.__ceosvgIsDuplicateTab) {
      if (el) el.remove();
      return;
    }
    if (sessionStorage.getItem("CEOSVG_MULTIPC_DISMISSED_" + uNo) === String(otherCount)) return;
    if (!el) {
      el = document.createElement("div");
      el.id = "ceosvgMultiPcBanner";
      el.style.cssText = "position:fixed;bottom:14px;right:14px;z-index:99990;max-width:460px;background:#fffbeb;color:#92400e;border:1.5px solid #f59e0b;border-left:5px solid #d97706;border-radius:10px;padding:10px 14px;font-size:12.5px;font-weight:600;box-shadow:0 8px 20px rgba(0,0,0,0.16);display:flex;align-items:flex-start;gap:10px;";
      document.body.appendChild(el);
    }
    el.innerHTML = `<div style="flex:1;line-height:1.45;">⚠️ <strong>கவனிக்க:</strong> இந்தப் பள்ளி கணக்கு (U.No ${uNo}) தற்போது மேலும் <strong>${otherCount}</strong> கணினி/கைபேசியில் பயன்பாட்டில் உள்ளது! ஒரே பிரிவு அல்லது Class Master-ஐ இருவரும் ஒரே நேரத்தில் மாற்ற வேண்டாம்.</div>` +
      `<button type="button" id="ceosvgCloseMultiPcBtn" style="background:transparent;border:none;color:#92400e;font-size:16px;font-weight:700;cursor:pointer;line-height:1;">✕</button>`;
    const cbtn = document.getElementById("ceosvgCloseMultiPcBtn");
    if (cbtn) {
      cbtn.onclick = function() {
        sessionStorage.setItem("CEOSVG_MULTIPC_DISMISSED_" + uNo, String(otherCount));
        if (el) el.remove();
      };
    }
  };

  initSingleTabChannel();
})();
;

// --- [Extracted Script Block #62] ---
// === CEOSVG v11.14: Refresh-Safe Page & Deep Sub-Tab Persistence (URL Hash + sessionStorage) ===
(function() {
  if (window.__ceosvgV1036RefreshPersistApplied) return;
  window.__ceosvgV1036RefreshPersistApplied = true;

  function captureDeepRaState() {
    const out = {};
    try {
      if (typeof _activeResultAnalysisStd !== "undefined" && _activeResultAnalysisStd) out.raStd = String(_activeResultAnalysisStd);
      if (typeof _activeMidTermTermKey !== "undefined" && _activeMidTermTermKey) out.raTerm = String(_activeMidTermTermKey);
      if (typeof _activeMidTermMainSection !== "undefined" && _activeMidTermMainSection) out.raMainSec = String(_activeMidTermMainSection);
      if (typeof _raSelectedSecId !== "undefined") out.raSecId = String(_raSelectedSecId || "");
      if (typeof _activeClassMasterSubView !== "undefined" && _activeClassMasterSubView) out.raCmSub = String(_activeClassMasterSubView);
      if (typeof _activeMarkEntrySubView !== "undefined" && _activeMarkEntrySubView) out.raMeSub = String(_activeMarkEntrySubView);
    } catch (e) {}
    return out;
  }

  function syncUrlHashFromUiState(st) {
    try {
      if (!st || typeof st !== "object" || !history || typeof history.replaceState !== "function") return;
      let parts = [];
      if (st.role === "admin" && st.isAdminInspection && st.uNo) {
        parts = ["admin-inspect", st.uNo, st.schoolTab || "profile"];
      } else if (st.role === "admin") {
        parts = ["admin", st.adminTab || "dashboard"];
      } else if (st.role === "school" && st.uNo) {
        parts = ["school", st.uNo, st.schoolTab || "profile"];
      } else {
        return;
      }
      if (st.schoolTab === "midTerm" || st.adminTab === "midTerm") {
        if (st.raStd) parts.push(st.raStd);
        if (st.raTerm) parts.push(st.raTerm);
        if (st.raMainSec) parts.push(st.raMainSec);
        if (st.raMeSub) parts.push(st.raMeSub);
      } else if (st.schoolTab === "ebs" && st.ebsSubTab) {
        parts.push(st.ebsSubTab);
      }
      const nextHash = "#" + parts.map(p => encodeURIComponent(String(p))).join("/");
      if (location.hash !== nextHash) {
        history.replaceState(null, "", nextHash);
      }
    } catch (e) {}
  }

  function persistCurrentSnapshotNow() {
    try {
      if (typeof isPortalInitializing !== "undefined" && isPortalInitializing) return;
      const cur = (typeof safeGetStorage === "function" ? safeGetStorage("CEOSVG_ACTIVE_UI_STATE", {}) : {}) || {};
      const ra = captureDeepRaState();
      const merged = Object.assign({}, cur, ra, { updatedAt: Date.now() });
      if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) {
        merged.role = activeSchoolSession.isAdminInspection ? "admin" : "school";
        merged.view = "viewSchool";
        merged.uNo = String(activeSchoolSession.uNo);
        merged.isAdminInspection = Boolean(activeSchoolSession.isAdminInspection);
        if (typeof currentSchoolTabKey !== "undefined" && currentSchoolTabKey) merged.schoolTab = currentSchoolTabKey;
      } else if (document.body && document.body.classList.contains("admin-mode")) {
        merged.role = "admin";
        merged.view = "viewAdmin";
        if (typeof currentAdminTabKey !== "undefined" && currentAdminTabKey) {
          merged.adminMode = "tab";
          merged.adminTab = currentAdminTabKey;
        }
      } else {
        return;
      }
      if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_ACTIVE_UI_STATE", merged, true);
      syncUrlHashFromUiState(merged);
    } catch (e) {}
  }
  window.persistCeosvgUiSnapshotV1036 = persistCurrentSnapshotNow;

  // Wrap saveActivePortalUiState to always include deep RA state + URL hash
  if (typeof window.saveActivePortalUiState === "function" && !window.saveActivePortalUiState.__v1036Wrapped) {
    const _origSaveUi = window.saveActivePortalUiState;
    window.saveActivePortalUiState = function(patch) {
      const enriched = Object.assign({}, captureDeepRaState(), patch || {});
      const r = _origSaveUi.call(this, enriched);
      try {
        const latest = (typeof safeGetStorage === "function" ? safeGetStorage("CEOSVG_ACTIVE_UI_STATE", null) : null) || enriched;
        syncUrlHashFromUiState(latest);
      } catch (e) {}
      return r;
    };
    window.saveActivePortalUiState.__v1036Wrapped = true;
  }

  // Wrap RA sub-navigation functions so every Class / Exam / Section / Tab click persists immediately
  ["renderSchoolMidTermModule", "onRaSelectMainMode", "switchClassMasterSubView", "switchMarkEntrySubView", "switchSchoolMidTermSubTab", "switchResultAnalysisStd", "onChangeSchoolMidTermTerm"].forEach(function(fnName) {
    if (typeof window[fnName] === "function" && !window[fnName].__v1036PersistWrapped) {
      const orig = window[fnName];
      window[fnName] = function() {
        const res = orig.apply(this, arguments);
        setTimeout(persistCurrentSnapshotNow, 40);
        return res;
      };
      window[fnName].__v1036PersistWrapped = true;
    }
  });

  // Clear URL hash cleanly on logout
  ["logoutSchool", "logoutAdmin"].forEach(function(fnName) {
    if (typeof window[fnName] === "function" && !window[fnName].__v1036LogoutWrapped) {
      const orig = window[fnName];
      window[fnName] = function() {
        const res = orig.apply(this, arguments);
        try {
          if (history && typeof history.replaceState === "function") {
            history.replaceState(null, "", location.pathname + location.search);
          }
        } catch (e) {}
        return res;
      };
      window[fnName].__v1036LogoutWrapped = true;
    }
  });

  // Save final exact snapshot right before F5 / Refresh
  window.addEventListener("beforeunload", persistCurrentSnapshotNow);

  // Deep Result Analysis restore helper invoked on startup reload
  window.applyRestoredRaDeepStateV1036 = function(uiState) {
    if (!uiState || typeof uiState !== "object") return;
    const applyOnce = function() {
      try {
        if (uiState.schoolTab === "midTerm" || uiState.adminTab === "midTerm") {
          if (typeof _raStepStdChosen !== "undefined") _raStepStdChosen = true;
          if (uiState.raStd && typeof _activeResultAnalysisStd !== "undefined") _activeResultAnalysisStd = String(uiState.raStd);
          if (uiState.raTerm && typeof _activeMidTermTermKey !== "undefined") _activeMidTermTermKey = String(uiState.raTerm);
          if (uiState.raMainSec && typeof _activeMidTermMainSection !== "undefined") _activeMidTermMainSection = String(uiState.raMainSec);
          if (typeof uiState.raSecId === "string" && typeof _raSelectedSecId !== "undefined") _raSelectedSecId = uiState.raSecId;
          if (uiState.raCmSub && typeof _activeClassMasterSubView !== "undefined") _activeClassMasterSubView = String(uiState.raCmSub);
          if (uiState.raMeSub && typeof _activeMarkEntrySubView !== "undefined") _activeMarkEntrySubView = String(uiState.raMeSub);
          if (uiState.schoolTab === "midTerm" && typeof renderSchoolMidTermModule === "function") {
            renderSchoolMidTermModule();
          }
        }
        syncUrlHashFromUiState(uiState);
      } catch (e) {}
    };
    applyOnce();
    setTimeout(applyOnce, 350);
  };
})();
;

// --- [Extracted Script Block #63] ---
// === CEOSVG v11.14: Scroll Position Preservation Across Background Re-renders (Fixes Scroll Snap-Back) ===
(function() {
  if (window.__ceosvgV1040ScrollPreserveApplied) return;
  window.__ceosvgV1040ScrollPreserveApplied = true;

  function captureScrollState(containerId) {
    const st = { winX: window.scrollX || 0, winY: window.scrollY || 0, boxTop: 0, boxLeft: 0 };
    try {
      const host = document.getElementById(containerId);
      const box = host ? (host.querySelector(".table-responsive, .mt-mark-scroll-v1009") || host) : null;
      if (box) {
        st.boxTop = box.scrollTop || 0;
        st.boxLeft = box.scrollLeft || 0;
      }
    } catch (e) {}
    return st;
  }

  function restoreScrollState(containerId, st) {
    if (!st) return;
    const apply = function() {
      try {
        const host = document.getElementById(containerId);
        const box = host ? (host.querySelector(".table-responsive, .mt-mark-scroll-v1009") || host) : null;
        if (box) {
          if (st.boxTop > 0) box.scrollTop = st.boxTop;
          if (st.boxLeft > 0) box.scrollLeft = st.boxLeft;
        }
        if (Math.abs((window.scrollY || 0) - st.winY) > 4) {
          window.scrollTo(st.winX, st.winY);
        }
      } catch (e) {}
    };
    apply();
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(apply);
    setTimeout(apply, 60);
  }

  if (typeof window.renderSchoolEbsModule === "function" && !window.renderSchoolEbsModule.__v1040ScrollWrapped) {
    const _origEbs = window.renderSchoolEbsModule;
    window.renderSchoolEbsModule = function() {
      const st = captureScrollState("ebsF3TeachersTableContainer");
      const stF4 = captureScrollState("ebsF4NonTeachTableContainer");
      const res = _origEbs.apply(this, arguments);
      restoreScrollState("ebsF3TeachersTableContainer", st);
      restoreScrollState("ebsF4NonTeachTableContainer", stF4);
      return res;
    };
    window.renderSchoolEbsModule.__v1040ScrollWrapped = true;
  }

  if (typeof window.renderSchoolMidTermModule === "function" && !window.renderSchoolMidTermModule.__v1040ScrollWrapped) {
    const _origMt = window.renderSchoolMidTermModule;
    window.renderSchoolMidTermModule = function() {
      const st = captureScrollState("mtSubPaneStuMarks");
      const res = _origMt.apply(this, arguments);
      restoreScrollState("mtSubPaneStuMarks", st);
      return res;
    };
    window.renderSchoolMidTermModule.__v1040ScrollWrapped = true;
  }
})();
;

// --- [Extracted Script Block #64] ---
// === CEOSVG v11.14: Mandatory 10-Digit EMIS ID + Tanglish-to-Tamil Student Entry + Safe HTML Escaping ===
(function() {
  if (window.__ceosvgV1044MandatoryEmisApplied) return;
  window.__ceosvgV1044MandatoryEmisApplied = true;

  function escHtmlV1046(s) {
    if (typeof escapeHtmlAttr === "function") return escapeHtmlAttr(s);
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function isValid10DigitEmis(val) {
    return /^\d{10,18}$/.test(String(val || "").trim());
  }

  function getActiveRaContextV1044() {
    if (typeof activeSchoolSession === "undefined" || !activeSchoolSession) return null;
    const uNo = String(activeSchoolSession.uNo || "").trim();
    const is12 = String(typeof _activeResultAnalysisStd !== "undefined" ? _activeResultAnalysisStd : "10") === "12";
    const termKey = (typeof _activeMidTermTermKey !== "undefined" && _activeMidTermTermKey) ? _activeMidTermTermKey : "2026_QUARTERLY";
    const rec = is12
      ? (typeof getSchool12thExamRecord === "function" ? getSchool12thExamRecord(uNo, termKey) : null)
      : (typeof getSchoolMidTermRecord === "function" ? getSchoolMidTermRecord(uNo, termKey) : null);
    if (!rec) return null;
    return { uNo, is12, stdStr: is12 ? "12" : "10", termKey, rec };
  }

  // Attach live Tanglish-to-Tamil phonetic + Google Input Tools suggestions to any input
  function attachStudentTanglishInputV1046(inpEl, sugBarEl) {
    if (!inpEl || !sugBarEl) return;
    let reqTimer = null;
    let currentWordInfo = null;

    function getLatinWordAtCursor() {
      const val = inpEl.value || "";
      const pos = typeof inpEl.selectionStart === "number" ? inpEl.selectionStart : val.length;
      const before = val.slice(0, pos);
      const m = before.match(/([A-Za-z]+)$/);
      if (!m) return null;
      return { word: m[1], start: pos - m[1].length, end: pos };
    }

    function applyReplacement(start, end, tamilStr, appendSpace) {
      const val = inpEl.value || "";
      const next = val.slice(0, start) + tamilStr + (appendSpace ? " " : "") + val.slice(end);
      inpEl.value = next;
      const nextPos = start + tamilStr.length + (appendSpace ? 1 : 0);
      try { inpEl.setSelectionRange(nextPos, nextPos); } catch (e) {}
      sugBarEl.innerHTML = "";
      sugBarEl.style.display = "none";
      currentWordInfo = null;
      inpEl.focus();
    }

    function renderSuggestions(info, list) {
      if (!info || !Array.isArray(list) || list.length === 0) {
        sugBarEl.innerHTML = "";
        sugBarEl.style.display = "none";
        return;
      }
      sugBarEl.style.display = "flex";
      sugBarEl.innerHTML = `<span style="font-size:0.70rem;color:#0f766e;font-weight:800;align-self:center;">தமிழ் தேர்வு:</span>` +
        list.slice(0, 5).map(w => `<button type="button" class="v1046-tg-pill" data-w="${escHtmlV1046(w)}" style="background:#f0fdfa;color:#0f294a;border:1px solid #5eead4;border-radius:14px;padding:2px 9px;font-size:0.78rem;font-weight:800;cursor:pointer;">${escHtmlV1046(w)}</button>`).join("");
      sugBarEl.querySelectorAll(".v1046-tg-pill").forEach(btn => {
        btn.onmousedown = (e) => { e.preventDefault(); applyReplacement(info.start, info.end, btn.getAttribute("data-w") || "", true); };
      });
    }

    inpEl.addEventListener("input", function() {
      const info = getLatinWordAtCursor();
      currentWordInfo = info;
      if (!info || info.word.length < 1) {
        sugBarEl.innerHTML = "";
        sugBarEl.style.display = "none";
        return;
      }
      const offline = (typeof transliterateWordTanglishToTamil === "function")
        ? transliterateWordTanglishToTamil(info.word)
        : info.word;
      renderSuggestions(info, offline ? [offline] : []);
      if (reqTimer) clearTimeout(reqTimer);
      reqTimer = setTimeout(async () => {
        try {
          const r = await fetch(`https://inputtools.google.com/request?text=${encodeURIComponent(info.word)}&itc=ta-t-i0-und&num=4&cp=0&cs=1&ie=utf-8&oe=utf-8`);
          if (!r || !r.ok) return;
          const d = await r.json().catch(() => null);
          if (d && d[0] === "SUCCESS" && Array.isArray(d[1]) && d[1][0] && Array.isArray(d[1][0][1])) {
            const cands = d[1][0][1].filter(Boolean);
            if (offline && !cands.includes(offline)) cands.push(offline);
            if (currentWordInfo && currentWordInfo.word === info.word) renderSuggestions(info, cands);
          }
        } catch (e) {}
      }, 140);
    });

    inpEl.addEventListener("keydown", function(ev) {
      if (ev.key === " " || ev.key === "Enter") {
        const info = getLatinWordAtCursor();
        if (!info || !info.word) return;
        const firstPill = sugBarEl.querySelector(".v1046-tg-pill");
        const bestTa = firstPill
          ? (firstPill.getAttribute("data-w") || "")
          : ((typeof transliterateWordTanglishToTamil === "function") ? transliterateWordTanglishToTamil(info.word) : "");
        if (bestTa && bestTa !== info.word) {
          ev.preventDefault();
          applyReplacement(info.start, info.end, bestTa, ev.key === " ");
        }
      }
    });
  }

  // 1) Override addMidTermStudentRows so NO student can be added without a valid 10-digit EMIS ID
  window.addMidTermStudentRows = function() {
    const ctx = getActiveRaContextV1044();
    if (!ctx) return;
    openAddStudentEmisModalV1044(ctx);
  };

  function openAddStudentEmisModalV1044(ctx) {
    let ov = document.getElementById("ceosvgAddStudentEmisModalV1044");
    if (ov) ov.remove();
    const secs = (Array.isArray(ctx.rec.sections) && ctx.rec.sections.length > 0)
      ? ctx.rec.sections.map(s => String(s.secId || "A"))
      : ["A"];
    const defSec = (typeof _mtStuFilterSec === "string" && _mtStuFilterSec && _mtStuFilterSec !== "ALL" && secs.includes(_mtStuFilterSec))
      ? _mtStuFilterSec : secs[0];
    const secOpts = secs.map(s => `<option value="${escHtmlV1046(s)}" ${s === defSec ? "selected" : ""}>பிரிவு ${escHtmlV1046(s)} (Section ${escHtmlV1046(s)})</option>`).join("");

    ov = document.createElement("div");
    ov.id = "ceosvgAddStudentEmisModalV1044";
    ov.style.cssText = "position:fixed;inset:0;z-index:100020;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.innerHTML = `
      <div style="background:#fff;border-radius:12px;max-width:490px;width:100%;padding:20px 22px;box-shadow:0 20px 45px rgba(0,0,0,0.28);border-top:5px solid #0f766e;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div style="font-size:1.02rem;font-weight:900;color:#0f294a;">➕ புதிய மாணவர் சேர் (${escHtmlV1046(ctx.stdStr)}-ஆம் வகுப்பு)</div>
          <button type="button" id="v1044AddStuCloseBtn" style="background:none;border:none;font-size:1.2rem;cursor:pointer;color:#64748b;font-weight:900;">✕</button>
        </div>
        <div style="font-size:0.78rem;color:#0f766e;background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;padding:8px 10px;margin-bottom:12px;font-weight:700;">
          🛡️ பாதுகாப்பு விதி: EMIS எண் (10–18 இலக்கம்) கட்டாயம்! தமிழ்ப் பெயரை Tanglish-இல் தட்டச்சு செய்து Space அழுத்தினால் தானாகத் தமிழில் மாறும்.
        </div>
        <div style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:grid;grid-template-columns:1.35fr 1fr;gap:10px;">
            <div>
              <label style="display:block;font-size:0.78rem;font-weight:800;color:#0f294a;margin-bottom:4px;">மாணவர் EMIS எண் (10–18 இலக்கம்) <span style="color:#dc2626;">*</span></label>
              <input type="text" id="v1044NewStuEmis" maxlength="18" inputmode="numeric" placeholder="எ.கா: 2010332301" class="form-control" style="font-weight:800;letter-spacing:0.8px;">
            </div>
            <div>
              <label style="display:block;font-size:0.78rem;font-weight:800;color:#0f294a;margin-bottom:4px;">Roll / Register No (விருப்பம்)</label>
              <input type="text" id="v1060NewStuRoll" maxlength="16" placeholder="எ.கா: 1001" class="form-control" style="font-weight:800;">
            </div>
          </div>
          <div>
            <label style="display:block;font-size:0.78rem;font-weight:800;color:#0f294a;margin-bottom:4px;">மாணவர் பெயர் (English) <span style="color:#dc2626;">*</span></label>
            <input type="text" id="v1044NewStuNameEn" placeholder="e.g. KARTHIK S" class="form-control" style="font-weight:700;text-transform:uppercase;">
          </div>
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <label style="font-size:0.78rem;font-weight:800;color:#0f766e;">மாணவர் பெயர் (தமிழில் — Tanglish உள்ளீடு) <span style="color:#dc2626;">*</span></label>
              <button type="button" id="v1046AutoTaBtn" style="background:#eff6ff;color:#1d4ed8;border:1px solid #93c5fd;border-radius:6px;padding:2px 8px;font-size:0.70rem;font-weight:800;cursor:pointer;">⚡ English → Tamil</button>
            </div>
            <input type="text" id="v1044NewStuNameTa" placeholder="Tanglish-இல் தட்டச்சு செய்து Space அழுத்தவும் (எ.கா: karthik)" class="form-control" style="font-weight:700;border-color:#5eead4;">
            <div id="v1046TanglishSugBar" style="display:none;flex-wrap:wrap;gap:6px;margin-top:6px;"></div>
          </div>
          <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;">
            <div>
              <label style="display:block;font-size:0.78rem;font-weight:800;color:#0f294a;margin-bottom:4px;">பாலினம் (Gender)</label>
              <select id="v1044NewStuGender" class="form-control" style="font-weight:700;">
                <option value="Male">ஆண் (Male)</option>
                <option value="Female">பெண் (Female)</option>
              </select>
            </div>
            <div>
              <label style="display:block;font-size:0.78rem;font-weight:800;color:#0f294a;margin-bottom:4px;">பிரிவு (Section)</label>
              <select id="v1044NewStuSec" class="form-control" style="font-weight:700;">${secOpts}</select>
            </div>
            <div>
              <label style="display:block;font-size:0.78rem;font-weight:800;color:#0f294a;margin-bottom:4px;">பிறந்த தேதி (DOB) <span style="color:#dc2626;">*</span></label>
              <input type="date" id="v1059NewStuDob" class="form-control" style="font-weight:700;">
            </div>
          </div>
          <div id="v1044AddStuErr" style="display:none;color:#dc2626;font-size:0.78rem;font-weight:800;background:#fef2f2;border:1px solid #fecaca;padding:6px 10px;border-radius:6px;"></div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
            <button type="button" id="v1044AddStuCancelBtn" class="btn btn-outline btn-sm">Cancel</button>
            <button type="button" id="v1044AddStuSaveBtn" class="btn btn-primary btn-sm" style="background:#0f766e;border-color:#0f766e;font-weight:800;">✅ EMIS எண்ணுடன் சேர்</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(ov);

    const emisInp = document.getElementById("v1044NewStuEmis");
    const nameEnInp = document.getElementById("v1044NewStuNameEn");
    const nameTaInp = document.getElementById("v1044NewStuNameTa");
    const sugBar = document.getElementById("v1046TanglishSugBar");
    let taManuallyEdited = false;

    if (emisInp) {
      emisInp.addEventListener("input", () => { emisInp.value = emisInp.value.replace(/\D/g, "").slice(0, 18); });
      setTimeout(() => emisInp.focus(), 60);
    }
    if (nameTaInp && sugBar) {
      attachStudentTanglishInputV1046(nameTaInp, sugBar);
      nameTaInp.addEventListener("input", () => { taManuallyEdited = Boolean(nameTaInp.value.trim()); });
    }
    if (nameEnInp && nameTaInp) {
      nameEnInp.addEventListener("input", () => {
        if (!taManuallyEdited && typeof transliterateFullNameTanglishToTamil === "function") {
          const enTxt = String(nameEnInp.value || "").trim();
          nameTaInp.value = enTxt ? transliterateFullNameTanglishToTamil(enTxt) : "";
        }
      });
    }
    const autoTaBtn = document.getElementById("v1046AutoTaBtn");
    if (autoTaBtn && nameEnInp && nameTaInp) {
      autoTaBtn.onclick = function() {
        const src = String(nameEnInp.value || nameTaInp.value || "").trim();
        if (!src) return;
        if (typeof transliterateFullNameTanglishToTamil === "function") {
          nameTaInp.value = transliterateFullNameTanglishToTamil(src);
          taManuallyEdited = true;
        }
      };
    }

    const closeM = () => { if (ov) ov.remove(); };
    document.getElementById("v1044AddStuCloseBtn").onclick = closeM;
    document.getElementById("v1044AddStuCancelBtn").onclick = closeM;
    ov.onclick = (e) => { if (e.target === ov) closeM(); };

    document.getElementById("v1044AddStuSaveBtn").onclick = function() {
      const errEl = document.getElementById("v1044AddStuErr");
      const emisVal = String(emisInp.value || "").trim();
      const nameEnVal = String(nameEnInp.value || "").trim().toUpperCase();
      let nameTaVal = String(nameTaInp.value || "").trim();
      const genderVal = String(document.getElementById("v1044NewStuGender").value || "Male");
      const secVal = String(document.getElementById("v1044NewStuSec").value || "A");
      const dobVal = String((document.getElementById("v1059NewStuDob") && document.getElementById("v1059NewStuDob").value) || "").trim();

      const showErr = (msg) => { errEl.textContent = msg; errEl.style.display = "block"; };
      if (!isValid10DigitEmis(emisVal)) {
        showErr("⚠️ சரியான 10 முதல் 18 இலக்க EMIS எண்ணை (எண்கள் மட்டும்) கட்டாயம் உள்ளிடவும்!");
        emisInp.focus();
        return;
      }
      if (!nameEnVal && !nameTaVal) {
        showErr("⚠️ மாணவர் பெயரைக் கட்டாயம் உள்ளிடவும்!");
        nameEnInp.focus();
        return;
      }
      if (!dobVal) {
        showErr("⚠️ மாணவரின் பிறந்த தேதியைத் (DOB) தேர்வு செய்யவும்!");
        const dobEl = document.getElementById("v1059NewStuDob");
        if (dobEl) dobEl.focus();
        return;
      }
      if (!nameTaVal && nameEnVal && typeof transliterateFullNameTanglishToTamil === "function") {
        nameTaVal = transliterateFullNameTanglishToTamil(nameEnVal);
      }
      const dup = (ctx.rec.students || []).some(s => s && String(s.emisId || "").trim() === emisVal);
      if (dup) {
        showErr(`⚠️ EMIS எண் ${emisVal} ஏற்கெனவே ${ctx.stdStr}-ஆம் வகுப்புப் பட்டியலில் உள்ளது!`);
        return;
      }

      const newStu = {
        id: (ctx.is12 ? "STU12_" : "STU_") + Date.now() + "_" + emisVal,
        emisId: emisVal,
        rollNo: String((document.getElementById("v1060NewStuRoll") && document.getElementById("v1060NewStuRoll").value) || "").trim() || String((ctx.rec.students ? ctx.rec.students.length : 0) + (ctx.is12 ? 1201 : 1001)),
        name: nameTaVal || nameEnVal,
        nameTa: nameTaVal || nameEnVal,
        nameEn: nameEnVal || nameTaVal,
        gender: genderVal,
        section: secVal,
        dob: dobVal,
        status: "PRESENT",
        marks: ctx.is12 ? {} : { TAMIL: "", ENGLISH: "", MATHS: "", SCIENCE: "", SOCIAL: "" },
        markParts: {}
      };
      if (typeof normalizeStudentNamesTaEn === "function") {
        try { normalizeStudentNamesTaEn(newStu); } catch (e) {}
      }
      if (!Array.isArray(ctx.rec.students)) ctx.rec.students = [];
      // v11.14: Clear any old deletedStudentKeys tombstone for this EMIS ID before adding
      const _newEmKey = "E_" + emisVal;
      if (Array.isArray(ctx.rec.deletedStudentKeys)) {
        ctx.rec.deletedStudentKeys = ctx.rec.deletedStudentKeys.filter(k => k !== _newEmKey);
      }
      if (!Array.isArray(ctx.rec.restoredStudentKeys)) ctx.rec.restoredStudentKeys = [];
      if (!ctx.rec.restoredStudentKeys.includes(_newEmKey)) ctx.rec.restoredStudentKeys.push(_newEmKey);
      const _cmAdd = ctx.is12
        ? (typeof getSchool12thClassMasterStore === "function" ? getSchool12thClassMasterStore(ctx.uNo) : null)
        : (typeof getSchoolClassMasterStore === "function" ? getSchoolClassMasterStore(ctx.uNo) : null);
      if (_cmAdd) {
        if (Array.isArray(_cmAdd.deletedStudentKeys)) {
          _cmAdd.deletedStudentKeys = _cmAdd.deletedStudentKeys.filter(k => k !== _newEmKey);
        }
        if (!Array.isArray(_cmAdd.restoredStudentKeys)) _cmAdd.restoredStudentKeys = [];
        if (!_cmAdd.restoredStudentKeys.includes(_newEmKey)) _cmAdd.restoredStudentKeys.push(_newEmKey);
      }
      ctx.rec.students.push(newStu);
      ctx.rec.updatedAt = new Date().toISOString();
      if (window._dirtyRaSectionsByUNo && window._dirtyRaSectionsByUNo[ctx.uNo]) {
        window._dirtyRaSectionsByUNo[ctx.uNo].clear();
      }
      if (typeof saveExamResultAnalysisStore === "function") saveExamResultAnalysisStore();
      if (typeof pushCloudUpdate === "function") {
        pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${ctx.uNo}] added ${ctx.stdStr}th student EMIS ${emisVal}`, ctx.uNo);
      }
      closeM();
      if (typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();
      if (typeof showToast === "function") {
        showToast(`✅ ${newStu.nameTa} (EMIS: ${emisVal}) — ${ctx.stdStr}-ஆம் வகுப்பு பிரிவு ${secVal}-இல் சேர்க்கப்பட்டார்!`, "#15803d");
      }
    };
  }

  // 2) Missing EMIS ID Alert Banner + Quick Fixer Modal (fully HTML-escaped)
  function openFixMissingEmisModalV1044(ctx, missingItems) {
    let ov = document.getElementById("ceosvgFixMissingEmisModalV1044");
    if (ov) ov.remove();
    const rowsHtml = missingItems.map((it, i) => `
      <tr>
        <td style="text-align:center;font-weight:700;padding:6px;border-bottom:1px solid #e2e8f0;">${i + 1}</td>
        <td style="text-align:center;font-weight:800;padding:6px;border-bottom:1px solid #e2e8f0;">${escHtmlV1046(it.stu.section || "-")}</td>
        <td style="font-weight:700;color:#0f294a;padding:6px;border-bottom:1px solid #e2e8f0;">${escHtmlV1046(it.stu.nameTa || it.stu.nameEn || it.stu.name || "(பெயர் இல்லை)")}</td>
        <td style="padding:6px;border-bottom:1px solid #e2e8f0;">
          <input type="text" maxlength="18" inputmode="numeric" data-fix-idx="${it.idx}" value="${escHtmlV1046(String(it.stu.emisId || "").replace(/\D/g, "").slice(0, 18))}" placeholder="EMIS எண் (10–18 இலக்கம்)" class="form-control v1044-fix-emis-inp" style="font-weight:800;font-size:0.82rem;padding:4px 8px;letter-spacing:0.8px;">
        </td>
      </tr>`).join("");

    ov = document.createElement("div");
    ov.id = "ceosvgFixMissingEmisModalV1044";
    ov.style.cssText = "position:fixed;inset:0;z-index:100025;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.innerHTML = `
      <div style="background:#fff;border-radius:12px;max-width:680px;width:100%;max-height:88vh;display:flex;flex-direction:column;padding:18px 20px;box-shadow:0 20px 45px rgba(0,0,0,0.28);border-top:5px solid #dc2626;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div style="font-size:1rem;font-weight:900;color:#991b1b;">⚠️ EMIS எண் விடுபட்ட ${escHtmlV1046(ctx.stdStr)}-ஆம் வகுப்பு மாணவர்கள் (${missingItems.length})</div>
          <button type="button" id="v1044FixCloseBtn" style="background:none;border:none;font-size:1.2rem;cursor:pointer;color:#64748b;font-weight:900;">✕</button>
        </div>
        <div style="font-size:0.78rem;color:#475569;margin-bottom:10px;">கீழே உள்ள மாணவர்களுக்குச் சரியான 10-இலக்க EMIS எண்ணை உள்ளிட்டு சேமிக்கவும். மதிப்பெண்கள் அனைத்தும் அதே மாணவரிடம் பாதுகாப்பாகப் பிணைக்கப்படும்.</div>
        <div style="overflow-y:auto;flex:1;border:1px solid #cbd5e1;border-radius:8px;">
          <table style="width:100%;border-collapse:collapse;font-size:0.82rem;">
            <thead>
              <tr style="background:#0f294a;color:#fff;">
                <th style="padding:7px;width:48px;">வ.எண்</th>
                <th style="padding:7px;width:64px;">பிரிவு</th>
                <th style="padding:7px;text-align:left;">மாணவர் பெயர்</th>
                <th style="padding:7px;width:190px;text-align:left;">10-இலக்க EMIS எண் *</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div id="v1044FixErr" style="display:none;margin-top:8px;color:#dc2626;font-size:0.78rem;font-weight:800;background:#fef2f2;border:1px solid #fecaca;padding:6px 10px;border-radius:6px;"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px;">
          <button type="button" id="v1044FixCancelBtn" class="btn btn-outline btn-sm">Close</button>
          <button type="button" id="v1044FixSaveBtn" class="btn btn-primary btn-sm" style="background:#15803d;border-color:#15803d;font-weight:800;">💾 EMIS எண்களைச் சேமி</button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    ov.querySelectorAll(".v1044-fix-emis-inp").forEach(inp => {
      inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, 18); });
    });
    const closeM = () => { if (ov) ov.remove(); };
    document.getElementById("v1044FixCloseBtn").onclick = closeM;
    document.getElementById("v1044FixCancelBtn").onclick = closeM;
    ov.onclick = (e) => { if (e.target === ov) closeM(); };

    document.getElementById("v1044FixSaveBtn").onclick = function() {
      const errEl = document.getElementById("v1044FixErr");
      const existingEmis = new Set((ctx.rec.students || []).map(s => String(s && s.emisId || "").trim()).filter(isValid10DigitEmis));
      const inputs = Array.from(ov.querySelectorAll(".v1044-fix-emis-inp"));
      const pendingUpdates = [];
      const batchSeen = new Set();

      for (const inp of inputs) {
        const val = String(inp.value || "").trim();
        if (!val) continue;
        if (!isValid10DigitEmis(val)) {
          errEl.textContent = `⚠️ "${val}" சரியான 10-இலக்க EMIS எண் அல்ல! 10 எண்களை மட்டும் உள்ளிடவும்.`;
          errEl.style.display = "block";
          inp.focus();
          return;
        }
        if (existingEmis.has(val) || batchSeen.has(val)) {
          errEl.textContent = `⚠️ EMIS எண் ${val} இரட்டிப்பாக உள்ளது! ஒவ்வொரு மாணவருக்கும் தனி EMIS எண் உள்ளிடவும்.`;
          errEl.style.display = "block";
          inp.focus();
          return;
        }
        batchSeen.add(val);
        pendingUpdates.push({ idx: Number(inp.getAttribute("data-fix-idx")), emis: val });
      }
      if (pendingUpdates.length === 0) {
        errEl.textContent = "⚠️ குறைந்தது ஒரு மாணவருக்காவது 10-இலக்க EMIS எண்ணை உள்ளிடவும்.";
        errEl.style.display = "block";
        return;
      }

      pendingUpdates.forEach(u => {
        const st = ctx.rec.students[u.idx];
        if (!st) return;
        st.emisId = u.emis;
      });
      ctx.rec.updatedAt = new Date().toISOString();
      if (window._dirtyRaSectionsByUNo && window._dirtyRaSectionsByUNo[ctx.uNo]) window._dirtyRaSectionsByUNo[ctx.uNo].clear();
      if (typeof window.clearMidTermCalcMemoV90 === "function") window.clearMidTermCalcMemoV90();
      if (typeof saveExamResultAnalysisStore === "function") saveExamResultAnalysisStore();
      if (typeof pushCloudUpdate === "function") {
        pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${ctx.uNo}] fixed ${pendingUpdates.length} missing ${ctx.stdStr}th EMIS IDs`, ctx.uNo);
      }
      closeM();
      if (typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();
      if (typeof showToast === "function") {
        showToast(`✅ ${pendingUpdates.length} மாணவர்களின் 10-இலக்க EMIS எண்கள் பாதுகாப்பாகச் சேமிக்கப்பட்டன!`, "#15803d");
      }
    };
  }

  function renderMissingEmisAlertBannerV1044() {
    try {
      const old = document.getElementById("ceosvgMissingEmisBannerV1044");
      const ctx = getActiveRaContextV1044();
      const host = document.getElementById("mtMainSectionMarkEntry") || document.getElementById("schoolTabMidTerm");
      if (!ctx || !host || !Array.isArray(ctx.rec.students) || ctx.rec.students.length === 0) {
        if (old) old.remove();
        return;
      }
      const missing = [];
      ctx.rec.students.forEach((stu, idx) => {
        if (!stu || typeof stu !== "object") return;
        const hasName = Boolean(String(stu.nameTa || stu.nameEn || stu.name || "").trim());
        if (hasName && !isValid10DigitEmis(stu.emisId)) {
          missing.push({ idx, stu });
        }
      });
      if (missing.length === 0) {
        if (old) old.remove();
        return;
      }
      const sampleNames = missing.slice(0, 3).map(m => `${escHtmlV1046(m.stu.nameTa || m.stu.nameEn || m.stu.name)} (${escHtmlV1046(m.stu.section || "-")})`).join(", ");
      const moreTxt = missing.length > 3 ? ` மற்றும் மேலும் ${missing.length - 3} பேர்` : "";
      let banner = old;
      if (!banner) {
        banner = document.createElement("div");
        banner.id = "ceosvgMissingEmisBannerV1044";
        banner.style.cssText = "margin:8px 0 10px 0;padding:10px 14px;background:#fef2f2;border:1.5px solid #fca5a5;border-left:5px solid #dc2626;border-radius:10px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;";
        host.insertBefore(banner, host.firstChild);
      }
      banner.innerHTML = `
        <div style="flex:1;min-width:240px;font-size:0.82rem;color:#7f1d1d;line-height:1.45;">
          <strong>⚠️ EMIS எண் விடுபட்டுள்ளது (${escHtmlV1046(ctx.stdStr)}-ஆம் வகுப்பு — ${missing.length} மாணவர்கள்):</strong>
          ${sampleNames}${moreTxt}. மதிப்பெண்கள் தவறான மாணவருக்கு மாறாமல் பாதுகாக்க இவர்களின் 10-இலக்க EMIS எண்ணை உடனே உள்ளிடவும்.
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <button type="button" id="v1081BulkDelDummyBtn" class="btn btn-outline btn-sm" style="background:#fff;color:#991b1b;border:1.5px solid #dc2626;font-weight:900;white-space:nowrap;">
            🧹 டம்மி வரிசைகளை நீக்கு (${missing.length})
          </button>
          <button type="button" id="v1044OpenFixMissingEmisBtn" class="btn btn-primary btn-sm" style="background:#dc2626;border-color:#dc2626;font-weight:800;white-space:nowrap;">
            ✏️ EMIS எண் சரிசெய் (${missing.length})
          </button>
        </div>`;
      const fixBtn = document.getElementById("v1044OpenFixMissingEmisBtn");
      if (fixBtn) {
        fixBtn.onclick = function() { openFixMissingEmisModalV1044(ctx, missing); };
      }
      const bulkBtn = document.getElementById("v1081BulkDelDummyBtn");
      if (bulkBtn) {
        bulkBtn.onclick = function() {
          if (typeof window.openBulkDeleteDummyStudentsModalV1081 === "function") {
            window.openBulkDeleteDummyStudentsModalV1081(ctx, missing);
          }
        };
      }
    } catch (e) {}
  }

  function ensureClassMasterAddStudentBtnV1057() {
    try {
      if (document.body && document.body.classList.contains("class-teacher-mode")) return;
      const cmPane = document.getElementById("mtMainSectionClassMaster");
      if (!cmPane || cmPane.style.display === "none") return;
      if (document.getElementById("v1057ClassMasterAddStuBtn")) return;
      const excelBtn = cmPane.querySelector("button[onclick*='triggerMidTermEmisStudentExcelUpload'], button[onclick*='removeDuplicate']");
      if (excelBtn && excelBtn.parentElement) {
        const b = document.createElement("button");
        b.type = "button";
        b.id = "v1057ClassMasterAddStuBtn";
        b.className = "btn btn-primary btn-sm";
        b.style.cssText = "background:#0f766e;border-color:#0f766e;font-weight:900;white-space:nowrap;";
        b.textContent = "➕ +1 புதிய மாணவர் சேர் (EMIS)";
        b.onclick = function() { window.addMidTermStudentRows(1); };
        excelBtn.parentElement.insertBefore(b, excelBtn.nextSibling);
      }
    } catch (e) {}
  }

  if (typeof window.renderSchoolMidTermModule === "function" && !window.renderSchoolMidTermModule.__v1044EmisWrapped) {
    const _origMtRender = window.renderSchoolMidTermModule;
    window.renderSchoolMidTermModule = function() {
      const res = _origMtRender.apply(this, arguments);
      setTimeout(function() {
        renderMissingEmisAlertBannerV1044();
        ensureClassMasterAddStudentBtnV1057();
      }, 30);
      return res;
    };
    window.renderSchoolMidTermModule.__v1044EmisWrapped = true;
  }
})();
;

// --- [Extracted Script Block #65] ---
// === CEOSVG v11.14: Admin EBS Drop-Down Viewer, Live Editor & D1 Sync ===
(function() {
  if (window.__ceosvgV1052EbsDropdownMgrApplied) return;
  window.__ceosvgV1052EbsDropdownMgrApplied = true;

  const DD_STORE_KEY = "CEOSVG_EBS_DROPDOWN_LIVE_V5";
  const DD_D1_PATH = "ceosvg_live/stores/CEOSVG_EBS_DROPDOWN_LIVE_V5";
  let DEFAULT_SNAPSHOT = null;
  try {
    if (typeof EBS_DROPDOWN_DATA === "object" && EBS_DROPDOWN_DATA) {
      DEFAULT_SNAPSHOT = JSON.parse(JSON.stringify(EBS_DROPDOWN_DATA));
    }
  } catch (e) {}

  const CAT_LABELS = {
    designations: "பதவிகள் (Designations)",
    designationSubjects: "நியமனப் பாடங்கள் (Designation Subjects)",
    teachingSubjects: "கற்பிக்கும் பாடங்கள் (Teaching Subjects)",
    presentYearDuties: "நடப்பு ஆண்டுப் பணிகள் (2025-26 Duties)",
    lastYearExamDuties: "கடந்த ஆண்டுத் தேர்வுப் பணிகள் (Teaching)",
    lastYearExamDutiesNonTeaching: "கடந்த ஆண்டுத் தேர்வுப் பணிகள் (Non-Teaching)",
    lastYearCampDuties: "விடைத்தாள் முகாம் பணிகள் (Camp Duties)",
    lastYearCampCentres: "கடந்த ஆண்டு முகாம் மையங்கள்",
    scriptCollectionCamps: "விடைத்தாள் சேகரிப்பு மையங்கள்",
    valuationCamps: "மதிப்பீட்டு முகாம்கள் (Valuation Camps)",
    exemptionGrounds: "விலக்கு காரணங்கள் (Exemption Grounds)",
    differentlyAbledTypes: "மாற்றுத்திறனாளி வகைகள்",
    longLeaveTypes: "நீண்ட விடுப்பு வகைகள் (Long Leave)",
    prefixes: "முன்னொட்டுகள் (Prefixes)",
    genders: "பாலினம் (Genders)",
    natureOfAppointments: "நியமனத் தன்மை (Nature)",
    contractTypes: "ஒப்பந்த வகை (Type of Contract)",
    modeFirstAppointments: "முதல் நியமன முறை",
    modePresentPosts: "தற்போதைய பதவி முறை",
    residentialDistricts: "இருப்பிட மாவட்டங்கள்",
    blocks: "வட்டாரங்கள் (Blocks)",
    practicalCentres10: "10-ஆம் வகுப்பு செய்முறை மையங்கள்",
    practicalCentres12: "12-ஆம் வகுப்பு செய்முறை மையங்கள்"
  };

  function escHtml(s) {
    if (typeof escapeHtmlAttr === "function") return escapeHtmlAttr(s);
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function applyLiveDropdownObj(obj) {
    if (!obj || typeof obj !== "object" || typeof EBS_DROPDOWN_DATA === "undefined") return false;
    let changed = false;
    Object.keys(obj).forEach(k => {
      if (Array.isArray(obj[k])) {
        EBS_DROPDOWN_DATA[k] = JSON.parse(JSON.stringify(obj[k]));
        changed = true;
      }
    });
    if (changed && typeof safeSetStorage === "function") {
      try { safeSetStorage(DD_STORE_KEY, EBS_DROPDOWN_DATA, true); } catch (e) {}
    }
    return changed;
  }

  // Hydrate live EBS Drop-Downs from Cloudflare D1 on startup so all 282 schools see Admin edits
  async function hydrateEbsDropdownsFromD1() {
    try {
      const wBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
      const tok = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
      const r = await fetch(`${wBase}/__d1/node?k=${encodeURIComponent(DD_D1_PATH)}`, {
        headers: tok ? { "Authorization": "Bearer " + tok } : {}
      }).catch(() => null);
      if (r && r.ok) {
        const d = await r.json().catch(() => null);
        if (d && typeof d === "object") {
          applyLiveDropdownObj(d);
          if (typeof renderSchoolEbsModule === "function" && typeof activeSchoolSession !== "undefined" && activeSchoolSession && typeof currentSchoolTabKey !== "undefined" && currentSchoolTabKey === "ebs") {
            try { renderSchoolEbsModule(); } catch (e) {}
          }
        }
      }
    } catch (e) {}
  }
  setTimeout(hydrateEbsDropdownsFromD1, 900);

  async function saveEbsDropdownsToCloudV1052() {
    if (typeof safeSetStorage === "function") {
      safeSetStorage(DD_STORE_KEY, EBS_DROPDOWN_DATA, true);
    }
    let d1Ok = false;
    try {
      const wBase = (typeof getWorkerBaseV85 === "function") ? getWorkerBaseV85() : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
      const tok = (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("CEOSVG_WORKER_SESSION_TOKEN_V88") : "") || "";
      const r = await fetch(`${wBase}/__d1/upsert`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(tok ? { "Authorization": "Bearer " + tok } : {}) },
        body: JSON.stringify({ items: [{ k: DD_D1_PATH, v: EBS_DROPDOWN_DATA }], fbBackup: true })
      });
      if (r && r.ok) d1Ok = true;
    } catch (e) {}
    return d1Ok;
  }

  let activeCatKey = "designations";
  let searchQuery = "";

  window.openAdminEbsDropdownManagerV1052 = function() {
    if (typeof EBS_DROPDOWN_DATA !== "object" || !EBS_DROPDOWN_DATA) return;
    let ov = document.getElementById("ceosvgEbsDropdownManagerModalV1052");
    if (ov) ov.remove();

    ov = document.createElement("div");
    ov.id = "ceosvgEbsDropdownManagerModalV1052";
    ov.style.cssText = "position:fixed;inset:0;z-index:100030;background:rgba(15,23,42,0.62);display:flex;align-items:center;justify-content:center;padding:14px;";
    ov.innerHTML = `
      <div style="background:#fff;border-radius:12px;max-width:980px;width:100%;max-height:90vh;display:flex;flex-direction:column;padding:18px 20px;box-shadow:0 24px 50px rgba(0,0,0,0.3);border-top:5px solid #4c1d95;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px;">
          <div>
            <div style="font-size:1.05rem;font-weight:900;color:#4c1d95;">📋 EBS படிவ Drop-Down பட்டியல் மேலாண்மை (23 பட்டியல்கள்)</div>
            <div style="font-size:0.78rem;color:#475569;">இங்கு சேமிக்கும் மாற்றங்கள் D1 வழியாக அனைத்து 282 பள்ளிகளின் EBS படிவங்களிலும் உடனே பிரதிபலிக்கும்.</div>
          </div>
          <button type="button" id="v1052DdCloseBtn" style="background:none;border:none;font-size:1.25rem;cursor:pointer;color:#64748b;font-weight:900;">✕</button>
        </div>

        <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:10px;background:#f8fafc;padding:10px;border-radius:8px;border:1px solid #cbd5e1;">
          <div style="flex:1;min-width:240px;">
            <label style="display:block;font-size:0.72rem;font-weight:800;color:#4c1d95;margin-bottom:3px;">பட்டியல் பிரிவு (Category):</label>
            <select id="v1052DdCatSel" class="form-control" style="font-weight:800;font-size:0.84rem;"></select>
          </div>
          <div style="flex:1;min-width:200px;">
            <label style="display:block;font-size:0.72rem;font-weight:800;color:#0f294a;margin-bottom:3px;">தேடு (Search):</label>
            <input type="text" id="v1052DdSearchInp" placeholder="பெயர் அல்லது குறியீடு தேடுக..." class="form-control" style="font-size:0.84rem;font-weight:700;">
          </div>
          <div style="display:flex;gap:6px;align-self:flex-end;">
            <button type="button" id="v1052DdAddBtn" class="btn btn-primary btn-sm" style="background:#15803d;border-color:#15803d;font-weight:800;">➕ Add New</button>
            <button type="button" id="v1052DdResetCatBtn" class="btn btn-outline btn-sm" style="color:#b45309;border-color:#f59e0b;font-weight:800;">↺ Default</button>
          </div>
        </div>

        <div id="v1052DdTableWrap" style="flex:1;overflow-y:auto;border:1px solid #cbd5e1;border-radius:8px;"></div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-top:12px;">
          <div id="v1052DdCountBadge" style="font-size:0.80rem;font-weight:800;color:#475569;"></div>
          <div style="display:flex;gap:8px;">
            <button type="button" id="v1052DdCancelBtn" class="btn btn-outline btn-sm">Close</button>
            <button type="button" id="v1052DdSaveBtn" class="btn btn-primary btn-sm" style="background:#4c1d95;border-color:#4c1d95;font-weight:900;">💾 Save &amp; Sync D1</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(ov);

    const catSel = document.getElementById("v1052DdCatSel");
    const searchInp = document.getElementById("v1052DdSearchInp");
    const tblWrap = document.getElementById("v1052DdTableWrap");
    const countBadge = document.getElementById("v1052DdCountBadge");

    function populateCatSelect() {
      const keys = Object.keys(EBS_DROPDOWN_DATA).filter(k => Array.isArray(EBS_DROPDOWN_DATA[k]));
      if (!keys.includes(activeCatKey) && keys.length > 0) activeCatKey = keys[0];
      catSel.innerHTML = keys.map(k => {
        const lbl = CAT_LABELS[k] || k;
        const cnt = (EBS_DROPDOWN_DATA[k] || []).length;
        return `<option value="${escHtml(k)}" ${k === activeCatKey ? "selected" : ""}>${escHtml(lbl)} (${cnt})</option>`;
      }).join("");
    }

    function detectFields(arr) {
      const sample = arr.find(x => x && typeof x === "object");
      if (!sample) return null;
      return Object.keys(sample);
    }

    function renderCatTable() {
      const arr = Array.isArray(EBS_DROPDOWN_DATA[activeCatKey]) ? EBS_DROPDOWN_DATA[activeCatKey] : [];
      const fields = detectFields(arr);
      const q = searchQuery.trim().toLowerCase();
      const filtered = [];
      arr.forEach((item, idx) => {
        const hay = (typeof item === "object" && item) ? JSON.stringify(item).toLowerCase() : String(item || "").toLowerCase();
        if (!q || hay.includes(q)) filtered.push({ idx, item });
      });

      countBadge.textContent = `மொத்தம்: ${arr.length} உருப்படிகள் (காட்டப்படுவது: ${filtered.length})`;

      if (!fields) {
        const rows = filtered.map(({ idx, item }, n) => `
          <tr>
            <td style="text-align:center;font-weight:700;padding:6px;border-bottom:1px solid #e2e8f0;width:54px;">${idx + 1}</td>
            <td style="padding:6px;border-bottom:1px solid #e2e8f0;">
              <input type="text" class="form-control v1052-dd-str" data-idx="${idx}" value="${escHtml(String(item == null ? "" : item))}" style="font-size:0.82rem;font-weight:700;padding:4px 8px;">
            </td>
            <td style="text-align:center;padding:6px;border-bottom:1px solid #e2e8f0;width:72px;">
              <button type="button" class="btn btn-outline btn-sm v1052-dd-del" data-idx="${idx}" style="color:#dc2626;border-color:#fecaca;padding:3px 8px;font-weight:800;">🗑️</button>
            </td>
          </tr>`).join("");
        tblWrap.innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:0.82rem;"><thead><tr style="background:#0f294a;color:#fff;position:sticky;top:0;z-index:2;"><th style="padding:7px;width:54px;">வ.எண்</th><th style="padding:7px;text-align:left;">மதிப்பு (Value)</th><th style="padding:7px;width:72px;">நீக்கு</th></tr></thead><tbody>${rows || '<tr><td colspan="3" style="text-align:center;padding:18px;color:#64748b;">பொருத்தமான தரவு இல்லை</td></tr>'}</tbody></table>`;
        tblWrap.querySelectorAll(".v1052-dd-str").forEach(inp => {
          inp.addEventListener("input", () => { arr[Number(inp.getAttribute("data-idx"))] = inp.value; });
        });
      } else {
        const hdrs = fields.map(f => `<th style="padding:7px;text-align:left;">${escHtml(f)}</th>`).join("");
        const rows = filtered.map(({ idx, item }) => {
          const cells = fields.map(f => {
            const v = (item && item[f] !== undefined) ? item[f] : "";
            const narrow = (f === "code" || f === "short" || f === "classRange") ? "max-width:110px;" : "";
            return `<td style="padding:6px;border-bottom:1px solid #e2e8f0;${narrow}"><input type="text" class="form-control v1052-dd-obj" data-idx="${idx}" data-field="${escHtml(f)}" value="${escHtml(String(v))}" style="font-size:0.80rem;font-weight:700;padding:4px 7px;"></td>`;
          }).join("");
          return `<tr><td style="text-align:center;font-weight:700;padding:6px;border-bottom:1px solid #e2e8f0;width:54px;">${idx + 1}</td>${cells}<td style="text-align:center;padding:6px;border-bottom:1px solid #e2e8f0;width:72px;"><button type="button" class="btn btn-outline btn-sm v1052-dd-del" data-idx="${idx}" style="color:#dc2626;border-color:#fecaca;padding:3px 8px;font-weight:800;">🗑️</button></td></tr>`;
        }).join("");
        tblWrap.innerHTML = `<table style="width:100%;border-collapse:collapse;font-size:0.82rem;"><thead><tr style="background:#0f294a;color:#fff;position:sticky;top:0;z-index:2;"><th style="padding:7px;width:54px;">வ.எண்</th>${hdrs}<th style="padding:7px;width:72px;">நீக்கு</th></tr></thead><tbody>${rows || `<tr><td colspan="${fields.length + 2}" style="text-align:center;padding:18px;color:#64748b;">பொருத்தமான தரவு இல்லை</td></tr>`}</tbody></table>`;
        tblWrap.querySelectorAll(".v1052-dd-obj").forEach(inp => {
          inp.addEventListener("input", () => {
            const i = Number(inp.getAttribute("data-idx"));
            const f = inp.getAttribute("data-field");
            if (arr[i] && typeof arr[i] === "object") arr[i][f] = inp.value;
          });
        });
      }

      tblWrap.querySelectorAll(".v1052-dd-del").forEach(btn => {
        btn.onclick = function() {
          const i = Number(btn.getAttribute("data-idx"));
          arr.splice(i, 1);
          populateCatSelect();
          renderCatTable();
        };
      });
    }

    populateCatSelect();
    renderCatTable();

    catSel.onchange = () => { activeCatKey = catSel.value; searchQuery = ""; searchInp.value = ""; renderCatTable(); };
    searchInp.oninput = () => { searchQuery = searchInp.value; renderCatTable(); };

    document.getElementById("v1052DdAddBtn").onclick = () => {
      if (!Array.isArray(EBS_DROPDOWN_DATA[activeCatKey])) EBS_DROPDOWN_DATA[activeCatKey] = [];
      const arr = EBS_DROPDOWN_DATA[activeCatKey];
      const fields = detectFields(arr);
      if (!fields) {
        arr.push("");
      } else {
        const obj = {};
        fields.forEach(f => { obj[f] = f === "code" ? String(arr.length + 1) : ""; });
        arr.push(obj);
      }
      searchQuery = ""; searchInp.value = "";
      populateCatSelect();
      renderCatTable();
      tblWrap.scrollTop = tblWrap.scrollHeight;
    };

    document.getElementById("v1052DdResetCatBtn").onclick = () => {
      if (!DEFAULT_SNAPSHOT || !Array.isArray(DEFAULT_SNAPSHOT[activeCatKey])) return;
      EBS_DROPDOWN_DATA[activeCatKey] = JSON.parse(JSON.stringify(DEFAULT_SNAPSHOT[activeCatKey]));
      populateCatSelect();
      renderCatTable();
      if (typeof showToast === "function") showToast("↺ இந்தப் பட்டியல் இயல்புநிலைக்கு மீட்டமைக்கப்பட்டது (சேமிக்க 'சேமி & D1 ஒத்திசை' அழுத்தவும்).", "#0284c7");
    };

    const closeM = () => { if (ov) ov.remove(); };
    document.getElementById("v1052DdCloseBtn").onclick = closeM;
    document.getElementById("v1052DdCancelBtn").onclick = closeM;
    ov.onclick = (e) => { if (e.target === ov) closeM(); };

    document.getElementById("v1052DdSaveBtn").onclick = async function() {
      const btn = this;
      btn.disabled = true; btn.textContent = "⏳ சேமிக்கப்படுகிறது...";
      // Trim & drop completely blank items
      Object.keys(EBS_DROPDOWN_DATA).forEach(k => {
        if (!Array.isArray(EBS_DROPDOWN_DATA[k])) return;
        EBS_DROPDOWN_DATA[k] = EBS_DROPDOWN_DATA[k].filter(x => {
          if (x && typeof x === "object") return Object.values(x).some(v => String(v || "").trim() !== "");
          return String(x || "").trim() !== "";
        });
      });
      const d1Ok = await saveEbsDropdownsToCloudV1052();
      btn.disabled = false; btn.textContent = "💾 Save & Sync D1";
      populateCatSelect();
      renderCatTable();
      if (typeof renderSchoolEbsModule === "function" && typeof activeSchoolSession !== "undefined" && activeSchoolSession) {
        try { renderSchoolEbsModule(); } catch (e) {}
      }
      if (typeof showToast === "function") {
        showToast(d1Ok ? "✅ EBS Drop-Down பட்டியல்கள் Cloudflare D1-இல் சேமிக்கப்பட்டன!" : "✅ உள்ளூரில் சேமிக்கப்பட்டது (D1 இணைப்பைச் சரிபார்க்கவும்).", d1Ok ? "#15803d" : "#d97706");
      }
    };
  };
})();
;

// --- [Extracted Script Block #66] ---
// === CEOSVG v11.14: Restore Type-to-Search Exam Centre Comboboxes in EBS Form-3 & Form-4 ===
(function() {
  if (window.__ceosvgV1058SearchableCentreReattachApplied) return;
  window.__ceosvgV1058SearchableCentreReattachApplied = true;

  if (typeof window.openEbsStaffProfileModal === "function" && !window.openEbsStaffProfileModal.__v1058ComboWrapped) {
    const _prevOpenStfModal = window.openEbsStaffProfileModal;
    window.openEbsStaffProfileModal = function() {
      const res = _prevOpenStfModal.apply(this, arguments);
      setTimeout(function() {
        try {
          if (typeof window.enhanceAllEbsCentreDropdowns === "function") {
            window.enhanceAllEbsCentreDropdowns();
          }
        } catch (e) {}
      }, 25);
      return res;
    };
    window.openEbsStaffProfileModal.__v1058ComboWrapped = true;
  }
})();
;

// --- [Extracted Script Block #67] ---
// v11.14: 1-Click Sync/Restore Missing Students from Class Master & All Sibling Exams (clears tombstones for restored students & saves to D1)
window.syncMissingStudentsFromSiblingExamsV1063 = function() {
  try {
    if (typeof activeSchoolSession === "undefined" || !activeSchoolSession) return;
    const uNo = String(activeSchoolSession.uNo || "").trim();
    const is12 = (String(_activeResultAnalysisStd || "10") === "12");
    const termKey = _activeMidTermTermKey || "2026_MIDTERM_2";
    const termStoreKey = is12 ? (typeof get12thTermStoreKey === "function" ? get12thTermStoreKey(termKey) : (termKey + "__STD12")) : termKey;
    const store = getExamResultAnalysisStore();
    const cm = is12 ? getSchool12thClassMasterStore(uNo) : getSchoolClassMasterStore(uNo);
    const rec = is12 ? getSchool12thExamRecord(uNo, termKey) : getSchoolMidTermRecord(uNo, termKey, "10");
    if (!rec || !cm) return;
    if (!Array.isArray(rec.students)) rec.students = [];
    if (!Array.isArray(cm.roster)) cm.roster = [];

    const normNm = (s) => String((s && (s.nameEn || s.nameTa || s.name)) || "").trim().toUpperCase().replace(/\s+/g, " ");
    const normSec = (s) => String((s && s.section) || "A").trim().toUpperCase();
    const normEmis = (s) => String((s && s.emisId) || "").trim();
    const getKey = (s, i) => (typeof _studentMergeKeyV948 === "function") ? _studentMergeKeyV948(s, i) : (normEmis(s) ? ("E_" + normEmis(s)) : ("N_" + normSec(s) + "_" + normNm(s)));

    // v11.64 Fix: Distinguish same-name students in the same section by EMIS ID (and Roll No / DOB when EMIS ID is blank)
    const normRoll = (s) => String((s && s.rollNo) || "").trim().toUpperCase();
    const normDob = (s) => String((s && s.dob) || "").trim();
    const buildNoEmisSig = (s) => {
      const sc = normSec(s), nm = normNm(s), rn = normRoll(s), db = normDob(s);
      if (rn) return sc + "|" + nm + "|R:" + rn;
      if (db) return sc + "|" + nm + "|D:" + db;
      return sc + "|" + nm;
    };

    // Index students already in active exam
    const exKeySet = new Set();
    const exEmisSet = new Set();
    const exNoEmisSigSet = new Set(); // Only for existing rows that lack an EMIS ID
    rec.students.forEach((st, i) => {
      if (!st || typeof st !== "object") return;
      const k = getKey(st, i); if (k) exKeySet.add(k);
      const em = normEmis(st);
      if (em) {
        exEmisSet.add(em);
      } else {
        const nm = normNm(st);
        if (nm) exNoEmisSigSet.add(buildNoEmisSig(st));
      }
    });

    // Collect candidate pool from cm.roster + ALL sibling exam terms of the same standard (ignoring deletedStudentKeys)
    const missing = [];
    const seenAddKey = new Set();
    const seenAddEmis = new Set();
    const seenAddNoEmisSig = new Set();
    const consider = (s, i) => {
      if (!s || typeof s !== "object") return;
      const nm = normNm(s);
      const em = normEmis(s);
      if (!nm && !em) return;
      const k = getKey(s, i);
      const noEmisSig = buildNoEmisSig(s);

      if (em) {
        // Distinct EMIS ID: match ONLY by EMIS ID (or exact key), NEVER falsely skip because another student shares the same name!
        if (exEmisSet.has(em) || seenAddEmis.has(em)) return;
        // Also avoid duplicating a legacy no-EMIS row with identical sec|name|rollNo
        if (nm && exNoEmisSigSet.has(noEmisSig)) return;
      } else {
        if ((k && exKeySet.has(k)) || (nm && exNoEmisSigSet.has(noEmisSig))) return;
        if ((k && seenAddKey.has(k)) || (nm && seenAddNoEmisSig.has(noEmisSig))) return;
      }

      missing.push({
        stu: {
          id: s.id || ("STU_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6)),
          rollNo: s.rollNo || "",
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
        },
        key: k,
        emis: em,
        noEmisSig: noEmisSig
      });
      if (k) seenAddKey.add(k);
      if (em) seenAddEmis.add(em);
      else if (nm) seenAddNoEmisSig.add(noEmisSig);
    };

    cm.roster.forEach((r, i) => consider(r, i));
    if (store && typeof store === "object") {
      Object.keys(store).forEach(tk => {
        if (tk.startsWith("_") || tk === termStoreKey) return;
        const isTk12 = tk.endsWith("__STD12");
        if ((is12 && !isTk12) || (!is12 && isTk12)) return;
        const sib = store[tk] && store[tk][uNo];
        if (sib && Array.isArray(sib.students)) {
          sib.students.forEach((s, i) => consider(s, i));
        }
      });
    }

    if (missing.length === 0) {
      if (typeof showToast === "function") {
        showToast("✅ பிற தேர்வுகளில் உள்ள அனைத்து மாணவர்களும் ஏற்கனவே இத்தேர்வில் உள்ளனர் (விடுபட்ட மாணவர்கள் இல்லை).", "#0f766e", true);
      }
      return;
    }

    const secCounts = {};
    missing.forEach(m => {
      const sc = String(m.stu.section || "A").trim();
      secCounts[sc] = (secCounts[sc] || 0) + 1;
    });
    const secSummary = Object.keys(secCounts).sort().map(sc => `பிரிவு ${sc}: ${secCounts[sc]}`).join(", ");
    const termMeta = (typeof EXAM_RESULT_TERMS_META === "object" && EXAM_RESULT_TERMS_META[termKey]) ? EXAM_RESULT_TERMS_META[termKey] : { shortName: termKey };

    const ok = confirm(
      `🔄 விடுபட்ட மாணவர்கள் கண்டறியப்பட்டனர்!

` +
      `தற்போதைய தேர்வு: ${termMeta.shortName} (${is12 ? "12-ஆம் வகுப்பு" : "10-ஆம் வகுப்பு"})
` +
      `இணைக்கப்படவுள்ள விடுபட்ட மாணவர்கள்: ${missing.length} பேர்
` +
      `(${secSummary})

` +
      `• ஏற்கனவே உள்ள மாணவர்களின் மதிப்பெண்களுக்கு எவ்வித பாதிப்பும் ஏற்படாது.
` +
      `• முன்பு தவறுதலாக நீக்கப்பட்டிருந்தாலும் மீண்டும் இணைக்கப்படும்.

` +
      `இந்த ${missing.length} மாணவர்களையும் இத்தேர்வில் இணைத்து சேமிக்கவா?`
    );
    if (!ok) return;

    // Clear deletedStudentKeys tombstones for the restored students in both rec and cm
    const restoreKeys = new Set();
    missing.forEach(m => {
      if (m.key) restoreKeys.add(m.key);
      if (m.emis) restoreKeys.add("E_" + m.emis);
    });
    if (Array.isArray(rec.deletedStudentKeys)) {
      rec.deletedStudentKeys = rec.deletedStudentKeys.filter(k => !restoreKeys.has(k));
    }
    if (Array.isArray(cm.deletedStudentKeys)) {
      cm.deletedStudentKeys = cm.deletedStudentKeys.filter(k => !restoreKeys.has(k));
    }
    if (!Array.isArray(rec.restoredStudentKeys)) rec.restoredStudentKeys = [];
    if (!Array.isArray(cm.restoredStudentKeys)) cm.restoredStudentKeys = [];
    restoreKeys.forEach(rk => {
      if (!rec.restoredStudentKeys.includes(rk)) rec.restoredStudentKeys.push(rk);
      if (!cm.restoredStudentKeys.includes(rk)) cm.restoredStudentKeys.push(rk);
    });

    // Index existing cm.roster to avoid duplicates when healing cm.roster (v11.64: EMIS-first, never block same-name distinct EMIS IDs)
    const cmEmisSet = new Set(cm.roster.map(r => normEmis(r)).filter(Boolean));
    const cmNoEmisSigSet = new Set(cm.roster.filter(r => !normEmis(r)).map(r => buildNoEmisSig(r)));

    missing.forEach(m => {
      const copy = Object.assign({}, m.stu, {
        status: "PRESENT",
        marks: is12 ? {} : { TAMIL: "", ENGLISH: "", MATHS: "", SCIENCE: "", SOCIAL: "" },
        markParts: {}
      });
      rec.students.push(copy);
      const alreadyInCm = m.emis ? cmEmisSet.has(m.emis) : cmNoEmisSigSet.has(m.noEmisSig);
      if (!alreadyInCm) {
        cm.roster.push(Object.assign({}, m.stu));
        if (m.emis) cmEmisSet.add(m.emis);
        else cmNoEmisSigSet.add(m.noEmisSig);
      }
    });

    const nowIso = new Date().toISOString();
    rec.updatedAt = nowIso;
    cm.updatedAt = nowIso;
    if (window._dirtyRaSectionsByUNo && window._dirtyRaSectionsByUNo[uNo]) window._dirtyRaSectionsByUNo[uNo].clear();
    if (typeof window.clearMidTermCalcMemoV90 === "function") window.clearMidTermCalcMemoV90();
    saveExamResultAnalysisStore(true);
    // Bypass cloud deletedStudentKeys union so cleared tombstones persist permanently to Cloudflare D1
    window._raBypassCloudUnionMergeStd = is12 ? "12" : "10";
    if (typeof pushCloudUpdate === "function") {
      pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] synced ${missing.length} missing ${is12 ? "12th" : "10th"} students into ${termKey}`, uNo);
    }
    if (typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();
    if (typeof showToast === "function") {
      showToast(`✅ ${missing.length} விடுபட்ட மாணவர்கள் (${secSummary}) வெற்றிகரமாக இணைக்கப்பட்டு சேமிக்கப்பட்டனர்!`, "#15803d", true);
    }
  } catch (err) {
    console.error("[v11.14 Sync Missing Students]", err);
    if (typeof showToast === "function") showToast("❌ மாணவர்களை இணைப்பதில் பிழை ஏற்பட்டது.", "#dc2626", true);
  }
};
;

// --- [Extracted Script Block #68] ---
// === CEOSVG v11.14: Direct Click-to-Edit Single Student EMIS ID Modal (with Auto-Suggest from Sibling Exams) ===
window.editSingleStudentEmisV1069 = function(origIdx) {
  try {
    if (typeof activeSchoolSession === "undefined" || !activeSchoolSession) return;
    const uNo = String(activeSchoolSession.uNo || "").trim();
    const is12 = (String(_activeResultAnalysisStd || "10") === "12");
    const termKey = _activeMidTermTermKey || "2026_MIDTERM_2";
    const termStoreKey = is12 ? (typeof get12thTermStoreKey === "function" ? get12thTermStoreKey(termKey) : (termKey + "__STD12")) : termKey;
    const rec = is12 ? getSchool12thExamRecord(uNo, termKey) : getSchoolMidTermRecord(uNo, termKey, "10");
    if (!rec || !Array.isArray(rec.students) || origIdx < 0 || origIdx >= rec.students.length) return;
    const stu = rec.students[origIdx];
    const esc = (v) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(v) : String(v == null ? "" : v);
    const normNm = (s) => String((s && (s.nameEn || s.nameTa || s.name)) || "").trim().toUpperCase().replace(/\s+/g, " ");
    const curEmis = String(stu.emisId || "").trim();
    const stuNameDisp = stu.nameTa || stu.nameEn || stu.name || "(பெயர் இல்லை)";
    const targetNm = normNm(stu);
    const targetRoll = String(stu.rollNo || "").trim();

    // Auto-detect if this student already has a valid EMIS ID in Class Master or any sibling exam of the same standard
    let suggestedEmis = "";
    if (!/^\d{10,18}$/.test(curEmis)) {
      const store = getExamResultAnalysisStore();
      const cm = is12 ? getSchool12thClassMasterStore(uNo) : getSchoolClassMasterStore(uNo);
      const checkArr = (arr) => {
        if (!Array.isArray(arr) || suggestedEmis) return;
        for (const s2 of arr) {
          if (!s2 || typeof s2 !== "object") continue;
          const em2 = String(s2.emisId || "").trim();
          if (!/^\d{10,18}$/.test(em2)) continue;
          const nm2 = normNm(s2);
          const rn2 = String(s2.rollNo || "").trim();
          if ((targetNm && nm2 === targetNm) || (targetRoll && rn2 && rn2 === targetRoll && (!targetNm || !nm2 || nm2.slice(0, 4) === targetNm.slice(0, 4)))) {
            suggestedEmis = em2;
            break;
          }
        }
      };
      if (cm && Array.isArray(cm.roster)) checkArr(cm.roster);
      if (!suggestedEmis && store && typeof store === "object") {
        Object.keys(store).forEach(tk => {
          if (suggestedEmis || tk.startsWith("_") || tk === termStoreKey) return;
          const isTk12 = tk.endsWith("__STD12");
          if ((is12 && !isTk12) || (!is12 && isTk12)) return;
          const sib = store[tk] && store[tk][uNo];
          if (sib && Array.isArray(sib.students)) checkArr(sib.students);
        });
      }
    }

    let ov = document.getElementById("ceosvgEditSingleEmisModalV1069");
    if (ov) ov.remove();
    ov = document.createElement("div");
    ov.id = "ceosvgEditSingleEmisModalV1069";
    ov.style.cssText = "position:fixed;inset:0;z-index:100045;background:rgba(15,23,42,0.58);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.innerHTML = `
      <div style="background:#fff;border-radius:12px;max-width:450px;width:100%;padding:20px 22px;box-shadow:0 22px 48px rgba(0,0,0,0.30);border-top:5px solid #0f766e;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <div style="font-size:1.0rem;font-weight:900;color:#0f294a;">✏️ மாணவர் EMIS எண் திருத்தம்</div>
          <button type="button" id="v1069EmisCloseX" style="background:none;border:none;font-size:1.2rem;cursor:pointer;color:#64748b;font-weight:900;">✕</button>
        </div>
        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:10px 12px;margin-bottom:12px;font-size:0.82rem;color:#0f294a;line-height:1.5;">
          <div><strong>மாணவர்:</strong> <span style="font-weight:900;color:#0f766e;">${esc(stuNameDisp)}</span></div>
          <div><strong>வகுப்பு &amp; பிரிவு:</strong> ${is12 ? "12-ஆம் வகுப்பு" : "10-ஆம் வகுப்பு"} — பிரிவு ${esc(stu.section || "A")} &nbsp;|&nbsp; <strong>Roll No:</strong> ${esc(targetRoll || "-")}</div>
        </div>
        ${suggestedEmis ? `
          <div style="background:#eff6ff;border:1px solid #93c5fd;border-radius:8px;padding:8px 10px;margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:0.80rem;">
            <span style="color:#1e40af;font-weight:800;">⚡ பிற தேர்வில் உள்ள EMIS எண்: <strong style="font-family:monospace;">${esc(suggestedEmis)}</strong></span>
            <button type="button" id="v1069UseSugBtn" class="btn btn-primary btn-sm" style="background:#1d4ed8;border-color:#1d4ed8;font-weight:800;padding:3px 9px;font-size:0.74rem;">Apply</button>
          </div>` : ""}
        <label style="display:block;font-size:0.80rem;font-weight:800;color:#0f294a;margin-bottom:4px;">மாணவர் EMIS எண் (10–18 இலக்கங்கள்) <span style="color:#dc2626;">*</span></label>
        <input type="text" id="v1069SingleEmisInp" maxlength="18" inputmode="numeric" value="${esc(curEmis.replace(/\D/g, "").slice(0, 18))}" placeholder="எ.கா: 2020893527" class="form-control" style="font-weight:900;font-size:0.95rem;letter-spacing:0.8px;margin-bottom:10px;">
        <div id="v1069SingleEmisErr" style="display:none;color:#dc2626;font-size:0.78rem;font-weight:800;background:#fef2f2;border:1px solid #fecaca;padding:6px 10px;border-radius:6px;margin-bottom:10px;"></div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button type="button" id="v1069EmisCancelBtn" class="btn btn-outline btn-sm" style="font-weight:800;">Cancel</button>
          <button type="button" id="v1069EmisSaveBtn" class="btn btn-primary btn-sm" style="background:#0f766e;border-color:#0f766e;font-weight:900;">💾 சேமி (Save EMIS)</button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    const inp = document.getElementById("v1069SingleEmisInp");
    const errEl = document.getElementById("v1069SingleEmisErr");
    const closeM = () => { if (ov) ov.remove(); };
    document.getElementById("v1069EmisCloseX").onclick = closeM;
    document.getElementById("v1069EmisCancelBtn").onclick = closeM;
    ov.onclick = (e) => { if (e.target === ov) closeM(); };
    if (inp) {
      inp.addEventListener("input", () => { inp.value = inp.value.replace(/\D/g, "").slice(0, 18); });
      setTimeout(() => { inp.focus(); inp.select(); }, 50);
    }
    const sugBtn = document.getElementById("v1069UseSugBtn");
    if (sugBtn && inp) {
      sugBtn.onclick = () => { inp.value = suggestedEmis; inp.focus(); };
    }

    document.getElementById("v1069EmisSaveBtn").onclick = function() {
      const val = String((inp && inp.value) || "").trim();
      if (!/^\d{10,18}$/.test(val)) {
        errEl.textContent = "⚠️ சரியான 10 முதல் 18 இலக்க EMIS எண்ணை (எண்கள் மட்டும்) உள்ளிடவும்.";
        errEl.style.display = "block";
        if (inp) inp.focus();
        return;
      }
      const dupIdx = rec.students.findIndex((s, i) => i !== origIdx && s && String(s.emisId || "").trim() === val);
      if (dupIdx >= 0) {
        const dStu = rec.students[dupIdx];
        errEl.textContent = `⚠️ EMIS எண் ${val} ஏற்கனவே "${dStu.nameTa || dStu.nameEn || dStu.name || "-"}" (பிரிவு ${dStu.section || "-"}) என்பவருக்கு உள்ளது!`;
        errEl.style.display = "block";
        if (inp) inp.focus();
        return;
      }
      stu.emisId = val;
      rec.updatedAt = new Date().toISOString();
      if (window._dirtyRaSectionsByUNo && window._dirtyRaSectionsByUNo[uNo]) window._dirtyRaSectionsByUNo[uNo].clear();
      if (typeof window.clearMidTermCalcMemoV90 === "function") window.clearMidTermCalcMemoV90();
      if (typeof saveExamResultAnalysisStore === "function") saveExamResultAnalysisStore();
      if (typeof pushCloudUpdate === "function") {
        pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] updated ${is12 ? "12th" : "10th"} student EMIS -> ${val}`, uNo);
      }
      closeM();
      if (typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();
      if (typeof showToast === "function") {
        showToast(`✅ ${stuNameDisp} — EMIS எண் (${val}) வெற்றிகரமாகச் சேமிக்கப்பட்டது!`, "#15803d", true);
      }
    };
  } catch (err) {
    console.error("[v11.14 Edit Single EMIS]", err);
  }
};
;

// --- [Extracted Script Block #69] ---
// === CEOSVG v11.14: One-Time Safe Migration of Missing Schools' EMIS Student Strength to Cloudflare D1 (Single Source of Truth) ===
window.runOneTimeSeedStudentStrengthToD1V1071 = async function() {
  try {
    const enrollMap = (typeof EMIS_STUDENT_DATA !== "undefined" && EMIS_STUDENT_DATA && EMIS_STUDENT_DATA.schoolEnrollments) ? EMIS_STUDENT_DATA.schoolEnrollments : null;
    const uNos = enrollMap ? Object.keys(enrollMap).filter(k => enrollMap[k] && typeof enrollMap[k] === "object") : [];
    if (uNos.length === 0) {
      showPortalAlertToastV1131("ℹ️ data/emis-student-data.js கோப்பு ஏற்கனவே நீக்கப்பட்டுவிட்டது — தளம் முழுமையாக Cloudflare D1 ஒற்றைத் தரவு முறையில் (Single Source of Truth) இயங்குகிறது!");
      return;
    }
    const ok = confirm(
      `☁️ மாணவர் எண்ணிக்கை — D1 ஒற்றைத் தரவு மாற்றி (One-Time Seed)\n\n` +
      `• மொத்த அடிப்படைப் பள்ளிகள்: ${uNos.length}\n` +
      `• ஏற்கனவே D1-இல் திருத்தம் செய்து சேமித்துள்ள பள்ளிகள் ஒருபோதும் மாற்றப்படாது (100% பாதுகாக்கப்படும்).\n` +
      `• இன்னும் Save செய்யாத பள்ளிகளின் அடிப்படை எண்ணிக்கை மட்டும் Cloudflare D1 (school_extra/{uNo})-இல் சேமிக்கப்படும்.\n\n` +
      `இதைத் தொடங்கவா?`
    );
    if (!ok) return;

    let ov = document.getElementById("ceosvgD1SeedProgressV1071");
    if (ov) ov.remove();
    ov = document.createElement("div");
    ov.id = "ceosvgD1SeedProgressV1071";
    ov.style.cssText = "position:fixed;inset:0;z-index:100060;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:16px;";
    ov.innerHTML = `
      <div style="background:#fff;border-radius:12px;max-width:480px;width:100%;padding:22px;box-shadow:0 24px 55px rgba(0,0,0,0.34);border-top:5px solid #0f766e;text-align:center;">
        <div id="v1071SeedTitle" style="font-size:1.02rem;font-weight:900;color:#0f294a;margin-bottom:8px;">☁️ Cloudflare D1 தரவு சரிபார்க்கப்படுகிறது...</div>
        <div id="v1071SeedSub" style="font-size:0.84rem;font-weight:700;color:#475569;margin-bottom:14px;">தற்போதைய school_extra பதிவுகள் படிக்கப்படுகின்றன...</div>
        <div style="width:100%;height:12px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
          <div id="v1071SeedBar" style="height:100%;width:8%;background:linear-gradient(90deg,#0f766e,#14b8a6);transition:width 0.2s;"></div>
        </div>
      </div>`;
    document.body.appendChild(ov);
    const setProg = (t, s, p) => {
      const te = document.getElementById("v1071SeedTitle"); if (te) te.textContent = t;
      const se = document.getElementById("v1071SeedSub"); if (se) se.textContent = s;
      const be = document.getElementById("v1071SeedBar"); if (be) be.style.width = Math.max(5, Math.min(100, Math.round(p))) + "%";
    };

    // 1) Read live D1 school_extra collection so we NEVER overwrite any school's saved edits
    let liveExtraAll = {};
    try {
      const r = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra"));
      if (r && r.ok) {
        const j = await r.json().catch(() => null);
        if (j && typeof j === "object") liveExtraAll = j;
      }
    } catch (_e) {}

    const hasSavedStrength = (ex) => {
      if (!ex || typeof ex !== "object") return false;
      if (ex.studentsSavedToD1 === true) return true;
      if (!ex.students || typeof ex.students !== "object") return false;
      return Object.values(ex.students).some(c => c && (Number(c.boys || 0) + Number(c.girls || 0)) > 0);
    };

    const toSeed = [];
    let skippedAlreadySaved = 0;
    const nowIso = new Date().toISOString();

    uNos.forEach(uNo => {
      const liveEx = liveExtraAll[uNo] || (typeof schoolExtraDataStore === "object" && schoolExtraDataStore[uNo]) || null;
      if (hasSavedStrength(liveEx)) {
        skippedAlreadySaved++;
        return;
      }
      const em = enrollMap[uNo];
      const nextEx = Object.assign({}, liveEx || {});
      nextEx.students = (em && em.classes && typeof em.classes === "object") ? JSON.parse(JSON.stringify(em.classes)) : {};
      if (em && em.hssGroups && typeof em.hssGroups === "object" && !nextEx.hssGroups) {
        nextEx.hssGroups = JSON.parse(JSON.stringify(em.hssGroups));
      }
      nextEx.studentsSavedToD1 = true;
      nextEx.emisStudentLastUpdated = new Date().toISOString();
      nextEx.seededFromEmisAt = nowIso;
      toSeed.push({ uNo, payload: nextEx });
    });

    let seededOk = 0, failed = 0;
    const BATCH = 8;
    for (let i = 0; i < toSeed.length; i += BATCH) {
      const slice = toSeed.slice(i, i + BATCH);
      setProg(
        `☁️ D1-இல் சேமிக்கப்படுகிறது (${Math.min(i + BATCH, toSeed.length)} / ${toSeed.length})...`,
        `பாதுகாக்கப்பட்ட பள்ளிகள்: ${skippedAlreadySaved} | புதிதாகச் சேமிக்கப்பட்டவை: ${seededOk}`,
        15 + ((i + slice.length) / Math.max(1, toSeed.length)) * 82
      );
      await Promise.all(slice.map(async item => {
        try {
          const resp = await fetch(buildFirebaseEndpoint(`ceosvg_live/school_extra/${encodeURIComponent(item.uNo)}`), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item.payload)
          });
          if (resp && resp.ok) {
            seededOk++;
            if (typeof schoolExtraDataStore === "object" && schoolExtraDataStore) {
              schoolExtraDataStore[item.uNo] = item.payload;
            }
          } else {
            failed++;
          }
        } catch (_err) {
          failed++;
        }
      }));
    }

    if (typeof safeSetStorage === "function" && typeof schoolExtraDataStore === "object") {
      safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
    }
    if (ov) ov.remove();
    if (typeof renderAdminStudentsMasterUI === "function") renderAdminStudentsMasterUI();
    showPortalAlertToastV1131(
      `✅ D1 ஒற்றைத் தரவு மாற்றம் நிறைவடைந்தது!\n\n` +
      `• ஏற்கனவே D1-இல் திருத்தம் உள்ள பள்ளிகள் (பாதுகாக்கப்பட்டவை): ${skippedAlreadySaved}\n` +
      `• புதிதாக D1-இல் சேமிக்கப்பட்ட பள்ளிகள்: ${seededOk}\n` +
      (failed > 0 ? `• பிழை ஏற்பட்டவை (மீண்டும் முயற்சிக்கவும்): ${failed}\n` : `• பிழைகள்: 0\n\n🗑️ இப்போது GitHub-இல் உள்ள data/emis-student-data.js (628 KB) கோப்பைப் பாதுகாப்பாக நீக்கிவிடலாம்!`)
    );
  } catch (err) {
    const ov = document.getElementById("ceosvgD1SeedProgressV1071"); if (ov) ov.remove();
    console.error("[v11.14 D1 Seed]", err);
    showPortalAlertToastV1131("❌ D1 மாற்றத்தில் பிழை: " + (err && err.message ? err.message : err));
  }
};
;

// --- [Extracted Script Block #70] ---
// === CEOSVG v11.14: Admin School Enrollment Abstract Report (.csv / .xlsx) -> Cloudflare D1 & School Home Dashboard Sync ===
(function() {
  if (window.__ceosvgEnrollmentCsvV1072Loaded) return;
  window.__ceosvgEnrollmentCsvV1072Loaded = true;

  function escC(s) {
    if (typeof escapeHtmlAttr === "function") return escapeHtmlAttr(s);
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function parseCsvRowsV1072(text) {
    const clean = String(text || "").replace(/^\uFEFF/, "");
    const lines = clean.split(/\r?\n/).filter(l => l.trim() !== "");
    return lines.map(line => {
      const out = []; let cur = "", inQ = false;
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        if (ch === '"') {
          if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
          else inQ = !inQ;
        } else if (ch === ',' && !inQ) {
          out.push(cur); cur = "";
        } else {
          cur += ch;
        }
      }
      out.push(cur);
      return out;
    });
  }

  function splitByExistingMediumRatioV1072(newB, newG, prevClsObj, defaultMed) {
    newB = Math.max(0, Number(newB || 0));
    newG = Math.max(0, Number(newG || 0));
    let prevTmB = 0, prevTmG = 0, prevEmB = 0, prevEmG = 0;
    if (prevClsObj && typeof prevClsObj === "object") {
      prevTmB = Math.max(0, Number(prevClsObj.tm_b || 0));
      prevTmG = Math.max(0, Number(prevClsObj.tm_g || 0));
      prevEmB = Math.max(0, Number(prevClsObj.em_b || 0));
      prevEmG = Math.max(0, Number(prevClsObj.em_g || 0));
      if (prevTmB + prevTmG + prevEmB + prevEmG === 0 && (Number(prevClsObj.tm || 0) + Number(prevClsObj.em || 0)) > 0) {
        const pTm = Number(prevClsObj.tm || 0), pEm = Number(prevClsObj.em || 0), pTot = pTm + pEm;
        const r = pTot > 0 ? (pTm / pTot) : 1;
        prevTmB = Math.round(Number(prevClsObj.boys || 0) * r);
        prevTmG = Math.round(Number(prevClsObj.girls || 0) * r);
        prevEmB = Math.max(0, Number(prevClsObj.boys || 0) - prevTmB);
        prevEmG = Math.max(0, Number(prevClsObj.girls || 0) - prevTmG);
      }
    }
    const prevTmTot = prevTmB + prevTmG;
    const prevEmTot = prevEmB + prevEmG;
    let tm_b = 0, tm_g = 0, em_b = 0, em_g = 0;
    if (prevTmTot + prevEmTot > 0) {
      const bRatio = (prevTmB + prevEmB) > 0 ? (prevTmB / (prevTmB + prevEmB)) : (prevTmTot / (prevTmTot + prevEmTot));
      const gRatio = (prevTmG + prevEmG) > 0 ? (prevTmG / (prevTmG + prevEmG)) : (prevTmTot / (prevTmTot + prevEmTot));
      tm_b = Math.round(newB * bRatio);
      em_b = Math.max(0, newB - tm_b);
      tm_g = Math.round(newG * gRatio);
      em_g = Math.max(0, newG - tm_g);
    } else if (String(defaultMed || "TM").toUpperCase() === "EM") {
      em_b = newB; em_g = newG;
    } else {
      tm_b = newB; tm_g = newG;
    }
    const tm = tm_b + tm_g;
    const em = em_b + em_g;
    return { tm_b, tm_g, em_b, em_g, tm, em, boys: newB, girls: newG, total: newB + newG };
  }

  window.triggerAdminEnrollmentCsvUploadV1072 = function() {
    const inp = document.getElementById("admEnrollmentCsvFileV1072");
    if (!inp) return;
    inp.value = "";
    inp.click();
  };

  window.handleAdminEnrollmentCsvUploadV1072 = async function(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const fname = String(file.name || "");
    const lower = fname.toLowerCase();

    try {
      let rows = [];
      if (lower.endsWith(".csv")) {
        const txt = await file.text();
        rows = parseCsvRowsV1072(txt);
      } else if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) {
        if (typeof XLSX === "undefined") { showPortalAlertToastV1131("XLSX நூலகம் கிடைக்கவில்லை."); return; }
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array" });
        rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "" });
      } else {
        showPortalAlertToastV1131("⚠️ தயவுசெய்து .csv அல்லது .xlsx கோப்பைத் தேர்ந்தெடுக்கவும்.");
        return;
      }

      if (!rows || rows.length < 2) {
        showPortalAlertToastV1131("⚠️ கோப்பில் தரவுகள் எதுவும் இல்லை.");
        return;
      }

      // Locate header row & column indices (supports BOTH Medium-wise CSV & Enrollment Abstract CSV!)
      let hdrRowIdx = 0;
      for (let r = 0; r < Math.min(10, rows.length); r++) {
        if ((rows[r] || []).some(c => {
          const cu = String(c || "").trim().toUpperCase();
          return cu === "UDISE" || cu === "UDISE_CODE" || cu === "UDISECODE";
        })) { hdrRowIdx = r; break; }
      }
      const hdr = rows[hdrRowIdx].map(c => String(c || "").trim());
      const colMap = {};
      hdr.forEach((h, i) => { colMap[h.toLowerCase()] = i; });

      const udiseIdx = (typeof colMap["udise"] === "number") ? colMap["udise"]
        : ((typeof colMap["udise_code"] === "number") ? colMap["udise_code"] : colMap["udisecode"]);
      if (typeof udiseIdx !== "number") {
        showPortalAlertToastV1131("⚠️ கோப்பில் 'UDISE' அல்லது 'UDISE_Code' நெடுவரிசை கண்டறியப்படவில்லை.");
        return;
      }

      const isMediumWiseCsv = (typeof colMap["class"] === "number" && typeof colMap["medium"] === "number" && typeof colMap["boys"] === "number" && typeof colMap["girls"] === "number");

      const schByUdise = new Map();
      (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) ? masterSchools : []).forEach(s => {
        const ud = String((s && s.udiseNo) || "").replace(/\D/g, "").trim();
        if (ud) schByUdise.set(ud, s);
      });

      const classKeys = ["PREKG", "LKG", "UKG", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"];
      const normRomanCls = (raw) => {
        const s = String(raw || "").trim().toUpperCase().replace(/[\s._-]+/g, "");
        const map = {
          "PREKG": "PREKG", "LKG": "LKG", "UKG": "UKG",
          "I": "1", "II": "2", "III": "3", "IV": "4", "V": "5", "VI": "6",
          "VII": "7", "VIII": "8", "IX": "9", "X": "10", "XI": "11", "XII": "12",
          "1": "1", "2": "2", "3": "3", "4": "4", "5": "5", "6": "6",
          "7": "7", "8": "8", "9": "9", "10": "10", "11": "11", "12": "12"
        };
        return map[s] || "";
      };

      const matchedUpdates = [];
      let unmatchedRows = 0;
      let sumBoys = 0, sumGirls = 0, sumTotal = 0, sumTm = 0, sumEm = 0;

      if (isMediumWiseCsv) {
        const clsIdx = colMap["class"];
        const medIdx = colMap["medium"];
        const bIdx = colMap["boys"];
        const gIdx = colMap["girls"];
        const tIdx = colMap["transgender"];
        const byUNoMap = new Map();
        const unmatchedSet = new Set();

        for (let r = hdrRowIdx + 1; r < rows.length; r++) {
          const row = rows[r];
          if (!row || row.length === 0) continue;
          const ud = String(row[udiseIdx] || "").replace(/\D/g, "").trim();
          if (!ud) continue;
          const sch = schByUdise.get(ud);
          if (!sch) { unmatchedSet.add(ud); continue; }
          const cls = normRomanCls(row[clsIdx]);
          if (!cls) continue;
          const med = String(row[medIdx] || "").trim().toLowerCase();
          const b = Math.max(0, Math.round(Number(row[bIdx] || 0) || 0));
          const g = Math.max(0, Math.round(Number(row[gIdx] || 0) || 0)) + (typeof tIdx === "number" ? Math.max(0, Math.round(Number(row[tIdx] || 0) || 0)) : 0);

          const uNo = String(sch.uNo);
          if (!byUNoMap.has(uNo)) {
            byUNoMap.set(uNo, { uNo, udise: ud, name: sch.nameEn || sch.nameTa || ("School " + uNo), clsData: {}, isExactMedium: true });
          }
          const ent = byUNoMap.get(uNo);
          if (!ent.clsData[cls]) ent.clsData[cls] = { tm_b: 0, tm_g: 0, em_b: 0, em_g: 0, tm: 0, em: 0, boys: 0, girls: 0, total: 0 };
          const cObj = ent.clsData[cls];
          if (med.startsWith("eng") || med === "em") {
            cObj.em_b += b; cObj.em_g += g;
          } else {
            cObj.tm_b += b; cObj.tm_g += g;
          }
          cObj.tm = cObj.tm_b + cObj.tm_g;
          cObj.em = cObj.em_b + cObj.em_g;
          cObj.boys = cObj.tm_b + cObj.em_b;
          cObj.girls = cObj.tm_g + cObj.em_g;
          cObj.total = cObj.boys + cObj.girls;
        }

        unmatchedRows = unmatchedSet.size;
        byUNoMap.forEach(ent => {
          let totB = 0, totG = 0, sTm = 0, sEm = 0;
          Object.values(ent.clsData).forEach(c => {
            totB += c.boys; totG += c.girls; sTm += c.tm; sEm += c.em;
          });
          const totS = totB + totG;
          const prevEx = (typeof schoolExtraDataStore === "object" && schoolExtraDataStore[ent.uNo]) || {};
          let oldTot = 0;
          if (prevEx && prevEx.students) {
            Object.values(prevEx.students).forEach(c => { if (c) oldTot += Number(c.boys || 0) + Number(c.girls || 0); });
          }
          sumBoys += totB; sumGirls += totG; sumTotal += totS; sumTm += sTm; sumEm += sEm;
          matchedUpdates.push({ uNo: ent.uNo, udise: ent.udise, name: ent.name, clsData: ent.clsData, isExactMedium: true, totB, totG, totS, oldTot, totTm: sTm, totEm: sEm });
        });
      } else {
        for (let r = hdrRowIdx + 1; r < rows.length; r++) {
          const row = rows[r];
          if (!row || row.length === 0) continue;
          const ud = String(row[udiseIdx] || "").replace(/\D/g, "").trim();
          if (!ud) continue;
          const sch = schByUdise.get(ud);
          if (!sch) { unmatchedRows++; continue; }

          const clsData = {};
          classKeys.forEach(cls => {
            const colPfx = (cls === "PREKG" || cls === "LKG" || cls === "UKG") ? cls.toLowerCase() : `class${cls}`;
            const bIdx = colMap[`${colPfx}_boys`];
            const gIdx = colMap[`${colPfx}_girls`];
            const tIdx = colMap[`${colPfx}_transgen`];
            const b = (typeof bIdx === "number") ? Math.max(0, Number(row[bIdx] || 0) || 0) : 0;
            const g = (typeof gIdx === "number") ? Math.max(0, Number(row[gIdx] || 0) || 0) : 0;
            const tg = (typeof tIdx === "number") ? Math.max(0, Number(row[tIdx] || 0) || 0) : 0;
            clsData[cls] = { boys: b, girls: g + tg };
          });

          const totB = (typeof colMap["total_boys"] === "number") ? (Number(row[colMap["total_boys"]] || 0) || 0) : classKeys.reduce((a, c) => a + clsData[c].boys, 0);
          const totG = (typeof colMap["total_girls"] === "number") ? (Number(row[colMap["total_girls"]] || 0) || 0) : classKeys.reduce((a, c) => a + clsData[c].girls, 0);
          const totS = (typeof colMap["total_student"] === "number") ? (Number(row[colMap["total_student"]] || 0) || 0) : (totB + totG);

          const prevEx = (typeof schoolExtraDataStore === "object" && schoolExtraDataStore[String(sch.uNo)]) || {};
          let oldTot = 0;
          if (prevEx && prevEx.students) {
            Object.values(prevEx.students).forEach(c => { if (c) oldTot += Number(c.boys || 0) + Number(c.girls || 0); });
          }
          sumBoys += totB; sumGirls += totG; sumTotal += totS;
          matchedUpdates.push({
            uNo: String(sch.uNo),
            udise: ud,
            name: sch.nameEn || sch.nameTa || ("School " + sch.uNo),
            clsData,
            isExactMedium: false,
            totB, totG, totS, oldTot
          });
        }
      }

      // Open Preview & Confirm Modal
      const todayLabel = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });
      let ov = document.getElementById("ceosvgEnrollmentCsvPreviewV1072");
      if (ov) ov.remove();
      ov = document.createElement("div");
      ov.id = "ceosvgEnrollmentCsvPreviewV1072";
      ov.style.cssText = "position:fixed;inset:0;z-index:100065;background:rgba(15,23,42,0.64);display:flex;align-items:center;justify-content:center;padding:16px;";

      const previewRows = matchedUpdates.slice(0, 60).map((m, i) => {
        const c10 = (m.clsData["10"] ? m.clsData["10"].boys + m.clsData["10"].girls : 0);
        const c12 = (m.clsData["12"] ? m.clsData["12"].boys + m.clsData["12"].girls : 0);
        const diff = m.totS - m.oldTot;
        const diffTxt = diff === 0 ? "மாற்றமில்லை" : (diff > 0 ? `+${diff}` : `${diff}`);
        const diffCol = diff === 0 ? "#64748b" : (diff > 0 ? "#15803d" : "#b45309");
        return `
          <tr>
            <td style="text-align:center;font-weight:700;padding:5px;border-bottom:1px solid #e2e8f0;">${i + 1}</td>
            <td style="text-align:center;font-weight:800;padding:5px;border-bottom:1px solid #e2e8f0;">${escC(m.uNo)}</td>
            <td style="font-weight:700;padding:5px;border-bottom:1px solid #e2e8f0;color:#0f294a;">${escC(m.name)}</td>
            <td style="text-align:center;font-weight:800;padding:5px;border-bottom:1px solid #e2e8f0;">${c10}</td>
            <td style="text-align:center;font-weight:800;padding:5px;border-bottom:1px solid #e2e8f0;">${c12}</td>
            <td style="text-align:center;font-weight:800;padding:5px;border-bottom:1px solid #e2e8f0;color:#475569;">${m.oldTot}</td>
            <td style="text-align:center;font-weight:900;padding:5px;border-bottom:1px solid #e2e8f0;color:#1d4ed8;">${m.totS}</td>
            <td style="text-align:center;font-weight:800;padding:5px;border-bottom:1px solid #e2e8f0;color:${diffCol};">${diffTxt}</td>
          </tr>`;
      }).join("");

      ov.innerHTML = `
        <div style="background:#fff;border-radius:12px;max-width:860px;width:100%;max-height:90vh;display:flex;flex-direction:column;padding:18px 22px;box-shadow:0 24px 55px rgba(0,0,0,0.34);border-top:5px solid #1d4ed8;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div style="font-size:1.05rem;font-weight:900;color:#0f294a;">📤 இன்றைய மாணவர் எண்ணிக்கை CSV பதிவேற்றச் சரிபார்ப்பு (${escC(todayLabel)})</div>
            <button type="button" id="v1072CsvCloseX" style="background:none;border:none;font-size:1.2rem;cursor:pointer;color:#64748b;font-weight:900;">✕</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;font-size:0.80rem;font-weight:900;">
            <span style="background:#eff6ff;color:#1d4ed8;padding:4px 10px;border-radius:999px;">🏫 பொருந்திய பள்ளிகள்: ${matchedUpdates.length}</span>
            <span style="background:#dcfce7;color:#15803d;padding:4px 10px;border-radius:999px;">👨‍🎓 மொத்த மாணவர்கள்: ${sumTotal.toLocaleString("en-IN")} (ஆண்: ${sumBoys.toLocaleString("en-IN")}, பெண்: ${sumGirls.toLocaleString("en-IN")})</span>
            ${isMediumWiseCsv ? `<span style="background:#fef3c7;color:#92400e;padding:4px 10px;border-radius:999px;">🌐 தமிழ் வழி (TM): ${sumTm.toLocaleString("en-IN")} | ஆங்கில வழி (EM): ${sumEm.toLocaleString("en-IN")}</span>` : ""}
            <span style="background:#f1f5f9;color:#475569;padding:4px 10px;border-radius:999px;">தொடக்க/நடுநிலைப் பள்ளிகள் (தவிர்க்கப்பட்டவை): ${unmatchedRows}</span>
          </div>
          <div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;padding:8px 12px;margin-bottom:10px;font-size:0.78rem;color:#0f766e;font-weight:700;">
            ✅ பள்ளிகள் ஏற்கனவே உள்ளிட்டுள்ள தமிழ்/ஆங்கில வழி (TM/EM) விகிதத்தைப் பாதுகாத்து, இன்றைய தேதியின் புதிய மாணவர் எண்ணிக்கை Cloudflare D1 (<code>school_extra</code>) மற்றும் பள்ளிகளின் முகப்பில் புதுப்பிக்கப்படும்.
          </div>
          <div style="overflow:auto;flex:1;border:1px solid #cbd5e1;border-radius:8px;">
            <table class="data-table" style="margin:0;width:100%;font-size:0.80rem;">
              <thead>
                <tr style="background:#1e3a8a;color:#fff;position:sticky;top:0;">
                  <th style="text-align:center;width:42px;">வ.எண்</th>
                  <th style="text-align:center;width:58px;">U.No</th>
                  <th style="text-align:left;">பள்ளிப் பெயர்</th>
                  <th style="text-align:center;width:58px;">10th</th>
                  <th style="text-align:center;width:58px;">12th</th>
                  <th style="text-align:center;width:72px;">பழைய மொத்தம்</th>
                  <th style="text-align:center;width:72px;">புதிய மொத்தம்</th>
                  <th style="text-align:center;width:80px;">மாற்றம்</th>
                </tr>
              </thead>
              <tbody>${previewRows || '<tr><td colspan="8" style="text-align:center;padding:22px;">பொருந்தும் பள்ளிகள் இல்லை.</td></tr>'}</tbody>
            </table>
          </div>
          ${matchedUpdates.length > 60 ? `<div style="font-size:0.74rem;color:#64748b;margin-top:6px;">* முதல் 60 பள்ளிகள் மட்டும் மேலே காட்டப்பட்டுள்ளன (மொத்தம் ${matchedUpdates.length} பள்ளிகள் சேமிக்கப்படும்).</div>` : ""}
          <div id="v1072CsvProgressWrap" style="display:none;margin-top:10px;">
            <div id="v1072CsvProgTxt" style="font-size:0.80rem;font-weight:800;color:#1d4ed8;margin-bottom:4px;">Cloudflare D1-இல் சேமிக்கப்படுகிறது...</div>
            <div style="width:100%;height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
              <div id="v1072CsvProgBar" style="height:100%;width:0%;background:linear-gradient(90deg,#1d4ed8,#0f766e);transition:width 0.2s;"></div>
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;">
            <button type="button" id="v1072CsvCancelBtn" class="btn btn-outline btn-sm" style="font-weight:800;">Cancel</button>
            <button type="button" id="v1072CsvSaveBtn" class="btn btn-primary btn-sm" ${matchedUpdates.length === 0 ? "disabled" : ""} style="background:#1d4ed8;border-color:#1e40af;font-weight:900;">☁️ ${matchedUpdates.length} பள்ளிகளையும் D1-இல் சேமி</button>
          </div>
        </div>`;
      document.body.appendChild(ov);

      const closeM = () => { if (ov) ov.remove(); };
      document.getElementById("v1072CsvCloseX").onclick = closeM;
      document.getElementById("v1072CsvCancelBtn").onclick = closeM;

      document.getElementById("v1072CsvSaveBtn").onclick = async function() {
        const saveBtn = this;
        saveBtn.disabled = true;
        const pWrap = document.getElementById("v1072CsvProgressWrap");
        const pTxt = document.getElementById("v1072CsvProgTxt");
        const pBar = document.getElementById("v1072CsvProgBar");
        if (pWrap) pWrap.style.display = "block";

        // Fetch live D1 school_extra so we never clobber needs/ebs2026/hssGroups
        let liveExtraAll = {};
        try {
          const r = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra"));
          if (r && r.ok) {
            const j = await r.json().catch(() => null);
            if (j && typeof j === "object") liveExtraAll = j;
          }
        } catch (_e) {}

        const nowIso = new Date().toISOString();
        let savedOk = 0, failed = 0;
        const BATCH = 8;

        for (let i = 0; i < matchedUpdates.length; i += BATCH) {
          const slice = matchedUpdates.slice(i, i + BATCH);
          if (pTxt) pTxt.textContent = `☁️ Cloudflare D1-இல் சேமிக்கப்படுகிறது (${Math.min(i + BATCH, matchedUpdates.length)} / ${matchedUpdates.length})...`;
          if (pBar) pBar.style.width = Math.round(((i + slice.length) / matchedUpdates.length) * 100) + "%";

          await Promise.all(slice.map(async m => {
            try {
              const liveEx = liveExtraAll[m.uNo] || (typeof schoolExtraDataStore === "object" && schoolExtraDataStore[m.uNo]) || {};
              const nextEx = Object.assign({}, liveEx);
              const oldStudents = (liveEx && liveEx.students && typeof liveEx.students === "object") ? liveEx.students : {};
              const newStudents = Object.assign({}, oldStudents);

              // Determine school default medium (TM vs EM)
              let totOldTm = 0, totOldEm = 0;
              Object.values(oldStudents).forEach(c => { if (c) { totOldTm += Number(c.tm || 0); totOldEm += Number(c.em || 0); } });
              const defMed = totOldEm > totOldTm ? "EM" : "TM";

              if (m.isExactMedium) {
                // Exact Medium-wise CSV: replace class-wise TM/EM directly with exact values from EMIS report
                const freshStudents = {};
                Object.keys(m.clsData).forEach(cls => {
                  const cObj = m.clsData[cls];
                  if (cObj && (cObj.boys + cObj.girls) > 0) freshStudents[cls] = Object.assign({}, cObj);
                });
                Object.keys(newStudents).forEach(k => delete newStudents[k]);
                Object.assign(newStudents, freshStudents);
              } else {
                Object.keys(m.clsData).forEach(cls => {
                  const pair = m.clsData[cls];
                  if (pair.boys + pair.girls > 0 || oldStudents[cls]) {
                    newStudents[cls] = splitByExistingMediumRatioV1072(pair.boys, pair.girls, oldStudents[cls], defMed);
                  }
                });
              }

              // Keep extra.hssGroups 11 & 12 totals synchronized proportionally if hssGroups exist so School Dashboard shows exact new CSV total!
              if (nextEx.hssGroups && typeof nextEx.hssGroups === "object") {
                ["11", "12"].forEach(stdK => {
                  const arr = nextEx.hssGroups[stdK];
                  const targetB = m.clsData[stdK] ? m.clsData[stdK].boys : 0;
                  const targetG = m.clsData[stdK] ? m.clsData[stdK].girls : 0;
                  if (Array.isArray(arr) && arr.length > 0 && (targetB + targetG) > 0) {
                    const oldB = arr.reduce((a, g) => a + Number(g.tm_b || 0) + Number(g.em_b || 0), 0);
                    const oldG = arr.reduce((a, g) => a + Number(g.tm_g || 0) + Number(g.em_g || 0), 0);
                    if (oldB !== targetB || oldG !== targetG) {
                      if (oldB + oldG > 0) {
                        // Scale proportionally & fix rounding diff on largest group
                        let accB = 0, accG = 0, maxIdx = 0, maxSum = -1;
                        arr.forEach((g, gi) => {
                          const gs = Number(g.tm_b || 0) + Number(g.em_b || 0) + Number(g.tm_g || 0) + Number(g.em_g || 0);
                          if (gs > maxSum) { maxSum = gs; maxIdx = gi; }
                          g.tm_b = oldB > 0 ? Math.round((Number(g.tm_b || 0) / oldB) * targetB) : 0;
                          g.em_b = oldB > 0 ? Math.round((Number(g.em_b || 0) / oldB) * targetB) : 0;
                          g.tm_g = oldG > 0 ? Math.round((Number(g.tm_g || 0) / oldG) * targetG) : 0;
                          g.em_g = oldG > 0 ? Math.round((Number(g.em_g || 0) / oldG) * targetG) : 0;
                          accB += g.tm_b + g.em_b;
                          accG += g.tm_g + g.em_g;
                        });
                        const dB = targetB - accB;
                        const dG = targetG - accG;
                        if (dB !== 0) {
                          if ((arr[maxIdx].em_b || 0) >= (arr[maxIdx].tm_b || 0)) arr[maxIdx].em_b = Math.max(0, (arr[maxIdx].em_b || 0) + dB);
                          else arr[maxIdx].tm_b = Math.max(0, (arr[maxIdx].tm_b || 0) + dB);
                        }
                        if (dG !== 0) {
                          if ((arr[maxIdx].em_g || 0) >= (arr[maxIdx].tm_g || 0)) arr[maxIdx].em_g = Math.max(0, (arr[maxIdx].em_g || 0) + dG);
                          else arr[maxIdx].tm_g = Math.max(0, (arr[maxIdx].tm_g || 0) + dG);
                        }
                      } else {
                        arr[0].tm_b = newStudents[stdK].tm_b;
                        arr[0].em_b = newStudents[stdK].em_b;
                        arr[0].tm_g = newStudents[stdK].tm_g;
                        arr[0].em_g = newStudents[stdK].em_g;
                      }
                    }
                  }
                });
              }

              nextEx.students = newStudents;
              nextEx.studentsSavedToD1 = true;
      nextEx.emisStudentLastUpdated = new Date().toISOString();
              nextEx.userEditedStudentsV40 = true;
              nextEx.studentsCsvSyncedAt = nowIso;
              nextEx.studentsCsvAsOnDate = todayLabel;

              const resp = await fetch(buildFirebaseEndpoint(`ceosvg_live/school_extra/${encodeURIComponent(m.uNo)}`), {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(nextEx)
              });
              if (resp && resp.ok) {
                savedOk++;
                if (typeof schoolExtraDataStore === "object" && schoolExtraDataStore) schoolExtraDataStore[m.uNo] = nextEx;
              } else {
                failed++;
              }
            } catch (_err) {
              failed++;
            }
          }));
        }

        if (typeof safeSetStorage === "function" && typeof schoolExtraDataStore === "object") {
          safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
        }
        closeM();
        if (typeof renderAdminStudentsMasterUI === "function") renderAdminStudentsMasterUI();
        if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && typeof renderSchoolStudentDashboardTables === "function") {
          renderSchoolStudentDashboardTables(activeSchoolSession);
        }
        showPortalAlertToastV1131(
          `✅ இன்றைய மாணவர் எண்ணிக்கை (${todayLabel}) D1-இல் சேமிக்கப்பட்டது!\n\n` +
          `• வெற்றிகரமாகப் புதுப்பிக்கப்பட்ட பள்ளிகள்: ${savedOk}\n` +
          `• பிழைகள்: ${failed}\n\n` +
          `இப்போது அனைத்துப் பள்ளிகளின் முகப்பிலும் (Home Dashboard) & Admin Students Master பகுதியிலும் இந்தப் புதிய எண்ணிக்கை உடனடியாகப் பிரதிபலிக்கும்.`
        );
      };
    } catch (err) {
      console.error("[v11.14 Enrollment CSV Upload]", err);
      showPortalAlertToastV1131("❌ CSV கோப்பைப் படிப்பதில் பிழை: " + (err && err.message ? err.message : err));
    } finally {
      if (inputEl) inputEl.value = "";
    }
  };
})();
;

// --- [Extracted Script Block #71] ---
// === CEOSVG v11.14: Admin Group-wise Medium-wise Excel/CSV Importer -> Cloudflare D1 & School Home Dashboard ===
(function() {
  if (window.__ceosvgGroupwiseExcelV1073Loaded) return;
  window.__ceosvgGroupwiseExcelV1073Loaded = true;

  function escG(s) {
    if (typeof escapeHtmlAttr === "function") return escapeHtmlAttr(s);
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function safeIntG(v) {
    const s = String(v == null ? "" : v).trim().toUpperCase();
    if (!s || s === "NULL" || s === "NA" || s === "-") return 0;
    const n = Number(s);
    return isNaN(n) ? 0 : Math.max(0, Math.round(n));
  }

  window.triggerAdminGroupwiseExcelUploadV1073 = function() {
    const inp = document.getElementById("admGroupwiseExcelFileV1073");
    if (!inp) return;
    inp.value = "";
    inp.click();
  };

  window.handleAdminGroupwiseExcelUploadV1073 = async function(inputEl) {
    const file = inputEl && inputEl.files && inputEl.files[0];
    if (!file) return;
    const fname = String(file.name || "");
    const lower = fname.toLowerCase();

    try {
      let rows = [];
      if (lower.endsWith(".xlsx") || lower.endsWith(".xls") || lower.endsWith(".csv")) {
        if (typeof XLSX === "undefined") { showPortalAlertToastV1131("XLSX நூலகம் கிடைக்கவில்லை."); return; }
        const buf = await file.arrayBuffer();
        const wb = XLSX.read(buf, { type: "array" });
        rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: "" });
      } else {
        showPortalAlertToastV1131("⚠️ தயவுசெய்து .xlsx அல்லது .csv கோப்பைத் தேர்ந்தெடுக்கவும்.");
        return;
      }

      if (!rows || rows.length < 2) { showPortalAlertToastV1131("⚠️ கோப்பில் தரவுகள் எதுவும் இல்லை."); return; }

      let hdrRowIdx = 0;
      for (let r = 0; r < Math.min(10, rows.length); r++) {
        if ((rows[r] || []).some(c => String(c || "").trim().toUpperCase() === "UDISE")) { hdrRowIdx = r; break; }
      }
      const hdr = rows[hdrRowIdx].map(c => String(c || "").trim().toLowerCase());
      const colIdx = (names) => {
        for (const n of names) { const i = hdr.indexOf(n); if (i >= 0) return i; }
        return -1;
      };
      const uIdx = colIdx(["udise", "udisecode", "udise_code"]);
      const cIdx = colIdx(["class", "std"]);
      const gcIdx = colIdx(["groupcode", "group_code", "code"]);
      const gnIdx = colIdx(["groupname", "group_name", "name"]);
      const mIdx = colIdx(["medium", "med"]);
      const bIdx = colIdx(["boys", "male"]);
      const gIdx = colIdx(["girls", "female"]);
      if (uIdx < 0 || cIdx < 0 || gcIdx < 0 || mIdx < 0 || bIdx < 0 || gIdx < 0) {
        showPortalAlertToastV1131("⚠️ கோப்பில் UDISE, Class, GroupCode, Medium, Boys, Girls நெடுவரிசைகள் கண்டறியப்படவில்லை.");
        return;
      }

      const schByUdise = new Map();
      (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) ? masterSchools : []).forEach(s => {
        const ud = String((s && s.udiseNo) || "").replace(/\D/g, "").trim();
        if (ud) schByUdise.set(ud, s);
      });

      const byUNo = new Map();
      let unmatchedUdises = new Set();
      let nullSkipped = 0;
      let totalB = 0, totalG = 0;

      for (let r = hdrRowIdx + 1; r < rows.length; r++) {
        const row = rows[r];
        if (!row || row.length === 0) continue;
        const ud = String(row[uIdx] || "").replace(/\D/g, "").trim();
        const rawCls = String(row[cIdx] || "").replace(/\D/g, "").trim();
        const gc = String(row[gcIdx] || "").trim();
        const gnRaw = gnIdx >= 0 ? String(row[gnIdx] || "").trim() : "";
        const med = String(row[mIdx] || "").trim().toLowerCase();
        const rawB = String(row[bIdx] == null ? "" : row[bIdx]).trim().toUpperCase();
        const rawG = String(row[gIdx] == null ? "" : row[gIdx]).trim().toUpperCase();

        if (!ud || (rawCls !== "11" && rawCls !== "12")) continue;
        if (!gc || gc.toUpperCase() === "NULL" || rawB === "NULL" || rawG === "NULL") { nullSkipped++; continue; }

        const sch = schByUdise.get(ud);
        if (!sch) { unmatchedUdises.add(ud); continue; }
        const uNo = String(sch.uNo);
        if (!byUNo.has(uNo)) {
          byUNo.set(uNo, { uNo, udise: ud, name: sch.nameEn || sch.nameTa || ("School " + uNo), g11: new Map(), g12: new Map(), b11: 0, g11_cnt: 0, b12: 0, g12_cnt: 0 });
        }
        const entry = byUNo.get(uNo);
        const gMap = (rawCls === "11") ? entry.g11 : entry.g12;
        if (!gMap.has(gc)) {
          const meta = (typeof getHssGroupMetaByCode === "function") ? getHssGroupMetaByCode(gc) : { category: "General", groupName: gnRaw || gc };
          gMap.set(gc, { code: gc, category: meta.category || "General", name: meta.groupName || gnRaw || gc, tm_b: 0, tm_g: 0, em_b: 0, em_g: 0 });
        }
        const gObj = gMap.get(gc);
        const b = safeIntG(rawB);
        const g = safeIntG(rawG);
        if (med.startsWith("eng") || med === "em") {
          gObj.em_b += b; gObj.em_g += g;
        } else {
          gObj.tm_b += b; gObj.tm_g += g;
        }
        if (rawCls === "11") { entry.b11 += b; entry.g11_cnt += g; }
        else { entry.b12 += b; entry.g12_cnt += g; }
        totalB += b; totalG += g;
      }

      const matchedList = Array.from(byUNo.values());
      const todayLabel = new Date().toLocaleDateString("en-IN", { day: "2-digit", month: "2-digit", year: "numeric" });

      let ov = document.getElementById("ceosvgGroupwisePreviewV1073");
      if (ov) ov.remove();
      ov = document.createElement("div");
      ov.id = "ceosvgGroupwisePreviewV1073";
      ov.style.cssText = "position:fixed;inset:0;z-index:100068;background:rgba(15,23,42,0.64);display:flex;align-items:center;justify-content:center;padding:16px;";

      const previewRows = matchedList.slice(0, 60).map((m, i) => `
        <tr>
          <td style="text-align:center;font-weight:700;padding:5px;border-bottom:1px solid #e2e8f0;">${i + 1}</td>
          <td style="text-align:center;font-weight:800;padding:5px;border-bottom:1px solid #e2e8f0;">${escG(m.uNo)}</td>
          <td style="font-weight:700;padding:5px;border-bottom:1px solid #e2e8f0;color:#0f294a;">${escG(m.name)}</td>
          <td style="text-align:center;font-weight:800;padding:5px;border-bottom:1px solid #e2e8f0;">${m.g11.size} Grp (${m.b11 + m.g11_cnt})</td>
          <td style="text-align:center;font-weight:800;padding:5px;border-bottom:1px solid #e2e8f0;">${m.g12.size} Grp (${m.b12 + m.g12_cnt})</td>
          <td style="text-align:center;font-weight:900;padding:5px;border-bottom:1px solid #e2e8f0;color:#6d28d9;">${m.b11 + m.g11_cnt + m.b12 + m.g12_cnt}</td>
        </tr>`).join("");

      ov.innerHTML = `
        <div style="background:#fff;border-radius:12px;max-width:840px;width:100%;max-height:90vh;display:flex;flex-direction:column;padding:18px 22px;box-shadow:0 24px 55px rgba(0,0,0,0.34);border-top:5px solid #7c3aed;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
            <div style="font-size:1.04rem;font-weight:900;color:#0f294a;">📚 +1 &amp; +2 Group-wise மாணவர் எண்ணிக்கை சரிபார்ப்பு (${escG(todayLabel)})</div>
            <button type="button" id="v1073GrpCloseX" style="background:none;border:none;font-size:1.2rem;cursor:pointer;color:#64748b;font-weight:900;">✕</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;font-size:0.80rem;font-weight:900;">
            <span style="background:#f3e8ff;color:#6d28d9;padding:4px 10px;border-radius:999px;">🏫 மேல்நிலைப் பள்ளிகள்: ${matchedList.length}</span>
            <span style="background:#dcfce7;color:#15803d;padding:4px 10px;border-radius:999px;">👨‍🎓 +1 &amp; +2 மொத்தம்: ${(totalB + totalG).toLocaleString("en-IN")} (ஆண்: ${totalB.toLocaleString("en-IN")}, பெண்: ${totalG.toLocaleString("en-IN")})</span>
            ${unmatchedUdises.size > 0 ? `<span style="background:#fef2f2;color:#b91c1c;padding:4px 10px;border-radius:999px;">பொருந்தாத UDISE: ${unmatchedUdises.size}</span>` : ""}
          </div>
          <div style="overflow:auto;flex:1;border:1px solid #cbd5e1;border-radius:8px;">
            <table class="data-table" style="margin:0;width:100%;font-size:0.80rem;">
              <thead>
                <tr style="background:#5b21b6;color:#fff;position:sticky;top:0;">
                  <th style="text-align:center;width:42px;">வ.எண்</th>
                  <th style="text-align:center;width:58px;">U.No</th>
                  <th style="text-align:left;">பள்ளிப் பெயர்</th>
                  <th style="text-align:center;width:120px;">11-ஆம் வகுப்பு</th>
                  <th style="text-align:center;width:120px;">12-ஆம் வகுப்பு</th>
                  <th style="text-align:center;width:85px;">மொத்தம்</th>
                </tr>
              </thead>
              <tbody>${previewRows || '<tr><td colspan="6" style="text-align:center;padding:22px;">பொருந்தும் மேல்நிலைப் பள்ளிகள் இல்லை.</td></tr>'}</tbody>
            </table>
          </div>
          <div id="v1073GrpProgWrap" style="display:none;margin-top:10px;">
            <div id="v1073GrpProgTxt" style="font-size:0.80rem;font-weight:800;color:#6d28d9;margin-bottom:4px;">Cloudflare D1-இல் சேமிக்கப்படுகிறது...</div>
            <div style="width:100%;height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
              <div id="v1073GrpProgBar" style="height:100%;width:0%;background:linear-gradient(90deg,#7c3aed,#0f766e);transition:width 0.2s;"></div>
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:12px;">
            <button type="button" id="v1073GrpCancelBtn" class="btn btn-outline btn-sm" style="font-weight:800;">Cancel</button>
            <button type="button" id="v1073GrpSaveBtn" class="btn btn-primary btn-sm" ${matchedList.length === 0 ? "disabled" : ""} style="background:#7c3aed;border-color:#6d28d9;font-weight:900;">☁️ ${matchedList.length} பள்ளிகளின் Group-wise தரவை D1-இல் சேமி</button>
          </div>
        </div>`;
      document.body.appendChild(ov);

      const closeM = () => { if (ov) ov.remove(); };
      document.getElementById("v1073GrpCloseX").onclick = closeM;
      document.getElementById("v1073GrpCancelBtn").onclick = closeM;

      document.getElementById("v1073GrpSaveBtn").onclick = async function() {
        this.disabled = true;
        const pWrap = document.getElementById("v1073GrpProgWrap");
        const pTxt = document.getElementById("v1073GrpProgTxt");
        const pBar = document.getElementById("v1073GrpProgBar");
        if (pWrap) pWrap.style.display = "block";

        let liveExtraAll = {};
        try {
          const r = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra"));
          if (r && r.ok) {
            const j = await r.json().catch(() => null);
            if (j && typeof j === "object") liveExtraAll = j;
          }
        } catch (_e) {}

        const nowIso = new Date().toISOString();
        let savedOk = 0, failed = 0;
        const BATCH = 8;

        for (let i = 0; i < matchedList.length; i += BATCH) {
          const slice = matchedList.slice(i, i + BATCH);
          if (pTxt) pTxt.textContent = `☁️ Cloudflare D1-இல் சேமிக்கப்படுகிறது (${Math.min(i + BATCH, matchedList.length)} / ${matchedList.length})...`;
          if (pBar) pBar.style.width = Math.round(((i + slice.length) / matchedList.length) * 100) + "%";

          await Promise.all(slice.map(async m => {
            try {
              const liveEx = liveExtraAll[m.uNo] || (typeof schoolExtraDataStore === "object" && schoolExtraDataStore[m.uNo]) || {};
              const nextEx = Object.assign({}, liveEx);
              const g11Arr = Array.from(m.g11.values()).filter(g => g.tm_b + g.tm_g + g.em_b + g.em_g > 0);
              const g12Arr = Array.from(m.g12.values()).filter(g => g.tm_b + g.tm_g + g.em_b + g.em_g > 0);

              nextEx.hssGroups = { "11": g11Arr, "12": g12Arr };
              nextEx.hssGroupsV34 = true;
              nextEx.hssGroupsV38 = true;
              nextEx.userEditedHssGroupsV39 = true;
              nextEx.hssGroupsCsvSyncedAt = nowIso;

              if (!nextEx.students || typeof nextEx.students !== "object") nextEx.students = {};
              const sumGrp = (arr) => {
                let tm_b = 0, tm_g = 0, em_b = 0, em_g = 0;
                arr.forEach(g => { tm_b += g.tm_b; tm_g += g.tm_g; em_b += g.em_b; em_g += g.em_g; });
                const tm = tm_b + tm_g, em = em_b + em_g, boys = tm_b + em_b, girls = tm_g + em_g;
                return { tm_b, tm_g, em_b, em_g, tm, em, boys, girls, total: boys + girls };
              };
              nextEx.students["11"] = sumGrp(g11Arr);
              nextEx.students["12"] = sumGrp(g12Arr);
              nextEx.studentsSavedToD1 = true;
      nextEx.emisStudentLastUpdated = new Date().toISOString();
              nextEx.userEditedStudentsV40 = true;

              const resp = await fetch(buildFirebaseEndpoint(`ceosvg_live/school_extra/${encodeURIComponent(m.uNo)}`), {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(nextEx)
              });
              if (resp && resp.ok) {
                savedOk++;
                if (typeof schoolExtraDataStore === "object" && schoolExtraDataStore) schoolExtraDataStore[m.uNo] = nextEx;
              } else {
                failed++;
              }
            } catch (_err) {
              failed++;
            }
          }));
        }

        if (typeof safeSetStorage === "function" && typeof schoolExtraDataStore === "object") {
          safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
        }
        closeM();
        if (typeof renderAdminStudentsMasterUI === "function") renderAdminStudentsMasterUI();
        if (typeof activeSchoolSession !== "undefined" && activeSchoolSession && typeof renderSchoolStudentDashboardTables === "function") {
          renderSchoolStudentDashboardTables(activeSchoolSession);
        }
        showPortalAlertToastV1131(
          `✅ +1 & +2 Group-wise மாணவர் எண்ணிக்கை D1-இல் சேமிக்கப்பட்டது!\n\n` +
          `• வெற்றிகரமாகப் புதுப்பிக்கப்பட்ட மேல்நிலைப் பள்ளிகள்: ${savedOk}\n` +
          `• பிழைகள்: ${failed}\n\n` +
          `இப்போது பள்ளிகளின் முகப்பிலும் (Home Dashboard) Admin Students Master பகுதியிலும் Group-wise எண்ணிக்கை உடனடியாகப் பிரதிபலிக்கும்.`
        );
      };
    } catch (err) {
      console.error("[v11.14 Group-wise Upload]", err);
      showPortalAlertToastV1131("❌ கோப்பைப் படிப்பதில் பிழை: " + (err && err.message ? err.message : err));
    } finally {
      if (inputEl) inputEl.value = "";
    }
  };
})();
;

// --- [Extracted Script Block #72] ---
// === CEOSVG v11.14: Students Master D1 Loading Gate (shows spinner until live Cloudflare D1 school_extra loads) ===
(function() {
  if (window.__ceosvgStuMasterD1GateV1076Loaded) return;
  window.__ceosvgStuMasterD1GateV1076Loaded = true;

  if (!document.getElementById("ceosvgSpinAnimV1076")) {
    const st = document.createElement("style");
    st.id = "ceosvgSpinAnimV1076";
    st.textContent = "@keyframes ceosvgSpinV1076 { to { transform: rotate(360deg); } }";
    document.head.appendChild(st);
  }

  window.__ceosvgSchoolExtraD1HydratedV1076 = false;
  let _inFlightPromise = null;

  function showStuMasterLoadingOverlayV1076(show) {
    const pane = document.getElementById("admPaneStudentsMaster");
    if (!pane) return;
    let ov = document.getElementById("admStuMasterD1LoadingOverlayV1076");
    if (!show) {
      if (ov) ov.remove();
      return;
    }
    if (getComputedStyle(pane).position === "static") pane.style.position = "relative";
    if (!ov) {
      ov = document.createElement("div");
      ov.id = "admStuMasterD1LoadingOverlayV1076";
      ov.style.cssText = "position:absolute;inset:0;z-index:50;background:rgba(248,250,252,0.92);backdrop-filter:blur(2px);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:90px;border-radius:12px;";
      ov.innerHTML = `
        <div style="background:#fff;border:1.5px solid #cbd5e1;border-top:4px solid #0f766e;border-radius:12px;padding:24px 32px;box-shadow:0 16px 36px rgba(15,23,42,0.14);text-align:center;max-width:420px;width:90%;">
          <div style="width:42px;height:42px;border:4px solid #e2e8f0;border-top-color:#0f766e;border-radius:50%;margin:0 auto 14px;animation:ceosvgSpinV1076 0.8s linear infinite;"></div>
          <div style="font-size:1.0rem;font-weight:900;color:#0f294a;margin-bottom:6px;">Cloudflare D1 தரவு ஏற்றப்படுகிறது...</div>
          <div style="font-size:0.82rem;font-weight:700;color:#475569;">அனைத்துப் பள்ளிகளின் துல்லியமான மாணவர் எண்ணிக்கை விவரங்கள் பெறப்படுகின்றன.</div>
        </div>`;
      pane.appendChild(ov);
    }
  }

  function updateLiveBadgeV1076() {
    const b = document.getElementById("admStuMasterLiveD1BadgeV1076");
    if (!b || typeof getDistrictAllSchoolsEnrollmentList !== "function") return;
    const all = getDistrictAllSchoolsEnrollmentList() || [];
    let tot = 0;
    all.forEach(s => { tot += Number((s && s.totalStudents) || 0); });
    b.textContent = `🟢 Cloudflare D1 நேரடித் தரவு (${all.length} பள்ளிகள் • ${tot.toLocaleString("en-IN")} மாணவர்கள்)`;
  }

  window.ensureSchoolExtraHydratedFromD1V1076 = function() {
    if (window.__ceosvgSchoolExtraD1HydratedV1076) return Promise.resolve(true);
    if (_inFlightPromise) return _inFlightPromise;
    _inFlightPromise = (async () => {
      try {
        if (typeof buildFirebaseEndpoint === "function") {
          const resp = await fetch(buildFirebaseEndpoint("ceosvg_live/school_extra"));
          if (resp && resp.ok) {
            const liveMap = await resp.json().catch(() => null);
            if (liveMap && typeof liveMap === "object") {
              if (typeof schoolExtraDataStore !== "object" || !schoolExtraDataStore) window.schoolExtraDataStore = {};
              Object.keys(liveMap).forEach(uNo => {
                if (liveMap[uNo] && typeof liveMap[uNo] === "object") {
                  schoolExtraDataStore[uNo] = liveMap[uNo];
                }
              });
              if (typeof safeSetStorage === "function") {
                safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore, true);
              }
            }
          }
        }
      } catch (_e) {}
      window.__ceosvgSchoolExtraD1HydratedV1076 = true;
      _inFlightPromise = null;
      return true;
    })();
    return _inFlightPromise;
  };

  if (typeof window.renderAdminStudentsMasterUI === "function" && !window.renderAdminStudentsMasterUI.__v1076Wrapped) {
    const _origRenderStu = window.renderAdminStudentsMasterUI;
    window.renderAdminStudentsMasterUI = function() {
      if (!window.__ceosvgSchoolExtraD1HydratedV1076) {
        showStuMasterLoadingOverlayV1076(true);
        window.ensureSchoolExtraHydratedFromD1V1076().then(() => {
          showStuMasterLoadingOverlayV1076(false);
          _origRenderStu.apply(this, arguments);
          updateLiveBadgeV1076();
        });
        return;
      }
      showStuMasterLoadingOverlayV1076(false);
      const out = _origRenderStu.apply(this, arguments);
      updateLiveBadgeV1076();
      return out;
    };
    window.renderAdminStudentsMasterUI.__v1076Wrapped = true;
  }
})();
;

// --- [Extracted Script Block #73] ---
// === CEOSVG v11.14: Cloudflare D1 Loading Spinner Gate for EBS & Result Analysis (Admin + School Views) ===
(function() {
  if (window.__ceosvgEbsRaD1GateV1077Loaded) return;
  window.__ceosvgEbsRaD1GateV1077Loaded = true;

  function togglePaneOverlayV1077(paneId, overlayId, show, subMsg) {
    const pane = document.getElementById(paneId);
    if (!pane) return;
    let ov = document.getElementById(overlayId);
    if (!show) {
      if (ov) ov.remove();
      return;
    }
    if (getComputedStyle(pane).position === "static") pane.style.position = "relative";
    if (!ov) {
      ov = document.createElement("div");
      ov.id = overlayId;
      ov.style.cssText = "position:absolute;inset:0;z-index:60;background:rgba(248,250,252,0.92);backdrop-filter:blur(2px);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:90px;border-radius:12px;min-height:260px;";
      ov.innerHTML = `
        <div style="background:#fff;border:1.5px solid #cbd5e1;border-top:4px solid #0f766e;border-radius:12px;padding:24px 32px;box-shadow:0 16px 36px rgba(15,23,42,0.14);text-align:center;max-width:440px;width:90%;">
          <div style="width:42px;height:42px;border:4px solid #e2e8f0;border-top-color:#0f766e;border-radius:50%;margin:0 auto 14px;animation:ceosvgSpinV1076 0.8s linear infinite;"></div>
          <div style="font-size:1.0rem;font-weight:900;color:#0f294a;margin-bottom:6px;">Cloudflare D1 தரவு ஏற்றப்படுகிறது...</div>
          <div style="font-size:0.82rem;font-weight:700;color:#475569;">${subMsg}</div>
        </div>`;
      pane.appendChild(ov);
    }
  }

  // --- 1) ADMIN EBS MASTER D1 GATE ---
  window.__ceosvgAdminEbsD1HydratedV1077 = false;
  let _admEbsPromise = null;
  function ensureAdminEbsD1V1077() {
    if (window.__ceosvgAdminEbsD1HydratedV1077) return Promise.resolve(true);
    if (_admEbsPromise) return _admEbsPromise;
    _admEbsPromise = (async () => {
      try {
        if (typeof buildFirebaseEndpoint === "function") {
          const r = await fetch(buildFirebaseEndpoint("ceosvg_live/ebs_2026_27"));
          if (r && r.ok) {
            const liveEbs = await r.json().catch(() => null);
            if (liveEbs && typeof liveEbs === "object") {
              if (typeof ebs2026DataStore !== "object" || !ebs2026DataStore) window.ebs2026DataStore = {};
              Object.keys(liveEbs).forEach(uNo => {
                if (liveEbs[uNo] && typeof liveEbs[uNo] === "object") {
                  ebs2026DataStore[uNo] = liveEbs[uNo];
                }
              });
              if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_EBS_2026_27_V1", ebs2026DataStore, true);
            }
          }
        }
      } catch (_e) {}
      window.__ceosvgAdminEbsD1HydratedV1077 = true;
      _admEbsPromise = null;
      return true;
    })();
    return _admEbsPromise;
  }

  if (typeof window.renderAdminEbsMasterDashboard === "function" && !window.renderAdminEbsMasterDashboard.__v1077Wrapped) {
    const _origAdmEbs = window.renderAdminEbsMasterDashboard;
    window.renderAdminEbsMasterDashboard = function() {
      if (!window.__ceosvgAdminEbsD1HydratedV1077) {
        togglePaneOverlayV1077("admPaneEbsMaster", "admEbsD1LoadingOvV1077", true, "அனைத்துப் பள்ளிகளின் EBS 2026–27 விவரங்கள் பெறப்படுகின்றன.");
        ensureAdminEbsD1V1077().then(() => {
          togglePaneOverlayV1077("admPaneEbsMaster", "admEbsD1LoadingOvV1077", false, "");
          _origAdmEbs.apply(this, arguments);
        });
        return;
      }
      togglePaneOverlayV1077("admPaneEbsMaster", "admEbsD1LoadingOvV1077", false, "");
      return _origAdmEbs.apply(this, arguments);
    };
    window.renderAdminEbsMasterDashboard.__v1077Wrapped = true;
  }

  // --- 2) ADMIN RESULT ANALYSIS D1 GATE ---
  window.__ceosvgAdminRaD1HydratedV1077 = false;
  let _admRaPromise = null;
  function ensureAdminRaD1V1077() {
    if (window.__ceosvgAdminRaD1HydratedV1077) return Promise.resolve(true);
    if (_admRaPromise) return _admRaPromise;
    _admRaPromise = (async () => {
      try {
        if (typeof buildFirebaseEndpoint === "function") {
          const r = await fetch(buildFirebaseEndpoint("ceosvg_live/exam_result_analysis_by_uno"));
          if (r && r.ok) {
            const liveRa = await r.json().catch(() => null);
            if (liveRa && typeof liveRa === "object") {
              if (typeof deepMergeExamResultAnalysisStore === "function") {
                const cur = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : {};
                const merged = deepMergeExamResultAnalysisStore(cur, null, liveRa);
                if (typeof _examResultAnalysisStoreCache !== "undefined") _examResultAnalysisStoreCache = merged;
                if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", merged, true);
              }
              if (typeof window.clearMidTermCalcMemoV90 === "function") window.clearMidTermCalcMemoV90();
            }
          }
        }
      } catch (_e) {}
      window.__ceosvgAdminRaD1HydratedV1077 = true;
      _admRaPromise = null;
      return true;
    })();
    return _admRaPromise;
  }

  if (typeof window.renderAdminMidTermDashboard === "function" && !window.renderAdminMidTermDashboard.__v1077Wrapped) {
    const _origAdmRa = window.renderAdminMidTermDashboard;
    window.renderAdminMidTermDashboard = function() {
      if (!window.__ceosvgAdminRaD1HydratedV1077) {
        togglePaneOverlayV1077("admPaneMidTermMaster", "admRaD1LoadingOvV1077", true, "அனைத்துப் பள்ளிகளின் தேர்ச்சிப் பகுப்பாய்வு விவரங்கள் பெறப்படுகின்றன.");
        ensureAdminRaD1V1077().then(() => {
          togglePaneOverlayV1077("admPaneMidTermMaster", "admRaD1LoadingOvV1077", false, "");
          _origAdmRa.apply(this, arguments);
        });
        return;
      }
      togglePaneOverlayV1077("admPaneMidTermMaster", "admRaD1LoadingOvV1077", false, "");
      return _origAdmRa.apply(this, arguments);
    };
    window.renderAdminMidTermDashboard.__v1077Wrapped = true;
  }

  // --- 3) SCHOOL EBS D1 GATE (per-school fast load) ---
  const _schEbsHydrated = new Set();
  const _schEbsInFlight = new Map();
  function ensureSchoolEbsD1V1077(uNo) {
    const u = String(uNo || "").trim();
    if (!u || _schEbsHydrated.has(u)) return Promise.resolve(true);
    if (_schEbsInFlight.has(u)) return _schEbsInFlight.get(u);
    const p = (async () => {
      try {
        if (typeof buildFirebaseEndpoint === "function") {
          const r = await fetch(buildFirebaseEndpoint(`ceosvg_live/ebs_2026_27/${encodeURIComponent(u)}`));
          if (r && r.ok) {
            const d = await r.json().catch(() => null);
            if (d && typeof d === "object") {
              if (typeof ebs2026DataStore !== "object" || !ebs2026DataStore) window.ebs2026DataStore = {};
              ebs2026DataStore[u] = d;
              if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_EBS_2026_27_V1", ebs2026DataStore, true);
            }
          }
        }
      } catch (_e) {}
      _schEbsHydrated.add(u);
      _schEbsInFlight.delete(u);
      return true;
    })();
    _schEbsInFlight.set(u, p);
    return p;
  }

  if (typeof window.renderSchoolEbs2026Module === "function" && !window.renderSchoolEbs2026Module.__v1077Wrapped) {
    const _origSchEbs = window.renderSchoolEbs2026Module;
    window.renderSchoolEbs2026Module = function() {
      const uNo = (typeof activeSchoolSession !== "undefined" && activeSchoolSession) ? String(activeSchoolSession.uNo || "").trim() : "";
      if (uNo && !_schEbsHydrated.has(uNo)) {
        togglePaneOverlayV1077("schoolTabEbs2026", "schEbsD1LoadingOvV1077", true, "இப்பள்ளியின் EBS 2026–27 தரவுகள் பெறப்படுகின்றன.");
        ensureSchoolEbsD1V1077(uNo).then(() => {
          togglePaneOverlayV1077("schoolTabEbs2026", "schEbsD1LoadingOvV1077", false, "");
          _origSchEbs.apply(this, arguments);
        });
        return;
      }
      togglePaneOverlayV1077("schoolTabEbs2026", "schEbsD1LoadingOvV1077", false, "");
      return _origSchEbs.apply(this, arguments);
    };
    window.renderSchoolEbs2026Module.__v1077Wrapped = true;
  }

  // --- 4) SCHOOL RESULT ANALYSIS D1 GATE (per-school fast load) ---
  const _schRaHydrated = new Set();
  const _schRaInFlight = new Map();
  function ensureSchoolRaD1V1077(uNo) {
    const u = String(uNo || "").trim();
    if (!u || _schRaHydrated.has(u)) return Promise.resolve(true);
    if (_schRaInFlight.has(u)) return _schRaInFlight.get(u);
    const p = (async () => {
      try {
        if (typeof buildFirebaseEndpoint === "function") {
          const r = await fetch(buildFirebaseEndpoint(`ceosvg_live/exam_result_analysis_by_uno/${encodeURIComponent(u)}`));
          if (r && r.ok) {
            const pkt = await r.json().catch(() => null);
            if (pkt && typeof pkt === "object" && typeof deepMergeExamResultAnalysisStore === "function") {
              const cur = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : {};
              const merged = deepMergeExamResultAnalysisStore(cur, null, { [u]: pkt });
              if (typeof _examResultAnalysisStoreCache !== "undefined") _examResultAnalysisStoreCache = merged;
              if (typeof safeSetStorage === "function") safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", merged, true);
              if (typeof window.clearMidTermCalcMemoV90 === "function") window.clearMidTermCalcMemoV90();
            }
          }
        }
      } catch (_e) {}
      _schRaHydrated.add(u);
      _schRaInFlight.delete(u);
      return true;
    })();
    _schRaInFlight.set(u, p);
    return p;
  }

  if (typeof window.renderSchoolMidTermModule === "function" && !window.renderSchoolMidTermModule.__v1077Wrapped) {
    const _origSchRa = window.renderSchoolMidTermModule;
    window.renderSchoolMidTermModule = function() {
      const uNo = (typeof activeSchoolSession !== "undefined" && activeSchoolSession) ? String(activeSchoolSession.uNo || "").trim() : "";
      if (uNo && !_schRaHydrated.has(uNo)) {
        togglePaneOverlayV1077("schoolTabMidTerm", "schRaD1LoadingOvV1077", true, "இப்பள்ளியின் தேர்ச்சிப் பகுப்பாய்வு தரவுகள் பெறப்படுகின்றன.");
        ensureSchoolRaD1V1077(uNo).then(() => {
          togglePaneOverlayV1077("schoolTabMidTerm", "schRaD1LoadingOvV1077", false, "");
          _origSchRa.apply(this, arguments);
        });
        return;
      }
      togglePaneOverlayV1077("schoolTabMidTerm", "schRaD1LoadingOvV1077", false, "");
      return _origSchRa.apply(this, arguments);
    };
    window.renderSchoolMidTermModule.__v1077Wrapped = true;
  }
})();
;

// --- [Extracted Script Block #74] ---
// === CEOSVG v11.14: 1-Click Bulk Delete Missing-EMIS / Zero-Mark Dummy Student Rows ===
window.openBulkDeleteDummyStudentsModalV1081 = function(ctx, missingItems) {
  try {
    if (!ctx || !ctx.rec || !Array.isArray(ctx.rec.students)) return;
    const esc = (v) => (typeof escapeHtmlAttr === "function") ? escapeHtmlAttr(v) : String(v == null ? "" : v);
    const hasAnyMark = (st) => {
      if (!st || typeof st !== "object") return false;
      if (st.marks && typeof st.marks === "object") {
        if (Object.values(st.marks).some(v => String(v == null ? "" : v).trim() !== "")) return true;
      }
      if (st.markParts && typeof st.markParts === "object") {
        if (Object.values(st.markParts).some(p => p && typeof p === "object" && Object.values(p).some(v => String(v == null ? "" : v).trim() !== ""))) return true;
      }
      return false;
    };

    const items = (Array.isArray(missingItems) ? missingItems : []).map(it => ({
      idx: it.idx,
      stu: it.stu,
      hasMarks: hasAnyMark(it.stu)
    }));

    let ov = document.getElementById("ceosvgBulkDeleteDummyModalV1081");
    if (ov) ov.remove();
    ov = document.createElement("div");
    ov.id = "ceosvgBulkDeleteDummyModalV1081";
    ov.style.cssText = "position:fixed;inset:0;z-index:100070;background:rgba(15,23,42,0.65);display:flex;align-items:center;justify-content:center;padding:16px;";

    const rowsHtml = items.map((it, i) => {
      const checkedAttr = it.hasMarks ? "" : "checked";
      const badge = it.hasMarks
        ? '<span style="background:#fef3c7;color:#92400e;padding:2px 7px;border-radius:999px;font-size:0.72rem;font-weight:800;">⚠️ மதிப்பெண் உள்ளது</span>'
        : '<span style="background:#fee2e2;color:#b91c1c;padding:2px 7px;border-radius:999px;font-size:0.72rem;font-weight:800;">டம்மி (0 மதிப்பெண்)</span>';
      return `
        <tr style="${it.hasMarks ? 'background:#fffbeb;' : ''}">
          <td style="text-align:center;padding:6px;border-bottom:1px solid #e2e8f0;">
            <input type="checkbox" class="v1081-dummy-chk" data-stu-idx="${it.idx}" ${checkedAttr} style="width:16px;height:16px;cursor:pointer;">
          </td>
          <td style="text-align:center;font-weight:700;padding:6px;border-bottom:1px solid #e2e8f0;">${i + 1}</td>
          <td style="text-align:center;font-weight:800;padding:6px;border-bottom:1px solid #e2e8f0;">${esc(it.stu.section || "-")}</td>
          <td style="text-align:center;font-weight:800;padding:6px;border-bottom:1px solid #e2e8f0;">${esc(it.stu.rollNo || "-")}</td>
          <td style="font-weight:800;color:#0f294a;padding:6px;border-bottom:1px solid #e2e8f0;">
            ${esc(it.stu.nameTa || "-")} <span style="color:#1d4ed8;font-size:0.76rem;margin-left:4px;">${esc(it.stu.nameEn || "")}</span>
          </td>
          <td style="text-align:center;padding:6px;border-bottom:1px solid #e2e8f0;">${badge}</td>
        </tr>`;
    }).join("");

    ov.innerHTML = `
      <div style="background:#fff;border-radius:12px;max-width:760px;width:100%;max-height:88vh;display:flex;flex-direction:column;padding:18px 22px;box-shadow:0 24px 55px rgba(0,0,0,0.34);border-top:5px solid #dc2626;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <div style="font-size:1.02rem;font-weight:900;color:#991b1b;">🧹 டம்மி / EMIS இல்லாத வரிசைகளை மொத்தமாக நீக்கு (${esc(ctx.stdStr)}-ஆம் வகுப்பு)</div>
          <button type="button" id="v1081CloseX" style="background:none;border:none;font-size:1.2rem;cursor:pointer;color:#64748b;font-weight:900;">✕</button>
        </div>
        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:8px;padding:8px 12px;margin-bottom:10px;font-size:0.78rem;color:#7f1d1d;font-weight:700;">
          🛡️ பாதுகாப்பு: மதிப்பெண் எதுவும் இல்லாத டம்மி வரிசைகள் மட்டுமே தானாகத் தேர்வு செய்யப்பட்டுள்ளன. ஏதேனும் உண்மையான மாணவர் இருந்தால் அவரது பெட்டியை Uncheck செய்துவிட்டு நீக்கவும்.
        </div>
        <div style="overflow:auto;flex:1;border:1px solid #cbd5e1;border-radius:8px;">
          <table class="data-table" style="margin:0;width:100%;font-size:0.80rem;">
            <thead>
              <tr style="background:#7f1d1d;color:#fff;position:sticky;top:0;">
                <th style="text-align:center;width:42px;"><input type="checkbox" id="v1081SelectAllChk" checked title="அனைத்தும் தேர்வு / நீக்கு" style="width:16px;height:16px;cursor:pointer;"></th>
                <th style="text-align:center;width:44px;">வ.எண்</th>
                <th style="text-align:center;width:54px;">பிரிவு</th>
                <th style="text-align:center;width:74px;">Roll No</th>
                <th style="text-align:left;">மாணவர் பெயர்</th>
                <th style="text-align:center;width:130px;">நிலை</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;flex-wrap:wrap;">
          <button type="button" id="v1081CancelBtn" class="btn btn-outline btn-sm" style="font-weight:800;">Cancel</button>
          <button type="button" id="v1081DelThisBtn" class="btn btn-primary btn-sm" style="background:#d97706;border-color:#b45309;font-weight:900;">🗓️ Delete from This Exam Only (இத்தேர்வில் மட்டும்)</button>
          <button type="button" id="v1081DelAllBtn" class="btn btn-primary btn-sm" style="background:#dc2626;border-color:#b91c1c;font-weight:900;">🗑️ Permanently Delete from All Exams (அனைத்திலும் நீக்கு)</button>
        </div>
      </div>`;
    document.body.appendChild(ov);

    const closeM = () => { if (ov) ov.remove(); };
    document.getElementById("v1081CloseX").onclick = closeM;
    document.getElementById("v1081CancelBtn").onclick = closeM;
    ov.onclick = (e) => { if (e.target === ov) closeM(); };

    const selAll = document.getElementById("v1081SelectAllChk");
    if (selAll) {
      selAll.onchange = function() {
        ov.querySelectorAll(".v1081-dummy-chk").forEach(ch => { ch.checked = selAll.checked; });
      };
    }

    const executeBulkDelete = (scopeMode) => {
      const checkedIndices = Array.from(ov.querySelectorAll(".v1081-dummy-chk:checked"))
        .map(ch => Number(ch.getAttribute("data-stu-idx")))
        .filter(n => !isNaN(n) && n >= 0 && n < ctx.rec.students.length)
        .sort((a, b) => b - a); // descending so splice never shifts lower indices!

      if (checkedIndices.length === 0) {
        showPortalAlertToastV1131("⚠️ நீக்க வேண்டிய வரிசைகளைத் தேர்வு செய்யவும்.");
        return;
      }
      const ok = confirm(
        scopeMode === "ALL_EXAMS"
          ? `🗑️ தேர்ந்தெடுக்கப்பட்ட ${checkedIndices.length} டம்மி வரிசைகளை அனைத்துத் தேர்வுகளிலிருந்தும் & Class Master-இலிருந்தும் நிரந்தரமாக நீக்கவா?`
          : `🗓️ தேர்ந்தெடுக்கப்பட்ட ${checkedIndices.length} டம்மி வரிசைகளை இத்தேர்விலிருந்து மட்டும் நீக்கவா?`
      );
      if (!ok) return;

      const uNo = String(ctx.uNo);
      const is12 = Boolean(ctx.is12);
      const nowIso = new Date().toISOString();
      const removedKeys = new Set();

      checkedIndices.forEach(idx => {
        const st = ctx.rec.students[idx];
        if (!st) return;
        const rk = (typeof _studentMergeKeyV948 === "function") ? _studentMergeKeyV948(st, idx) : "";
        if (rk && !rk.startsWith("IDX_")) removedKeys.add(rk);
        ctx.rec.students.splice(idx, 1);
      });

      ctx.rec.updatedAt = nowIso;
      if (!Array.isArray(ctx.rec.deletedStudentKeys)) ctx.rec.deletedStudentKeys = [];
      removedKeys.forEach(rk => {
        if (!ctx.rec.deletedStudentKeys.includes(rk)) ctx.rec.deletedStudentKeys.push(rk);
      });
      if (Array.isArray(ctx.rec.restoredStudentKeys)) {
        ctx.rec.restoredStudentKeys = ctx.rec.restoredStudentKeys.filter(k => !removedKeys.has(k));
      }

      if (scopeMode === "ALL_EXAMS") {
        const cm = is12 ? getSchool12thClassMasterStore(uNo) : getSchoolClassMasterStore(uNo);
        if (cm) {
          if (Array.isArray(cm.roster)) {
            cm.roster = cm.roster.filter((st, si) => !removedKeys.has(_studentMergeKeyV948(st, si)));
          }
          if (!Array.isArray(cm.deletedStudentKeys)) cm.deletedStudentKeys = [];
          removedKeys.forEach(rk => { if (!cm.deletedStudentKeys.includes(rk)) cm.deletedStudentKeys.push(rk); });
          if (Array.isArray(cm.restoredStudentKeys)) {
            cm.restoredStudentKeys = cm.restoredStudentKeys.filter(k => !removedKeys.has(k));
          }
          cm.updatedAt = nowIso;
        }
        const store = getExamResultAnalysisStore();
        (ORDERED_EXAM_TERM_KEYS || []).forEach(tk => {
          const storeTk = is12 ? (tk + "__STD12") : tk;
          const sibRec = store && store[storeTk] && store[storeTk][uNo];
          if (!sibRec || sibRec === ctx.rec || !Array.isArray(sibRec.students)) return;
          const before = sibRec.students.length;
          sibRec.students = sibRec.students.filter((st, si) => !removedKeys.has(_studentMergeKeyV948(st, si)));
          if (sibRec.students.length !== before) {
            sibRec.updatedAt = nowIso;
            if (!Array.isArray(sibRec.deletedStudentKeys)) sibRec.deletedStudentKeys = [];
            removedKeys.forEach(rk => { if (!sibRec.deletedStudentKeys.includes(rk)) sibRec.deletedStudentKeys.push(rk); });
            if (Array.isArray(sibRec.restoredStudentKeys)) {
              sibRec.restoredStudentKeys = sibRec.restoredStudentKeys.filter(k => !removedKeys.has(k));
            }
          }
        });
      }

      if (window._dirtyRaSectionsByUNo && window._dirtyRaSectionsByUNo[uNo]) window._dirtyRaSectionsByUNo[uNo].clear();
      if (typeof window.clearMidTermCalcMemoV90 === "function") window.clearMidTermCalcMemoV90();
      if (typeof saveExamResultAnalysisStore === "function") saveExamResultAnalysisStore(true);
      window._raBypassCloudUnionMergeStd = is12 ? "12" : "10";
      if (typeof pushCloudUpdate === "function") {
        pushCloudUpdate("examResultAnalysis2026", getExamResultAnalysisStore(), `School [${uNo}] bulk-deleted ${checkedIndices.length} dummy ${is12 ? "12th" : "10th"} rows (${scopeMode})`, uNo);
      }
      closeM();
      if (typeof renderSchoolMidTermModule === "function") renderSchoolMidTermModule();
      if (typeof showToast === "function") {
        showToast(`✅ ${checkedIndices.length} டம்மி வரிசைகள் வெற்றிகரமாக நீக்கப்பட்டு Cloudflare D1-இல் சேமிக்கப்பட்டன!`, "#15803d", true);
      }
    };

    document.getElementById("v1081DelThisBtn").onclick = () => executeBulkDelete("THIS_EXAM");
    document.getElementById("v1081DelAllBtn").onclick = () => executeBulkDelete("ALL_EXAMS");
  } catch (err) {
    console.error("[v1081 Bulk Delete Dummy]", err);
  }
};
;

// --- [Extracted Script Block #75] ---
// === CEOSVG v11.14: Hybrid Local Draft + Explicit Cloud Save Indicator & Unsaved Leave Warning ===
(function() {
  if (window.__ceosvgHybridSaveV1082Loaded) return;
  window.__ceosvgHybridSaveV1082Loaded = true;
  window._raHasUnsavedCloudChangesV1082 = false;

  window.markRaUnsavedCloudV1082 = function(isDirty) {
    window._raHasUnsavedCloudChangesV1082 = Boolean(isDirty);
    try {
      const saveBtns = document.querySelectorAll("button[onclick*='saveSchoolMidTermData(true, false)'], #raCmExplicitSaveBtnV1082");
      saveBtns.forEach(btn => {
        if (window._raHasUnsavedCloudChangesV1082) {
          btn.style.background = "#d97706";
          btn.style.borderColor = "#b45309";
          btn.style.boxShadow = "0 0 0 3px rgba(245,158,11,0.35)";
          if (btn.id === "raCmExplicitSaveBtnV1082") btn.textContent = "🟠 Save Class Master (Unsaved)";
          else btn.textContent = "🟠 Save (Unsaved)";
        } else {
          btn.style.background = "#15803d";
          btn.style.borderColor = "#166534";
          btn.style.boxShadow = "none";
          if (btn.id === "raCmExplicitSaveBtnV1082") btn.textContent = "💾 Save Class Master";
          else btn.textContent = "💾 Save";
        }
      });
    } catch (_e) {}
  };

  window.addEventListener("beforeunload", function(e) {
    if (window._raHasUnsavedCloudChangesV1082) {
      e.preventDefault();
      e.returnValue = "சேமிக்கப்படாத மதிப்பெண் / Class Master மாற்றங்கள் உள்ளன. '💾 Save' அழுத்திவிட்டு வெளியேறவும்.";
      return e.returnValue;
    }
  });
})();
;

// --- [Extracted Script Block #76] ---
// === CEOSVG v11.14: Centralized Safe School Session Guard & Post-RA Hook Registry ===
(function() {
  if (window.__ceosvgCoreGuardsV1084Loaded) return;
  window.__ceosvgCoreGuardsV1084Loaded = true;

  // 1. Centralized activeSchoolSession updater — guarantees Admin inspection flags are never lost on refresh/sync
  window.setActiveSchoolSessionSafeV1084 = function(nextSchool, opts) {
    opts = opts || {};
    if (!nextSchool) {
      activeSchoolSession = null;
      return null;
    }
    const prev = (typeof activeSchoolSession !== "undefined" && activeSchoolSession) ? activeSchoolSession : null;
    const keepAdmin = Boolean(opts.preserveAdminFlags && prev && prev.isAdminInspection);
    const merged = Object.assign({}, nextSchool);
    if (keepAdmin) {
      merged.isAdminInspection = true;
      if (prev._fromAdminEbs) merged._fromAdminEbs = true;
      if (prev._fromAdminMidTerm) merged._fromAdminMidTerm = true;
    }
    if (prev && prev._loginTimestamp && !merged._loginTimestamp) {
      merged._loginTimestamp = prev._loginTimestamp;
    }
    activeSchoolSession = merged;
    if (merged.isAdminInspection && (typeof window.isCurrentActorSuperAdmin !== "function" || window.isCurrentActorSuperAdmin())) {
      try { sessionStorage.setItem("CEOSVG_SUPER_ADMIN_INSPECT_V1082", "1"); } catch (e) {}
    }
    return activeSchoolSession;
  };

  // 2. Unified Post-RA Render Hook Registry (prevents future nested wrapper stacking on renderSchoolMidTermModule)
  window._ceosvgPostRaRenderHooksV1084 = window._ceosvgPostRaRenderHooksV1084 || new Map();
  window.registerPostRaRenderHookV1084 = function(hookId, fn) {
    if (!hookId || typeof fn !== "function") return;
    window._ceosvgPostRaRenderHooksV1084.set(String(hookId), fn);
  };

  if (typeof window.renderSchoolMidTermModule === "function" && !window.renderSchoolMidTermModule.__v1084HookHost) {
    const _baseRenderRa = window.renderSchoolMidTermModule;
    window.renderSchoolMidTermModule = function() {
      const res = _baseRenderRa.apply(this, arguments);
      try {
        window._ceosvgPostRaRenderHooksV1084.forEach(function(fn) {
          try { fn(); } catch (_err) {}
        });
      } catch (_e) {}
      return res;
    };
    window.renderSchoolMidTermModule.__v1084HookHost = true;
  }
})();
;

// --- [Extracted Script Block #77] ---
// === CEOSVG v11.14: School Action Center (Home Checklist) + R7 Exam Trend & Focus-Group Tracker ===
(function() {
  if (window.__ceosvgV1088FeaturesLoaded) return;
  window.__ceosvgV1088FeaturesLoaded = true;

  function escH(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  }

  // =========================================================================
  // FEATURE 1: SCHOOL HOME ACTION CENTER (PENDING TASKS CHECKLIST)
  // =========================================================================
  window.renderSchoolActionCenterV1088 = function(schObj) {
    const box = document.getElementById("schActionCenterBoxV1088");
    if (!box) return;
    const s = schObj || (typeof activeSchoolSession !== "undefined" ? activeSchoolSession : null);
    const _mgAc = s ? String(s.mgmt1 || "").trim().toUpperCase() : "";
    const _isNonStateAc = Boolean(s && (_mgAc === "4CG" || _mgAc === "5IC" || _mgAc === "6CB" || Number(s.uNo) >= 900 || (typeof window.isNonStateBoardSchool === "function" && window.isNonStateBoardSchool(s))));
    if (!s || !s.uNo || window.activeClassTeacherSession || _isNonStateAc) {
      box.style.display = "none";
      return;
    }
    const uNo = String(s.uNo).trim();
    const isHss = (typeof isHigherSecondarySchool === "function") ? isHigherSecondarySchool(s) : (String(s.level || "").toUpperCase() === "HSS");

    // 1. EBS F3 & F4 Incomplete Count
    let f3Inc = 0, f4Inc = 0, f3Tot = 0, f4Tot = 0, ebsLocked = false;
    try {
      if (typeof getOrInitSchoolEbs2026Data === "function") {
        const ctx = getOrInitSchoolEbs2026Data(uNo, false);
        const list = (ctx && Array.isArray(ctx.staffList)) ? ctx.staffList : [];
        ebsLocked = Boolean(ctx && ctx.ebs && ctx.ebs.finalLocked);
        list.forEach(st => {
          const cRes = (typeof evaluateEbsStaffFormCompletenessFromObj === "function")
            ? evaluateEbsStaffFormCompletenessFromObj(st, ctx.sch || s)
            : { isComplete: true };
          if (st.isTeaching) { f3Tot++; if (!cRes.isComplete) f3Inc++; }
          else { f4Tot++; if (!cRes.isComplete) f4Inc++; }
        });
      }
    } catch (_e1) {}
    const ebsIncTotal = f3Inc + f4Inc;

    // 2. Missing 10-digit EMIS ID Students + Final Submit Pending across active exams
    let missingEmis10 = 0, missingEmis12 = 0;
    const pendingFinalList = [];
    let submittedFinalCount = 0;
    try {
      const store = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : {};
      const terms = (typeof ORDERED_EXAM_TERM_KEYS !== "undefined" && Array.isArray(ORDERED_EXAM_TERM_KEYS)) ? ORDERED_EXAM_TERM_KEYS : [];
      const stds = isHss ? ["10", "12"] : ["10"];
      const seenMissing10 = new Set();
      const seenMissing12 = new Set();

      stds.forEach(stdStr => {
        terms.forEach(tk => {
          const storeKey = stdStr === "12" ? (tk + "__STD12") : tk;
          const rec = store && store[storeKey] && store[storeKey][uNo];
          if (!rec || !Array.isArray(rec.students) || rec.students.length === 0) return;
          let hasAnyMark = false;
          rec.students.forEach(st => {
            if (!st) return;
            const em = String(st.emisId || "").replace(/\D/g, "").trim();
            if (!/^\d{10}$/.test(em)) {
              const nmKey = (String(st.section || "") + "|" + String(st.nameEn || st.nameTa || st.rollNo || "")).toUpperCase();
              if (stdStr === "12") seenMissing12.add(nmKey); else seenMissing10.add(nmKey);
            }
            if (!hasAnyMark && st.marks && Object.values(st.marks).some(v => String(v ?? "").trim() !== "")) hasAnyMark = true;
            if (!hasAnyMark && st.markParts && Object.values(st.markParts).some(p => p && (String(p.th ?? "").trim() !== "" || String(p.pr ?? "").trim() !== "" || String(p.in ?? "").trim() !== ""))) hasAnyMark = true;
          });
          if (hasAnyMark) {
            if (rec.finalSubmitted) {
              submittedFinalCount++;
            } else {
              const meta = (typeof EXAM_RESULT_TERMS_META !== "undefined" && EXAM_RESULT_TERMS_META[tk]) ? EXAM_RESULT_TERMS_META[tk] : { shortEn: tk };
              pendingFinalList.push(`${stdStr}th ${meta.shortEn || tk}`);
            }
          }
        });
      });
      missingEmis10 = seenMissing10.size;
      missingEmis12 = seenMissing12.size;
    } catch (_e2) {}
    const totalMissingEmis = missingEmis10 + missingEmis12;
    const totalPendingAll = (ebsIncTotal > 0 ? 1 : 0) + (totalMissingEmis > 0 ? 1 : 0) + (pendingFinalList.length > 0 ? 1 : 0);

    const ebsCardStyle = ebsIncTotal > 0
      ? "background:#fef2f2; border:1.5px solid #fca5a5; border-left:5px solid #dc2626;"
      : "background:#f0fdf4; border:1.5px solid #86efac; border-left:5px solid #16a34a;";
    const emisCardStyle = totalMissingEmis > 0
      ? "background:#fffbeb; border:1.5px solid #fcd34d; border-left:5px solid #d97706;"
      : "background:#f0fdf4; border:1.5px solid #86efac; border-left:5px solid #16a34a;";
    const finalCardStyle = pendingFinalList.length > 0
      ? "background:#eff6ff; border:1.5px solid #93c5fd; border-left:5px solid #2563eb;"
      : "background:#f0fdf4; border:1.5px solid #86efac; border-left:5px solid #16a34a;";

    box.style.display = "block";
    box.innerHTML = `
      <div style="background:#ffffff; border:1.5px solid #cbd5e1; border-radius:12px; padding:12px 14px; box-shadow:0 3px 12px rgba(15,41,74,0.07);">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:10px;">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:1.05rem;">📌</span>
            <span style="font-size:0.92rem; font-weight:900; color:#0f294a;">நிலுவைப் பணிகள் சரிபார்ப்புப் பெட்டி (School Action Center)</span>
          </div>
          ${totalPendingAll === 0
            ? `<span style="background:#dcfce7; color:#166534; border:1px solid #86efac; padding:3px 10px; border-radius:999px; font-size:0.74rem; font-weight:900;">🎉 அனைத்துப் பணிகளும் நிறைவு (All Clear)</span>`
            : `<span style="background:#fee2e2; color:#991b1b; border:1px solid #fca5a5; padding:3px 10px; border-radius:999px; font-size:0.74rem; font-weight:900;">⚠️ ${totalPendingAll} பிரிவுகளில் நிலுவை (Action Needed)</span>`}
        </div>
        <div style="display:grid; grid-template-columns:repeat(auto-fit, minmax(230px, 1fr)); gap:10px;">
          <div onclick="openSchoolEbsStandaloneMode()" style="cursor:pointer; border-radius:9px; padding:10px 12px; ${ebsCardStyle} transition:transform 0.12s;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-size:0.80rem; font-weight:900; color:#0f294a;">📋 EBS 2026–27 (F3 &amp; F4)</span>
              <span style="font-size:0.72rem; font-weight:900; color:${ebsIncTotal > 0 ? "#b91c1c" : "#15803d"};">${ebsIncTotal > 0 ? ebsIncTotal + " Incomplete" : "✅ Complete"}</span>
            </div>
            <div style="font-size:0.75rem; color:#334155; font-weight:700;">
              ${ebsIncTotal > 0
                ? `ஆசிரியர் (F3): <strong>${f3Inc}/${f3Tot}</strong> • பணியாளர் (F4): <strong>${f4Inc}/${f4Tot}</strong> முழுமையற்றது`
                : `அனைத்து ${f3Tot + f4Tot} பணியாளர் படிவங்களும் முழுமையாகப் பூர்த்தி செய்யப்பட்டன${ebsLocked ? " (🔒 Locked)" : ""}.`}
            </div>
            <div style="font-size:0.70rem; color:#4c1d95; font-weight:900; margin-top:4px;">Open EBS Forms ❯</div>
          </div>

          <div onclick="switchSchoolTab('midTerm')" style="cursor:pointer; border-radius:9px; padding:10px 12px; ${emisCardStyle} transition:transform 0.12s;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-size:0.80rem; font-weight:900; color:#0f294a;">🆔 Missing EMIS ID (10<sup style="font-size:0.65em;font-weight:800;">th</sup> / 12<sup style="font-size:0.65em;font-weight:800;">th</sup>)</span>
              <span style="font-size:0.72rem; font-weight:900; color:${totalMissingEmis > 0 ? "#b45309" : "#15803d"};">${totalMissingEmis > 0 ? totalMissingEmis + " Missing" : "✅ All Valid"}</span>
            </div>
            <div style="font-size:0.75rem; color:#334155; font-weight:700;">
              ${totalMissingEmis > 0
                ? `10<sup style="font-size:0.65em;font-weight:800;">th</sup>: <strong>${missingEmis10}</strong>${isHss ? ` • 12<sup style="font-size:0.65em;font-weight:800;">th</sup>: <strong>${missingEmis12}</strong>` : ""} மாணவர்களுக்கு 10-இலக்க EMIS எண் இல்லை`
                : `அனைத்து மாணவர்களுக்கும் 10-இலக்க EMIS எண் சரியாக உள்ளது.`}
            </div>
            <div style="font-size:0.70rem; color:#0f766e; font-weight:900; margin-top:4px;">Fix in Result Analysis ❯</div>
          </div>

          <div onclick="switchSchoolTab('midTerm')" style="cursor:pointer; border-radius:9px; padding:10px 12px; ${finalCardStyle} transition:transform 0.12s;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
              <span style="font-size:0.80rem; font-weight:900; color:#0f294a;">✅ Final Submit Status</span>
              <span style="font-size:0.72rem; font-weight:900; color:${pendingFinalList.length > 0 ? "#1d4ed8" : "#15803d"};">${pendingFinalList.length > 0 ? pendingFinalList.length + " Pending" : "✅ Up to Date"}</span>
            </div>
            <div style="font-size:0.75rem; color:#334155; font-weight:700;">
              ${pendingFinalList.length > 0
                ? `நிலுவை: <strong>${escH(pendingFinalList.slice(0, 3).join(", "))}${pendingFinalList.length > 3 ? " +" + (pendingFinalList.length - 3) : ""}</strong>`
                : (submittedFinalCount > 0 ? `${submittedFinalCount} தேர்வு(கள்) Final Submit செய்யப்பட்டுவிட்டன.` : `மதிப்பெண் பதிவு தொடங்கியதும் இங்கு நிலை காட்டப்படும்.`)}
            </div>
            <div style="font-size:0.70rem; color:#1d4ed8; font-weight:900; margin-top:4px;">Open Result Analysis ❯</div>
          </div>
        </div>
      </div>`;
  };

  // =========================================================================
  // FEATURE 2: R7 — EXAM-TO-EXAM TREND & FOCUS-GROUP TRACKER (SLOW LEARNERS)
  // =========================================================================
  window._r7SecFilterV1088 = "ALL";
  window._r7CatFilterV1088 = "ALL";

  function buildTrendFocusDatasetV1088(uNo, stdStr) {
    const terms = (typeof ORDERED_EXAM_TERM_KEYS !== "undefined" && Array.isArray(ORDERED_EXAM_TERM_KEYS)) ? ORDERED_EXAM_TERM_KEYS : [];
    const examSummaries = [];
    const stuMap = new Map();
    const sectionsSet = new Set();

    terms.forEach(tk => {
      try {
        const res = (typeof computeSchoolExamResultAnalysis === "function")
          ? computeSchoolExamResultAnalysis(uNo, tk, stdStr)
          : null;
        if (!res || !res.appeared || Number(res.appeared.t || 0) <= 0) return;
        const meta = (typeof EXAM_RESULT_TERMS_META !== "undefined" && EXAM_RESULT_TERMS_META[tk])
          ? EXAM_RESULT_TERMS_META[tk]
          : { shortEn: tk, labelTa: tk };
        const shortLbl = meta.shortEn || tk.replace(/^202[67]_/, "");
        examSummaries.push({
          tk,
          shortLbl,
          labelTa: meta.labelTa || shortLbl,
          appeared: Number(res.appeared.t || 0),
          passed: Number(res.passed.t || 0),
          failed: Number(res.failed.t || 0),
          passPctNum: Number(res.passPctNum || 0),
          passPctStr: res.passPctStr || (Number(res.passPctNum || 0).toFixed(1) + "%"),
          avgPct: Number(res.schoolAvgMark100 || 0),
          centums: Array.isArray(res.centumStudents) ? res.centumStudents.length : 0
        });

        const evList = Array.isArray(res.evaluatedStudents) ? res.evaluatedStudents : [];
        evList.forEach(es => {
          if (!es || !es.appeared) return;
          const sec = String(es.section || "A").trim().toUpperCase();
          sectionsSet.add(sec);
          const em = String(es.emisId || "").replace(/\D/g, "").trim();
          const key = /^\d{10}$/.test(em)
            ? ("EMIS:" + em)
            : ("NM:" + sec + "|" + String(es.nameEn || es.nameTa || es.rollNo || "").trim().toUpperCase());
          if (!stuMap.has(key)) {
            stuMap.set(key, {
              key,
              emisId: em,
              rollNo: es.rollNo || "-",
              section: sec,
              nameTa: es.nameTa || es.nameEn || "-",
              nameEn: es.nameEn || "",
              history: []
            });
          }
          const entry = stuMap.get(key);
          const maxTot = stdStr === "12" ? 600 : 500;
          const tot = Number(es.total || 0);
          const pct = maxTot > 0 ? (tot / maxTot) * 100 : 0;
          const fSubs = Array.isArray(es.failedSubjects)
            ? es.failedSubjects.map(x => (typeof x === "string" ? x : (x.labelEn || x.labelTa || x.key || "")))
            : [];
          const fCnt = Number(es.failedCount != null ? es.failedCount : fSubs.length);
          entry.history.push({
            tk,
            shortLbl,
            total: tot,
            pct,
            passed: Boolean(es.passed),
            failedCount: fCnt,
            failedSubs: fSubs
          });
        });
      } catch (_err) {}
    });

    const focusStudents = [];
    stuMap.forEach(stu => {
      if (stu.history.length === 0) return;
      const latest = stu.history[stu.history.length - 1];
      const prev = stu.history.length >= 2 ? stu.history[stu.history.length - 2] : null;
      const failExamCount = stu.history.filter(h => !h.passed).length;
      const deltaTotal = prev ? (latest.total - prev.total) : null;

      let category = null;
      if (failExamCount >= 2 || (!latest.passed && latest.failedCount >= 2)) {
        category = "HIGH_FOCUS"; // Repeatedly Failed / 2+ Subjects Fail
      } else if ((!latest.passed && latest.failedCount === 1) || (latest.passed && latest.pct >= 35 && latest.pct <= 45)) {
        category = "BORDERLINE"; // 1-Subject Fail or 35-45% Borderline Pass
      }
      if (category) {
        focusStudents.push(Object.assign({}, stu, {
          latest,
          prev,
          failExamCount,
          deltaTotal,
          category
        }));
      }
    });

    // Sort: High-Focus first, then highest failedCount, then lowest latest total
    focusStudents.sort((a, b) => {
      if (a.category !== b.category) return a.category === "HIGH_FOCUS" ? -1 : 1;
      if (b.latest.failedCount !== a.latest.failedCount) return b.latest.failedCount - a.latest.failedCount;
      return a.latest.total - b.latest.total;
    });

    return {
      examSummaries,
      focusStudents,
      sections: Array.from(sectionsSet).sort()
    };
  }

  window.exportR7FocusCsvV1088 = function() {
    if (!activeSchoolSession || !activeSchoolSession.uNo) return;
    const uNo = String(activeSchoolSession.uNo).trim();
    const stdStr = String(_activeResultAnalysisStd || "10");
    const ds = buildTrendFocusDatasetV1088(uNo, stdStr);
    const list = ds.focusStudents.filter(st =>
      (window._r7SecFilterV1088 === "ALL" || st.section === window._r7SecFilterV1088) &&
      (window._r7CatFilterV1088 === "ALL" || st.category === window._r7CatFilterV1088)
    );
    const hdr = ["S.No", "Section", "Roll No", "EMIS ID", "Student Name", "Category", "Exam Progression", "Delta", "Weak Subjects (Latest)"];
    const rows = [hdr.join(",")];
    list.forEach((st, i) => {
      const prog = st.history.map(h => `${h.shortLbl}:${h.total}(${h.passed ? "P" : "F" + h.failedCount})`).join(" -> ");
      const catLbl = st.category === "HIGH_FOCUS" ? "High-Priority Focus" : "Borderline";
      const dStr = st.deltaTotal == null ? "-" : ((st.deltaTotal >= 0 ? "+" : "") + st.deltaTotal);
      const vals = [i + 1, st.section, st.rollNo, st.emisId || "-", st.nameEn || st.nameTa, catLbl, prog, dStr, st.latest.failedSubs.join("; ") || "-"];
      rows.push(vals.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `R7_FocusGroup_${uNo}_${stdStr}th.csv`;
    a.click();
  };

  window.renderTrendFocusPaneV1088 = function() {
    const pane = document.getElementById("mtSubPaneTrendFocusV1088");
    const btn = document.getElementById("mtSubBtnTrendFocusV1088");
    if (!pane) return;

    const isTrendActive = (typeof _activeMidTermMainSection !== "undefined" && _activeMidTermMainSection === "REPORTS" &&
                           typeof _activeMarkEntrySubView !== "undefined" && _activeMarkEntrySubView === "TREND_FOCUS");

    if (btn) {
      btn.style.background = isTrendActive ? "#0284c7" : "";
      btn.style.color = isTrendActive ? "#ffffff" : "#0369a1";
    }
    if (!isTrendActive) {
      pane.style.display = "none";
      return;
    }

    // Hide sibling report panes cleanly
    ["mtSubPaneStuMarks", "mtSubPaneForm1_1", "mtSubPaneForm1_2", "mtSubPaneReview", "mtSubPaneFailedList", "mtSubPaneProgress", "mtSubPaneClassMarkReg"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.style.display = "none";
    });
    pane.style.display = "block";

    if (!activeSchoolSession || !activeSchoolSession.uNo) return;
    const uNo = String(activeSchoolSession.uNo).trim();
    const stdStr = String(_activeResultAnalysisStd || "10");
    const schName = activeSchoolSession.nameEn || activeSchoolSession.nameTa || ("School " + uNo);
    const ds = buildTrendFocusDatasetV1088(uNo, stdStr);

    if (ds.examSummaries.length === 0) {
      pane.innerHTML = `<div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:12px;padding:24px;text-align:center;color:#475569;font-weight:800;">
        📊 ${stdStr}-ஆம் வகுப்பிற்கு இன்னும் எந்தத் தேர்விலும் மதிப்பெண்கள் பதிவு செய்யப்படவில்லை (No exam marks recorded yet for ${stdStr}th).
      </div>`;
      return;
    }

    // Part A: Exam-to-Exam Trend Rows
    const trendRowsHtml = ds.examSummaries.map((ex, i) => {
      const prev = i > 0 ? ds.examSummaries[i - 1] : null;
      const diff = prev ? (ex.passPctNum - prev.passPctNum) : null;
      const diffHtml = diff == null
        ? `<span style="color:#64748b;">Baseline</span>`
        : (diff > 0.05
            ? `<span style="color:#15803d;font-weight:900;">+${diff.toFixed(1)}% ▲</span>`
            : (diff < -0.05
                ? `<span style="color:#dc2626;font-weight:900;">${diff.toFixed(1)}% ▼</span>`
                : `<span style="color:#475569;font-weight:800;">0.0% ➖</span>`));
      const barColor = ex.passPctNum >= 85 ? "#16a34a" : (ex.passPctNum >= 60 ? "#0284c7" : "#dc2626");
      return `<tr>
        <td style="font-weight:900;color:#0f294a;">${i + 1}. ${escH(ex.labelTa)} <span style="font-size:0.72rem;color:#475569;">(${escH(ex.shortLbl)})</span></td>
        <td style="text-align:center;font-weight:800;">${ex.appeared}</td>
        <td style="text-align:center;font-weight:900;color:#15803d;">${ex.passed}</td>
        <td style="text-align:center;font-weight:900;color:#dc2626;">${ex.failed}</td>
        <td style="min-width:155px;">
          <div style="display:flex;align-items:center;gap:8px;">
            <div style="flex:1;height:10px;background:#e2e8f0;border-radius:99px;overflow:hidden;">
              <div style="width:${Math.min(100, Math.max(0, ex.passPctNum))}%;height:100%;background:${barColor};border-radius:99px;"></div>
            </div>
            <span style="font-weight:900;color:#0f294a;min-width:44px;text-align:right;">${escH(ex.passPctStr)}</span>
          </div>
        </td>
        <td style="text-align:center;">${diffHtml}</td>
        <td style="text-align:center;font-weight:800;color:#4c1d95;">${ex.avgPct.toFixed(1)}%</td>
        <td style="text-align:center;font-weight:900;color:#b45309;">${ex.centums}</td>
      </tr>`;
    }).join("");

    // Part B: Filtered Focus Group Students
    const highCnt = ds.focusStudents.filter(x => x.category === "HIGH_FOCUS").length;
    const bordCnt = ds.focusStudents.filter(x => x.category === "BORDERLINE").length;
    const filteredFocus = ds.focusStudents.filter(st =>
      (window._r7SecFilterV1088 === "ALL" || st.section === window._r7SecFilterV1088) &&
      (window._r7CatFilterV1088 === "ALL" || st.category === window._r7CatFilterV1088)
    );

    const secOpts = [`<option value="ALL">All Sections (${ds.focusStudents.length})</option>`]
      .concat(ds.sections.map(sec => `<option value="${escH(sec)}" ${window._r7SecFilterV1088 === sec ? "selected" : ""}>Sec ${escH(sec)}</option>`)).join("");

    const focusRowsHtml = filteredFocus.length === 0
      ? `<tr><td colspan="7" style="text-align:center;padding:18px;color:#15803d;font-weight:900;">🎉 இந்த வடிகட்டலில் மெதுவாகக் கற்கும் / விளிம்புநிலை மாணவர்கள் யாரும் இல்லை!</td></tr>`
      : filteredFocus.map((st, idx) => {
          const progChips = st.history.map(h => {
            const bg = h.passed ? "#dcfce7" : "#fee2e2";
            const fg = h.passed ? "#166534" : "#991b1b";
            return `<span style="display:inline-block;background:${bg};color:${fg};padding:2px 6px;border-radius:6px;font-size:0.71rem;font-weight:900;margin:1px 2px;">${escH(h.shortLbl)}: ${h.total}${h.passed ? "" : " (F" + h.failedCount + ")"}</span>`;
          }).join(" → ");
          const dHtml = st.deltaTotal == null
            ? `<span style="color:#64748b;">—</span>`
            : (st.deltaTotal > 0
                ? `<span style="color:#15803d;font-weight:900;">+${st.deltaTotal} ▲</span>`
                : (st.deltaTotal < 0
                    ? `<span style="color:#dc2626;font-weight:900;">${st.deltaTotal} ▼</span>`
                    : `<span style="color:#475569;font-weight:800;">0 ➖</span>`));
          const catBadge = st.category === "HIGH_FOCUS"
            ? `<span style="background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;padding:2px 7px;border-radius:99px;font-size:0.69rem;font-weight:900;">🔴 High Focus</span>`
            : `<span style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:2px 7px;border-radius:99px;font-size:0.69rem;font-weight:900;">🟠 Borderline</span>`;
          return `<tr>
            <td style="text-align:center;font-weight:800;">${idx + 1}</td>
            <td style="text-align:center;font-weight:900;">${escH(st.section)}</td>
            <td style="text-align:center;font-weight:800;">${escH(st.rollNo)}</td>
            <td>
              <div style="font-weight:900;color:#0f294a;font-size:0.80rem;">${escH(st.nameTa)}</div>
              <div style="font-size:0.69rem;color:#1d4ed8;font-weight:700;">${escH(st.nameEn)} ${st.emisId ? "• " + escH(st.emisId) : ""}</div>
            </td>
            <td style="text-align:center;">${catBadge}</td>
            <td>${progChips} <span style="margin-left:4px;">${dHtml}</span></td>
            <td style="font-size:0.74rem;font-weight:800;color:#b91c1c;">${escH(st.latest.failedSubs.join(", ") || "Borderline Pass (" + st.latest.pct.toFixed(0) + "%)")}</td>
          </tr>`;
        }).join("");

    pane.innerHTML = `
      <div style="background:#ffffff;border:1.5px solid #bae6fd;border-radius:12px;padding:14px 16px;margin-bottom:14px;box-shadow:0 3px 10px rgba(2,132,199,0.08);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <div style="font-size:1.0rem;font-weight:900;color:#0f294a;">📈 R7 — தேர்வு-க்கு-தேர்வு முன்னேற்றம் &amp; மெதுவாகக் கற்கும் மாணவர் பட்டியல் (${escH(stdStr)}<sup style="font-size:0.65em;font-weight:800;">th</sup>)</div>
            <div style="font-size:0.76rem;color:#475569;font-weight:700;">${escH(uNo)} — ${escH(schName)} • Exam-to-Exam Pass % Trend &amp; Focus-Group Tracker</div>
          </div>
          <div class="no-print" style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" onclick="window.exportR7FocusCsvV1088()" style="background:#f0fdf4;color:#15803d;border-color:#86efac;font-weight:900;">📥 Export Excel (.csv)</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.print()" style="background:#0284c7;border-color:#0369a1;font-weight:900;">🖨️ Print A4</button>
          </div>
        </div>

        <div style="overflow-x:auto;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:16px;">
          <table class="data-table" style="margin:0;width:100%;font-size:0.80rem;">
            <thead>
              <tr style="background:#0f294a;color:#fff;">
                <th style="text-align:left;">தேர்வு (Exam)</th>
                <th style="text-align:center;">எழுதியோர் (App)</th>
                <th style="text-align:center;">தேர்ச்சி (Pass)</th>
                <th style="text-align:center;">தோல்வி (Fail)</th>
                <th style="text-align:left;">தேர்ச்சி % (Pass % Trend)</th>
                <th style="text-align:center;">மாற்றம் (Δ)</th>
                <th style="text-align:center;">சராசரி (Avg %)</th>
                <th style="text-align:center;">Centum</th>
              </tr>
            </thead>
            <tbody>${trendRowsHtml}</tbody>
          </table>
        </div>

        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.90rem;font-weight:900;color:#991b1b;">🎯 Focus-Group &amp; Slow Learners (${filteredFocus.length})</span>
            <span style="background:#fee2e2;color:#b91c1c;padding:2px 8px;border-radius:99px;font-size:0.72rem;font-weight:900;">🔴 High Focus: ${highCnt}</span>
            <span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:99px;font-size:0.72rem;font-weight:900;">🟠 Borderline: ${bordCnt}</span>
          </div>
          <div class="no-print" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <select class="form-control" style="width:auto;height:30px;font-size:0.76rem;font-weight:800;padding:2px 8px;" onchange="window._r7SecFilterV1088=this.value; window.renderTrendFocusPaneV1088();">
              ${secOpts}
            </select>
            <select class="form-control" style="width:auto;height:30px;font-size:0.76rem;font-weight:800;padding:2px 8px;" onchange="window._r7CatFilterV1088=this.value; window.renderTrendFocusPaneV1088();">
              <option value="ALL" ${window._r7CatFilterV1088 === "ALL" ? "selected" : ""}>All Focus (${ds.focusStudents.length})</option>
              <option value="HIGH_FOCUS" ${window._r7CatFilterV1088 === "HIGH_FOCUS" ? "selected" : ""}>🔴 High-Priority Focus (${highCnt})</option>
              <option value="BORDERLINE" ${window._r7CatFilterV1088 === "BORDERLINE" ? "selected" : ""}>🟠 Borderline Only (${bordCnt})</option>
            </select>
          </div>
        </div>

        <div style="overflow-x:auto;border:1px solid #fecaca;border-radius:8px;">
          <table class="data-table" style="margin:0;width:100%;font-size:0.79rem;">
            <thead>
              <tr style="background:#7f1d1d;color:#fff;">
                <th style="width:36px;text-align:center;">#</th>
                <th style="width:48px;text-align:center;">Sec</th>
                <th style="width:66px;text-align:center;">Roll No</th>
                <th style="text-align:left;">மாணவர் பெயர் (Student Name)</th>
                <th style="width:105px;text-align:center;">பிரிவு (Level)</th>
                <th style="text-align:left;">தேர்வு முன்னேற்றம் (Exam Progression &amp; Δ)</th>
                <th style="text-align:left;">கவனம் தேவைப்படும் பாடங்கள் (Weak Subjects)</th>
              </tr>
            </thead>
            <tbody>${focusRowsHtml}</tbody>
          </table>
        </div>
      </div>`;
  };

  // Register R7 via v10.84 unified hook registry (ZERO extra wrappers on renderSchoolMidTermModule!)
  if (typeof window.registerPostRaRenderHookV1084 === "function") {
    window.registerPostRaRenderHookV1084("trendFocusV1088", window.renderTrendFocusPaneV1088);
  }
})();
;

// --- [Extracted Script Block #78] ---
// === CEOSVG v11.14: Class Master Student Roster Table & Cross-Exam Data Audit ===
(function() {
  if (window.__ceosvgCmRosterV1089Loaded) return;
  window.__ceosvgCmRosterV1089Loaded = true;

  window._cmRosterScopeV1089 = "SEC"; // "SEC" | "ALL"
  window._cmRosterFilterV1089 = "ALL"; // "ALL" | "ISSUES"
  window._cmRosterSearchV1089 = "";

  function escH(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  }
  function normName(s) {
    return String(s || "").trim().toUpperCase().replace(/\s+/g, " ");
  }
  function normEmis(s) {
    return String(s || "").replace(/\D/g, "").trim();
  }
  function normDob(s) {
    return String(s || "").trim();
  }
  function fmtGender(g) {
    const u = String(g || "").trim().toUpperCase();
    if (!u) return "";
    if (u.startsWith("M") || u === "B" || u.includes("ஆண்") || u === "BOYS") return "Male";
    if (u.startsWith("F") || u === "G" || u.includes("பெண்") || u === "GIRLS") return "Female";
    return String(g).trim();
  }
  function fmtMedium(st, secObj) {
    const raw = String((st && st.medium) || (secObj && secObj.medium) || "").trim().toUpperCase();
    if (!raw) return "-";
    if (raw.startsWith("T")) return "TM";
    if (raw.startsWith("E")) return "EM";
    return raw;
  }

  function buildClassMasterAuditRowsV1089(uNo, stdStr) {
    const is12 = String(stdStr) === "12";
    const store = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : {};
    const terms = (typeof ORDERED_EXAM_TERM_KEYS !== "undefined" && Array.isArray(ORDERED_EXAM_TERM_KEYS)) ? ORDERED_EXAM_TERM_KEYS : [];
    const activeTermKey = (typeof _activeMidTermTermKey !== "undefined" && _activeMidTermTermKey) ? _activeMidTermTermKey : "2026_QUARTERLY";
    const curRec = (typeof getSchoolMidTermRecord === "function") ? getSchoolMidTermRecord(uNo, activeTermKey, stdStr) : null;
    const secMap = new Map();
    if (curRec && Array.isArray(curRec.sections)) {
      curRec.sections.forEach(sec => {
        if (sec && sec.secId) secMap.set(String(sec.secId).trim().toUpperCase(), sec);
      });
    }

    // Collect all active exam terms that have at least 1 student for this school & class
    const activeExams = [];
    terms.forEach(tk => {
      const storeTk = is12 ? (tk + "__STD12") : tk;
      const r = store && store[storeTk] && store[storeTk][uNo];
      if (r && Array.isArray(r.students) && r.students.length > 0) {
        const meta = (typeof EXAM_RESULT_TERMS_META !== "undefined" && EXAM_RESULT_TERMS_META[tk])
          ? EXAM_RESULT_TERMS_META[tk]
          : { shortEn: tk };
        activeExams.push({
          tk,
          shortLbl: meta.shortEn || tk.replace(/^202[67]_/, ""),
          students: r.students
        });
      }
    });

    // Build unified student roster keyed by 10-digit EMIS ID (or normalized section+name fallback)
    const rosterMap = new Map();
    const emisCountCurSec = new Map();
    const rollCountCurSec = new Map();

    // Seed from current record first so primary Roll No / Name / Section reflect active record
    const seedList = (curRec && Array.isArray(curRec.students)) ? curRec.students : [];
    seedList.forEach(st => {
      if (!st) return;
      const em = normEmis(st.emisId);
      const sec = String(st.section || "A").trim().toUpperCase();
      const nEn = normName(st.nameEn || st.nameTa || st.name || "");
      const key = /^\d{10}$/.test(em) ? ("EMIS:" + em) : ("NM:" + sec + "|" + nEn + "|" + String(st.rollNo || "").trim());
      if (/^\d{10}$/.test(em)) emisCountCurSec.set(em, (emisCountCurSec.get(em) || 0) + 1);
      const rNo = String(st.rollNo || "").trim();
      if (rNo) {
        const rk = sec + "|" + rNo;
        rollCountCurSec.set(rk, (rollCountCurSec.get(rk) || 0) + 1);
      }
      if (!rosterMap.has(key)) {
        rosterMap.set(key, {
          key,
          classLabel: String(stdStr),
          section: sec,
          medium: fmtMedium(st, secMap.get(sec)),
          rollNo: rNo,
          emisId: em,
          nameTa: String(st.nameTa || "").trim(),
          nameEn: String(st.nameEn || st.name || "").trim(),
          gender: fmtGender(st.gender),
          dob: normDob(st.dob),
          inExams: new Map() // tk -> { rollNo, name, section }
        });
      }
    });

    // Also scan ALL active exams to record per-exam Roll No, Name, Section, and include any student present in sibling exams
    activeExams.forEach(ex => {
      ex.students.forEach(st => {
        if (!st) return;
        const em = normEmis(st.emisId);
        const sec = String(st.section || "A").trim().toUpperCase();
        const nEn = normName(st.nameEn || st.nameTa || st.name || "");
        let key = /^\d{10}$/.test(em) ? ("EMIS:" + em) : ("NM:" + sec + "|" + nEn + "|" + String(st.rollNo || "").trim());
        // If not found by exact fallback key, try matching by section + name
        if (!rosterMap.has(key) && !/^\d{10}$/.test(em) && nEn) {
          for (const [k, v] of rosterMap.entries()) {
            if (v.section === sec && normName(v.nameEn || v.nameTa) === nEn) {
              key = k;
              break;
            }
          }
        }
        if (!rosterMap.has(key)) {
          rosterMap.set(key, {
            key,
            classLabel: String(stdStr),
            section: sec,
            medium: fmtMedium(st, secMap.get(sec)),
            rollNo: String(st.rollNo || "").trim(),
            emisId: em,
            nameTa: String(st.nameTa || "").trim(),
            nameEn: String(st.nameEn || st.name || "").trim(),
            gender: fmtGender(st.gender),
            dob: normDob(st.dob),
            inExams: new Map()
          });
        }
        const row = rosterMap.get(key);
        if (!row.dob && normDob(st.dob)) row.dob = normDob(st.dob);
        if (!row.gender && fmtGender(st.gender)) row.gender = fmtGender(st.gender);
        if (row.medium === "-" && fmtMedium(st, secMap.get(sec)) !== "-") row.medium = fmtMedium(st, secMap.get(sec));
        row.inExams.set(ex.tk, {
          shortLbl: ex.shortLbl,
          rollNo: String(st.rollNo || "").trim(),
          name: String(st.nameEn || st.nameTa || st.name || "").trim(),
          section: sec
        });
      });
    });

    // Compute Remarks (Audit Findings) for every student
    const rows = Array.from(rosterMap.values()).map(row => {
      const remarks = []; // { type: 'ROLL'|'NAME'|'MISSING_EXAM'|'DATA', badgeHtml, plainText }

      // 1. Different Roll No across exams
      const rollSet = new Map();
      row.inExams.forEach(info => {
        if (info.rollNo) {
          if (!rollSet.has(info.rollNo)) rollSet.set(info.rollNo, []);
          rollSet.get(info.rollNo).push(info.shortLbl);
        }
      });
      if (rollSet.size > 1) {
        const detail = Array.from(rollSet.entries()).map(([rn, exs]) => `${rn} (${exs.join(",")})`).join(" ≠ ");
        remarks.push({
          type: "ROLL",
          plainText: `Roll No வேறுபாடு: ${detail}`,
          badgeHtml: `<span style="display:inline-block;background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;border-radius:5px;padding:1px 6px;font-size:0.70rem;font-weight:900;margin:1px 2px;">🔴 Roll No வேறுபாடு: ${escH(detail)}</span>`
        });
      }

      // 2. Different Name across exams
      const nameSet = new Map();
      row.inExams.forEach(info => {
        const nn = normName(info.name);
        if (nn) {
          if (!nameSet.has(nn)) nameSet.set(nn, { raw: info.name, exs: [] });
          nameSet.get(nn).exs.push(info.shortLbl);
        }
      });
      if (nameSet.size > 1) {
        const detail = Array.from(nameSet.values()).map(v => `"${v.raw}" (${v.exs.join(",")})`).join(" ≠ ");
        remarks.push({
          type: "NAME",
          plainText: `பெயர் வேறுபாடு: ${detail}`,
          badgeHtml: `<span style="display:inline-block;background:#f3e8ff;color:#6b21a8;border:1px solid #d8b4fe;border-radius:5px;padding:1px 6px;font-size:0.70rem;font-weight:900;margin:1px 2px;">🟣 பெயர் வேறுபாடு: ${escH(detail)}</span>`
        });
      }

      // 3. Different Section across exams
      const secSet = new Map();
      row.inExams.forEach(info => {
        if (info.section) {
          if (!secSet.has(info.section)) secSet.set(info.section, []);
          secSet.get(info.section).push(info.shortLbl);
        }
      });
      if (secSet.size > 1) {
        const detail = Array.from(secSet.entries()).map(([sc, exs]) => `Sec ${sc} (${exs.join(",")})`).join(" ≠ ");
        remarks.push({
          type: "DATA",
          plainText: `பிரிவு வேறுபாடு: ${detail}`,
          badgeHtml: `<span style="display:inline-block;background:#e0f2fe;color:#0369a1;border:1px solid #7dd3fc;border-radius:5px;padding:1px 6px;font-size:0.70rem;font-weight:900;margin:1px 2px;">🔵 பிரிவு வேறுபாடு: ${escH(detail)}</span>`
        });
      }

      // 4. Missing in active exams
      if (activeExams.length > 1) {
        const missingExs = activeExams.filter(ex => !row.inExams.has(ex.tk)).map(ex => ex.shortLbl);
        if (missingExs.length > 0) {
          remarks.push({
            type: "MISSING_EXAM",
            plainText: `பெயர் இல்லை (Missing in): ${missingExs.join(", ")}`,
            badgeHtml: `<span style="display:inline-block;background:#ffedd5;color:#c2410c;border:1px solid #fdba74;border-radius:5px;padding:1px 6px;font-size:0.70rem;font-weight:900;margin:1px 2px;">🟠 பெயர் இல்லை: ${escH(missingExs.join(", "))}</span>`
          });
        }
      }

      // 5. Other Missing / Duplicate Fields to Fix
      const fixItems = [];
      if (!/^\d{10}$/.test(row.emisId)) fixItems.push("EMIS ID (10-digit) இல்லை");
      if (!row.rollNo) fixItems.push("Roll No இல்லை");
      if (!row.gender) fixItems.push("Gender இல்லை");
      if (!row.dob) fixItems.push("DOB இல்லை");
      if (row.medium === "-") fixItems.push("Medium இல்லை");
      if (row.emisId && (emisCountCurSec.get(row.emisId) || 0) > 1) fixItems.push("Duplicate EMIS ID");
      if (row.rollNo && (rollCountCurSec.get(row.section + "|" + row.rollNo) || 0) > 1) fixItems.push("Duplicate Roll No");
      if (fixItems.length > 0) {
        remarks.push({
          type: "DATA",
          plainText: `திருத்தம் தேவை: ${fixItems.join(", ")}`,
          badgeHtml: `<span style="display:inline-block;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;border-radius:5px;padding:1px 6px;font-size:0.70rem;font-weight:900;margin:1px 2px;">🟡 திருத்தம்: ${escH(fixItems.join(", "))}</span>`
        });
      }

      row.remarks = remarks;
      row.hasIssues = remarks.length > 0;
      return row;
    });

    // Sort by Section, then Roll No numeric, then Name
    rows.sort((a, b) => {
      if (a.section !== b.section) return a.section.localeCompare(b.section);
      const ra = parseInt(a.rollNo, 10), rb = parseInt(b.rollNo, 10);
      if (!isNaN(ra) && !isNaN(rb) && ra !== rb) return ra - rb;
      return (a.nameEn || a.nameTa).localeCompare(b.nameEn || b.nameTa);
    });

    return { rows, activeExams };
  }

  window.exportCmRosterAuditCsvV1089 = function() {
    if (!activeSchoolSession || !activeSchoolSession.uNo) return;
    const uNo = String(activeSchoolSession.uNo).trim();
    const stdStr = String(_activeResultAnalysisStd || "10");
    const selSec = String(_raSelectedSecId || "").trim().toUpperCase();
    const { rows } = buildClassMasterAuditRowsV1089(uNo, stdStr);
    const list = rows.filter(r => {
      if (window._cmRosterScopeV1089 === "SEC" && selSec && r.section !== selSec) return false;
      if (window._cmRosterFilterV1089 === "ISSUES" && !r.hasIssues) return false;
      return true;
    });
    const hdr = ["S.No.", "Class", "Section", "Medium", "Roll No", "EMIS ID", "Name (Tamil)", "Name (English)", "Gender", "Date Of Birth", "Remarks (குறிப்பு)"];
    const csvRows = [hdr.join(",")];
    list.forEach((r, i) => {
      const remTxt = r.hasIssues ? r.remarks.map(x => x.plainText).join(" | ") : "All OK";
      const vals = [i + 1, r.classLabel, r.section, r.medium, r.rollNo || "-", r.emisId || "-", r.nameTa || "-", r.nameEn || "-", r.gender || "-", r.dob || "-", remTxt];
      csvRows.push(vals.map(v => `"${String(v).replace(/"/g, '""')}"`).join(","));
    });
    const blob = new Blob(["\uFEFF" + csvRows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ClassMaster_StudentList_${uNo}_${stdStr}th_${window._cmRosterScopeV1089 === "ALL" ? "ALL" : ("Sec" + selSec)}.csv`;
    a.click();
  };

  window.renderClassMasterStudentAuditRosterV1089 = function(calc) {
    const pane = document.getElementById("mtSubPaneClassStudents");
    if (!pane) return;
    if (!activeSchoolSession || !activeSchoolSession.uNo) {
      pane.innerHTML = "";
      return;
    }
    const uNo = String(activeSchoolSession.uNo).trim();
    const stdStr = String(_activeResultAnalysisStd || "10");
    const selSec = String(_raSelectedSecId || "").trim().toUpperCase();
    const { rows, activeExams } = buildClassMasterAuditRowsV1089(uNo, stdStr);

    const scopedRows = (window._cmRosterScopeV1089 === "SEC" && selSec)
      ? rows.filter(r => r.section === selSec)
      : rows;

    const issueCnt = scopedRows.filter(r => r.hasIssues).length;
    const okCnt = scopedRows.length - issueCnt;
    const q = String(window._cmRosterSearchV1089 || "").trim().toLowerCase();

    const visibleRows = scopedRows.filter(r => {
      if (window._cmRosterFilterV1089 === "ISSUES" && !r.hasIssues) return false;
      if (q) {
        const hay = `${r.rollNo} ${r.emisId} ${r.nameTa} ${r.nameEn} ${r.section} ${r.dob}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const examNamesStr = activeExams.map(e => e.shortLbl).join(", ") || "None";

    const tbodyHtml = visibleRows.length === 0
      ? `<tr><td colspan="10" style="text-align:center;padding:18px;color:#475569;font-weight:800;">பொருந்தும் மாணவர்கள் இல்லை (No matching students).</td></tr>`
      : visibleRows.map((r, i) => {
          const remHtml = r.hasIssues
            ? r.remarks.map(x => x.badgeHtml).join(" ")
            : `<span style="background:#dcfce7;color:#166534;border:1px solid #86efac;border-radius:5px;padding:1px 7px;font-size:0.70rem;font-weight:900;">✅ All OK</span>`;
          return `<tr style="${r.hasIssues ? "background:#fffdf5;" : ""}">
            <td style="text-align:center;font-weight:800;">${i + 1}</td>
            <td style="text-align:center;font-weight:900;font-size:0.96rem;color:#0f294a;">${escH(r.classLabel)}</td>
            <td style="text-align:center;font-weight:900;font-size:0.90rem;color:#0f766e;">${escH(r.section)}</td>
            <td style="text-align:center;font-weight:900;color:${r.medium === "TM" ? "#1d4ed8" : "#7c3aed"};">${escH(r.medium)}</td>
            <td style="text-align:center;font-weight:900;font-size:0.96rem;color:#0f294a;letter-spacing:0.3px;">${escH(r.rollNo || "-")}</td>
            <td style="text-align:center;font-weight:900;font-size:0.94rem;letter-spacing:0.4px;color:${/^\d{10}$/.test(r.emisId) ? "#0f766e" : "#dc2626"};">${r.emisId ? escH(r.emisId) : "Missing"}</td>
            <td>
              <div style="font-weight:900;color:#0f294a;font-size:0.80rem;">${escH(r.nameTa || r.nameEn || "-")}</div>
              ${r.nameEn && r.nameEn !== r.nameTa ? `<div style="font-size:0.70rem;color:#1d4ed8;font-weight:700;">${escH(r.nameEn)}</div>` : ""}
            </td>
            <td style="text-align:center;font-weight:800;color:${r.gender ? "#334155" : "#dc2626"};">${escH(r.gender || "-")}</td>
            <td style="text-align:center;font-weight:800;font-size:0.75rem;color:${r.dob ? "#334155" : "#dc2626"};white-space:nowrap;">${escH(r.dob || "-")}</td>
            <td style="min-width:220px;line-height:1.5;">${remHtml}</td>
          </tr>`;
        }).join("");

    pane.innerHTML = `
      <div style="background:#ffffff;border:1.5px solid #cbd5e1;border-radius:12px;padding:12px 14px;box-shadow:0 3px 10px rgba(15,41,74,0.06);">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <div>
            <div style="font-size:0.94rem;font-weight:900;color:#0f294a;">
              👥 Class Master மாணவர் பெயர்ப்பட்டியல் &amp; தேர்வு ஒப்பீட்டுத் தணிக்கை (Student Roster &amp; Cross-Exam Audit — ${escH(stdStr)}<sup style="font-size:0.65em;font-weight:800;">th</sup> ${window._cmRosterScopeV1089 === "SEC" && selSec ? "Sec " + escH(selSec) : "All Sections"})
            </div>
            <div style="font-size:0.73rem;color:#475569;font-weight:700;margin-top:2px;">
              🔍 ஒப்பீடு செய்யப்பட்ட தேர்வுகள் (Compared Exams): <strong>${escH(examNamesStr)}</strong> • மொத்தம்: <strong>${scopedRows.length}</strong> | ✅ All OK: <strong style="color:#15803d;">${okCnt}</strong> | ⚠️ திருத்தம் / வேறுபாடு: <strong style="color:#dc2626;">${issueCnt}</strong>
            </div>
          </div>
          <div class="no-print" style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <input type="search" value="${escH(window._cmRosterSearchV1089)}" placeholder="🔍 Search Name / Roll / EMIS..." oninput="window._cmRosterSearchV1089=this.value; window.renderClassMasterStudentAuditRosterV1089();" style="height:30px;padding:2px 9px;font-size:0.76rem;border:1.5px solid #cbd5e1;border-radius:7px;width:185px;">
            <select class="form-control" style="width:auto;height:30px;font-size:0.75rem;font-weight:800;padding:2px 8px;" onchange="window._cmRosterScopeV1089=this.value; window.renderClassMasterStudentAuditRosterV1089();">
              <option value="SEC" ${window._cmRosterScopeV1089 === "SEC" ? "selected" : ""}>Sec ${escH(selSec || "-")} Only</option>
              <option value="ALL" ${window._cmRosterScopeV1089 === "ALL" ? "selected" : ""}>All Sections (${rows.length})</option>
            </select>
            <select class="form-control" style="width:auto;height:30px;font-size:0.75rem;font-weight:800;padding:2px 8px;" onchange="window._cmRosterFilterV1089=this.value; window.renderClassMasterStudentAuditRosterV1089();">
              <option value="ALL" ${window._cmRosterFilterV1089 === "ALL" ? "selected" : ""}>All Students (${scopedRows.length})</option>
              <option value="ISSUES" ${window._cmRosterFilterV1089 === "ISSUES" ? "selected" : ""}>⚠️ Issues Only (${issueCnt})</option>
            </select>
            <button type="button" class="btn btn-outline btn-sm" onclick="window.exportCmRosterAuditCsvV1089()" style="background:#f0fdf4;color:#15803d;border-color:#86efac;font-weight:900;padding:4px 10px;font-size:0.74rem;">📥 Export Excel</button>
            <button type="button" class="btn btn-primary btn-sm" onclick="window.print()" style="background:#0f294a;border-color:#0f294a;font-weight:900;padding:4px 10px;font-size:0.74rem;">🖨️ Print A4</button>
          </div>
        </div>
        <div style="overflow-x:auto;max-height:560px;overflow-y:auto;border:1px solid #cbd5e1;border-radius:8px;">
          <table class="data-table" style="margin:0;width:100%;font-size:0.78rem;">
            <thead>
              <tr style="background:#0f294a;color:#fff;position:sticky;top:0;z-index:2;">
                <th style="width:42px;text-align:center;">S.No.</th>
                <th style="width:52px;text-align:center;">Class</th>
                <th style="width:56px;text-align:center;">Section</th>
                <th style="width:62px;text-align:center;">Medium</th>
                <th style="width:72px;text-align:center;">Roll No</th>
                <th style="width:98px;text-align:center;">EMIS ID</th>
                <th style="text-align:left;min-width:170px;">Name</th>
                <th style="width:68px;text-align:center;">Gender</th>
                <th style="width:88px;text-align:center;">Date Of Birth</th>
                <th style="text-align:left;min-width:220px;">குறிப்பு (Remarks / Audit)</th>
              </tr>
            </thead>
            <tbody>${tbodyHtml}</tbody>
          </table>
        </div>
      </div>`;
  };
})();
;

// --- [Extracted Script Block #79] ---
// === CEOSVG v11.14: Quick School Establishment Date & HSS Upgradation Edit Modal ===
window.openQuickSchoolEstDateEditModalV1090 = function() {
  const s = (typeof activeSchoolSession !== "undefined" && activeSchoolSession) ? activeSchoolSession : null;
  if (!s || !s.uNo) return;
  const uNo = String(s.uNo).trim();
  const extra = (typeof schoolExtraDataStore !== "undefined" && schoolExtraDataStore[uNo]) ? schoolExtraDataStore[uNo] : {};
  const isHss = (typeof isHigherSecondarySchool === "function") ? isHigherSecondarySchool(s) : (String(s.level || "").toUpperCase() === "HSS");
  const curEst = String(s.estDate || extra.estDate || "").trim();
  const curHssDate = String(s.hssUpgradedDate || extra.hssUpgradedDate || "").trim();
  const curHssGo = String(s.hssGoDetails || extra.hssGoDetails || "").trim();

  const old = document.getElementById("quickSchoolEstEditModalV1090");
  if (old) old.remove();

  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  const ov = document.createElement("div");
  ov.id = "quickSchoolEstEditModalV1090";
  ov.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.68);z-index:99999;display:flex;align-items:center;justify-content:center;padding:14px;";
  ov.innerHTML = `
    <div style="background:#fff;border-radius:12px;max-width:480px;width:100%;padding:18px 20px;box-shadow:0 20px 50px rgba(0,0,0,0.34);border-top:5px solid #db2777;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <div style="font-size:0.98rem;font-weight:900;color:#0f294a;">🏫 பள்ளித் தோற்றுவிக்கப்பட்ட நாள் &amp; தரம் உயர்வு விவரம் (Edit)</div>
        <button type="button" id="v1090EstCloseX" style="background:none;border:none;font-size:1.2rem;cursor:pointer;color:#64748b;font-weight:900;">✕</button>
      </div>
      <div style="margin-bottom:10px;">
        <label style="display:block;font-size:0.80rem;font-weight:800;color:#334155;margin-bottom:4px;">பள்ளித் தோற்றுவிக்கப்பட்ட நாள் (Establishment Date):</label>
        <input type="text" id="v1090EstDateInp" class="form-control" value="${esc(curEst)}" placeholder="எ.கா: 15.06.1965 / 1965" style="font-weight:800;">
      </div>
      ${isHss ? `
      <div style="margin-bottom:10px;">
        <label style="display:block;font-size:0.80rem;font-weight:800;color:#334155;margin-bottom:4px;">மேல்நிலைப்பள்ளியாக தரம் உயர்த்தப்பட்ட நாள் (HSS Upgraded Date):</label>
        <input type="text" id="v1090HssDateInp" class="form-control" value="${esc(curHssDate)}" placeholder="எ.கா: 01.07.1978" style="font-weight:800;">
      </div>
      <div style="margin-bottom:12px;">
        <label style="display:block;font-size:0.80rem;font-weight:800;color:#334155;margin-bottom:4px;">மேல்நிலை தரம் உயர்த்தப்பட்ட அரசாணை விவரம் (HSS G.O. Details):</label>
        <input type="text" id="v1090HssGoInp" class="form-control" value="${esc(curHssGo)}" placeholder="எ.கா: G.O. Ms. No. 123 / 1978" style="font-weight:800;">
      </div>` : ""}
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
        <button type="button" id="v1090EstCancelBtn" class="btn btn-outline btn-sm" style="font-weight:800;">Close</button>
        <button type="button" id="v1090EstSaveBtn" class="btn btn-success btn-sm" style="background:#15803d;border-color:#166534;font-weight:900;">💾 Save</button>
      </div>
    </div>`;
  document.body.appendChild(ov);

  const closeM = () => ov.remove();
  document.getElementById("v1090EstCloseX").onclick = closeM;
  document.getElementById("v1090EstCancelBtn").onclick = closeM;
  ov.onclick = (e) => { if (e.target === ov) closeM(); };

  document.getElementById("v1090EstSaveBtn").onclick = function() {
    const newEst = (document.getElementById("v1090EstDateInp")?.value || "").trim();
    const newHssDt = isHss ? (document.getElementById("v1090HssDateInp")?.value || "").trim() : curHssDate;
    const newHssGo = isHss ? (document.getElementById("v1090HssGoInp")?.value || "").trim() : curHssGo;

    // Update masterSchools, activeSchoolSession, schoolExtraDataStore & Profile form inputs
    const mSch = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools))
      ? masterSchools.find(m => String(m.uNo) === uNo)
      : null;
    [s, mSch].forEach(obj => {
      if (!obj) return;
      obj.estDate = newEst;
      if (isHss) { obj.hssUpgradedDate = newHssDt; obj.hssGoDetails = newHssGo; }
    });
    if (typeof schoolExtraDataStore !== "undefined") {
      if (!schoolExtraDataStore[uNo]) schoolExtraDataStore[uNo] = {};
      schoolExtraDataStore[uNo].estDate = newEst;
      if (isHss) {
        schoolExtraDataStore[uNo].hssUpgradedDate = newHssDt;
        schoolExtraDataStore[uNo].hssGoDetails = newHssGo;
      }
      schoolExtraDataStore[uNo].updatedAt = new Date().toISOString();
    }
    const fEst = document.getElementById("schFormEstDate"); if (fEst) fEst.value = newEst;
    const fHssD = document.getElementById("schFormHssUpgradedDate"); if (fHssD && isHss) fHssD.value = newHssDt;
    const fHssG = document.getElementById("schFormHssGoDetails"); if (fHssG && isHss) fHssG.value = newHssGo;

    if (typeof safeSetStorage === "function") {
      window._activeSyncTargetUNo = uNo;
      if (typeof masterSchools !== "undefined") safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
      window._activeSyncTargetUNo = uNo;
      if (typeof schoolExtraDataStore !== "undefined") safeSetStorage("CEOSVG_SCHOOL_EXTRA_V6", schoolExtraDataStore);
    }
    if (typeof pushCloudUpdate === "function" && typeof schoolExtraDataStore !== "undefined") {
      pushCloudUpdate("schoolExtra", schoolExtraDataStore, `School [${uNo}] updated Est. Date / HSS Upgradation details`, uNo);
    }
    closeM();
    if (typeof renderSchoolDashboard === "function") renderSchoolDashboard();
    if (typeof showToast === "function") showToast("✅ பள்ளித் தோற்றுவிக்கப்பட்ட நாள் விவரம் Cloudflare D1-இல் சேமிக்கப்பட்டது!", "#15803d", true);
  };
};
;

// --- [Extracted Script Block #80] ---
// === CEOSVG v11.14: Dynamic School Header Banner Controller ===
(function() {
  if (window.__ceosvgDynamicHeaderV1092Loaded) return;
  window.__ceosvgDynamicHeaderV1092Loaded = true;

  const DEFAULT_TA = "முதன்மைக் கல்வி அலுவலகம் – ஒருங்கிணைந்த பள்ளி தகவல் மேலாண்மை தளம்";
  const DEFAULT_EN = "CHIEF EDUCATIONAL OFFICE, SIVAGANGAI – INTEGRATED SCHOOL INFORMATION MANAGEMENT PORTAL";

  function escH(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
  }

  window.syncDynamicPortalHeaderV1092 = function(schObj) {
    const hdr = document.getElementById("mainPortalDynamicHeaderV1092");
    const taEl = document.getElementById("headerDynamicTitleTaV1092");
    const enEl = document.getElementById("headerDynamicTitleEnV1092");
    const pillsEl = document.getElementById("headerDynamicSchoolPillsV1092");
    if (!hdr || !taEl || !enEl || !pillsEl) return;

    if (schObj && schObj.uNo) {
      const nameTa = String(schObj.nameTa || schObj.nameEn || ("பள்ளி " + schObj.uNo)).trim();
      const nameEn = String(schObj.nameEn || schObj.nameTa || ("SCHOOL " + schObj.uNo)).trim();
      taEl.textContent = nameTa;
      enEl.textContent = nameEn.toUpperCase();
      const pills = [
        `<span class="header-school-pill-v1092 gold">🏫 U.NO: ${escH(schObj.uNo)}</span>`,
        schObj.udiseNo ? `<span class="header-school-pill-v1092">UDISE: ${escH(schObj.udiseNo)}</span>` : "",
        schObj.block ? `<span class="header-school-pill-v1092">📍 ${escH(schObj.block)}</span>` : "",
        schObj.mgmt1 ? `<span class="header-school-pill-v1092">${escH(schObj.mgmt1)}${schObj.level ? " • " + escH(schObj.level) : ""}</span>` : ""
      ].filter(Boolean);
      pillsEl.innerHTML = "";
      pillsEl.style.display = "none";
      hdr.classList.add("school-dynamic-active");
    } else {
      taEl.textContent = DEFAULT_TA;
      enEl.textContent = DEFAULT_EN;
      pillsEl.innerHTML = "";
      pillsEl.style.display = "none";
      hdr.classList.remove("school-dynamic-active");
    }
  };

  // Reset dynamic header cleanly on logout or returning to Admin Dashboard
  ["logoutSchool", "logoutAdmin", "returnToAdminFromSchool", "openAdminPortal"].forEach(function(fnName) {
    if (typeof window[fnName] === "function" && !window[fnName].__v1092DynHdrWrapped) {
      const orig = window[fnName];
      window[fnName] = function() {
        const res = orig.apply(this, arguments);
        try {
          if (typeof activeSchoolSession === "undefined" || !activeSchoolSession) {
            window.syncDynamicPortalHeaderV1092(null);
          }
        } catch (_e) {}
        return res;
      };
      window[fnName].__v1092DynHdrWrapped = true;
    }
  });
})();
;

// --- [Extracted Script Block #81] ---
// === CEOSVG v11.14: Built-in Web App (PWA) Hard Refresh Button ===
window.portalHardRefreshAppV1097 = async function() {
  if (window._raHasUnsavedCloudChangesV1082) {
    if (!confirm("சேமிக்கப்படாத மாற்றங்கள் உள்ளன. அவற்றைச் சேமிக்காமல் பக்கத்தைப் புதுப்பிக்கவா? (Discard unsaved changes & Refresh?)")) return;
    window._raHasUnsavedCloudChangesV1082 = false;
  }
  try {
    if (typeof showToast === "function") showToast("🔄 புதிய பதிப்பு & தரவு புதுப்பிக்கப்படுகிறது (Refreshing)...", "#0284c7");
    if ("caches" in window) {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    }
    if ("serviceWorker" in navigator) {
      const regs = await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r => r.update().catch(() => {})));
    }
  } catch (_e) {}
  window.location.reload();
};
;


/* ============================================================================
 * CEOSVG v11.43: UNIFIED EMIS-BASED ROLL NO SYNCHRONIZER ACROSS ALL EXAMS
 * - Compares every student by 10-digit EMIS ID across Class Master & ALL exams
 * - Detects Roll No mismatches across exams and unifies them in 1 click:
 *   (1) Use Active Exam / Class Master Roll No as Master
 *   (2) Pick Any Specific Exam's Roll No as Master
 *   (3) Fresh Alphabetical Re-sequence (1, 2, 3...) per Section across ALL exams
 * - 100% Marks-Safe: updates ONLY rollNo & row order, preserves all marks/grades
 * - Persists directly to localStorage & Cloudflare D1 (exam_result_analysis_by_uno)
 * ============================================================================ */
(function initCeosvgUnifiedEmisRollNoSyncV1143() {
  if (window.__ceosvgV1143UnifiedRollSyncLoaded) return;
  window.__ceosvgV1143UnifiedRollSyncLoaded = true;

  function esc43(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }

  function normEmis43(v) {
    const d = String(v == null ? "" : v).replace(/\D/g, "").trim();
    return /^\d{10}$/.test(d) ? d : "";
  }

  function getActiveContext43() {
    const sch = (typeof activeSchoolSession !== "undefined" && activeSchoolSession && activeSchoolSession.uNo) ? activeSchoolSession : null;
    const uNo = sch ? String(sch.uNo).trim() : "";
    const stdStr = String((typeof _activeResultAnalysisStd !== "undefined" && _activeResultAnalysisStd) ? _activeResultAnalysisStd : "10");
    const is12 = stdStr === "12";
    const activeTerm = String((typeof _activeMidTermTermKey !== "undefined" && _activeMidTermTermKey) ? _activeMidTermTermKey : "2026_QUARTERLY");
    return { sch, uNo, stdStr, is12, activeTerm };
  }

  function getAllTermsForSchool43(uNo, is12) {
    const store = (typeof getExamResultAnalysisStore === "function") ? getExamResultAnalysisStore() : {};
    const ordered = (typeof ORDERED_EXAM_TERM_KEYS !== "undefined" && Array.isArray(ORDERED_EXAM_TERM_KEYS))
      ? ORDERED_EXAM_TERM_KEYS.slice()
      : Object.keys(store || {}).map(k => k.replace(/__STD12$/, ""));
    const uniqTerms = Array.from(new Set(ordered));
    const list = [];
    uniqTerms.forEach(tk => {
      const storeTk = is12 ? (tk + "__STD12") : tk;
      const rec = store && store[storeTk] && store[storeTk][uNo];
      if (rec && Array.isArray(rec.students) && rec.students.length > 0) {
        const meta = (typeof EXAM_RESULT_TERMS_META !== "undefined" && EXAM_RESULT_TERMS_META[tk]) ? EXAM_RESULT_TERMS_META[tk] : null;
        list.push({
          tk,
          storeTk,
          label: (meta && (meta.nameTa || meta.shortEn || meta.nameEn)) || tk.replace(/^202[67]_/, ""),
          shortLbl: (meta && meta.shortEn) || tk.replace(/^202[67]_/, ""),
          rec
        });
      }
    });
    return { store, list };
  }

  function getClassMasterObj43(uNo, is12) {
    try {
      if (is12 && typeof getSchool12thClassMasterStore === "function") return getSchool12thClassMasterStore(uNo);
      if (!is12 && typeof getSchoolClassMasterStore === "function") return getSchoolClassMasterStore(uNo);
    } catch (e) {}
    return null;
  }

  function buildUnifiedRollPreviewV1143(uNo, is12, sourceMode, sourceTermTk) {
    const { store, list } = getAllTermsForSchool43(uNo, is12);
    const cm = getClassMasterObj43(uNo, is12);
    const cmStudents = (cm && Array.isArray(cm.students)) ? cm.students : [];

    // 1. Collect all EMIS students across Class Master + all exams
    const byEmis = new Map();
    function ensureEntry(st) {
      const em = normEmis43(st && st.emisId);
      if (!em) return null;
      if (!byEmis.has(em)) {
        byEmis.set(em, {
          emisId: em,
          name: String(st.nameEn || st.nameTa || st.name || "").trim(),
          nameTa: String(st.nameTa || "").trim(),
          section: String(st.section || "A").trim().toUpperCase() || "A",
          examRolls: {}, // tk -> rollNo
          cmRoll: "",
          targetRoll: "",
          hasMismatch: false
        });
      }
      const ent = byEmis.get(em);
      if (!ent.name && (st.nameEn || st.nameTa || st.name)) ent.name = String(st.nameEn || st.nameTa || st.name).trim();
      if (!ent.nameTa && st.nameTa) ent.nameTa = String(st.nameTa).trim();
      return ent;
    }

    cmStudents.forEach(st => {
      const ent = ensureEntry(st);
      if (ent && st.rollNo != null && String(st.rollNo).trim()) {
        ent.cmRoll = String(st.rollNo).trim();
        if (st.section) ent.section = String(st.section).trim().toUpperCase();
      }
    });

    list.forEach(ex => {
      (ex.rec.students || []).forEach(st => {
        const ent = ensureEntry(st);
        if (ent) {
          ent.examRolls[ex.tk] = String(st.rollNo == null ? "" : st.rollNo).trim();
          if (!ent.section && st.section) ent.section = String(st.section).trim().toUpperCase();
        }
      });
    });

    // 2. Determine targetRoll for each EMIS student based on sourceMode
    const allEntries = Array.from(byEmis.values());

    if (sourceMode === "ALPHA_RESEQ") {
      // Group by section, sort alphabetically by name, assign 1, 2, 3...
      const bySec = {};
      allEntries.forEach(ent => {
        const sec = ent.section || "A";
        (bySec[sec] = bySec[sec] || []).push(ent);
      });
      Object.keys(bySec).sort().forEach(sec => {
        bySec[sec].sort((a, b) => (a.name || a.nameTa || a.emisId).localeCompare(b.name || b.nameTa || b.emisId, "en", { sensitivity: "base" }));
        bySec[sec].forEach((ent, idx) => {
          ent.targetRoll = String(idx + 1);
        });
      });
    } else {
      // "TERM" or "CLASS_MASTER"
      const pickTk = (sourceMode === "TERM" && sourceTermTk) ? sourceTermTk : (list[0] ? list[0].tk : "");
      allEntries.forEach(ent => {
        let chosen = "";
        if (sourceMode === "CLASS_MASTER") {
          chosen = ent.cmRoll || (pickTk ? ent.examRolls[pickTk] : "") || "";
        } else {
          chosen = (pickTk ? ent.examRolls[pickTk] : "") || ent.cmRoll || "";
        }
        // Fallback to first non-empty rollNo across any exam
        if (!chosen) {
          for (const ex of list) {
            if (ent.examRolls[ex.tk]) { chosen = ent.examRolls[ex.tk]; break; }
          }
        }
        ent.targetRoll = chosen;
      });
    }

    // 3. Detect mismatches & count total changes across all exams + Class Master
    let mismatchStudents = 0;
    let totalCellsToUpdate = 0;
    allEntries.forEach(ent => {
      const distinctSet = new Set();
      let willChange = false;
      list.forEach(ex => {
        if (ex.tk in ent.examRolls) {
          const cur = ent.examRolls[ex.tk];
          if (cur) distinctSet.add(cur);
          if (ent.targetRoll && cur !== ent.targetRoll) {
            willChange = true;
            totalCellsToUpdate++;
          }
        }
      });
      if (ent.cmRoll && ent.targetRoll && ent.cmRoll !== ent.targetRoll) {
        willChange = true;
      }
      ent.hasMismatch = (distinctSet.size > 1) || willChange;
      if (ent.hasMismatch) mismatchStudents++;
    });

    // Sort preview rows: mismatches first, then section + numeric targetRoll
    allEntries.sort((a, b) => {
      if (a.hasMismatch !== b.hasMismatch) return a.hasMismatch ? -1 : 1;
      if (a.section !== b.section) return a.section.localeCompare(b.section);
      return (parseInt(a.targetRoll, 10) || 99999) - (parseInt(b.targetRoll, 10) || 99999);
    });

    return { store, list, cm, allEntries, mismatchStudents, totalCellsToUpdate };
  }

  window.openUnifiedEmisRollNoSyncModalV1143 = function() {
    const ctx = getActiveContext43();
    if (!ctx.uNo) {
      if (typeof showToast === "function") showToast("⚠️ முதலில் ஒரு பள்ளியைத் தேர்ந்தெடுக்கவும்.", "#f59e0b");
      return;
    }
    const { list } = getAllTermsForSchool43(ctx.uNo, ctx.is12);
    if (!list.length) {
      if (typeof showToast === "function") showToast("ℹ️ இந்த வகுப்பிற்கு இன்னும் தேர்வுப் பதிவுகள் இல்லை.", "#f59e0b");
      return;
    }

    let modal = document.getElementById("ceosvgUnifiedRollSyncModalV1143");
    if (modal) modal.remove();

    const termOpts = list.map(ex =>
      `<option value="${esc43(ex.tk)}" ${ex.tk === ctx.activeTerm ? "selected" : ""}>${esc43(ex.label)} (${ex.rec.students.length} மாணவர்)</option>`
    ).join("");

    modal = document.createElement("div");
    modal.id = "ceosvgUnifiedRollSyncModalV1143";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,0.75);z-index:99999;display:flex;align-items:center;justify-content:center;padding:12px;";
    modal.innerHTML = `
      <div style="background:#fff;width:100%;max-width:1040px;max-height:92vh;border-radius:14px;overflow:hidden;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.42);">
        <div style="background:linear-gradient(135deg,#1e3a8a,#0284c7);color:#fff;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;">
          <div>
            <div style="font-size:1.02rem;font-weight:900;">🔢 அனைத்துத் தேர்வுகளிலும் ஒரே Roll No ஒத்திசைவு — EMIS எண் அடிப்படையில் (${ctx.is12 ? "12-ஆம் வகுப்பு" : "10-ஆம் வகுப்பு"})</div>
            <div style="font-size:0.75rem;opacity:0.93;">${esc43(ctx.sch ? (ctx.sch.nameTa || ctx.sch.nameEn) : "")} (U.NO: ${esc43(ctx.uNo)}) — மதிப்பெண்கள் எதுவும் மாறாமல் EMIS எண்ணுடன் ஒப்பிட்டு Roll No மட்டும் சீரமைக்கப்படும்.</div>
          </div>
          <button type="button" onclick="document.getElementById('ceosvgUnifiedRollSyncModalV1143').remove()" style="background:rgba(255,255,255,0.22);color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:900;cursor:pointer;">✕ Close</button>
        </div>
        <div style="padding:12px 16px;background:#f8fafc;border-bottom:1.5px solid #e2e8f0;display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;">
          <div style="flex:1;min-width:240px;">
            <label style="display:block;font-size:0.75rem;font-weight:900;color:#0f294a;margin-bottom:4px;">ஆதார Roll No முறை (Master Source)</label>
            <select id="v1143RollSourceMode" onchange="window.refreshUnifiedRollSyncPreviewV1143()" style="width:100%;padding:7px 10px;border:1.5px solid #94a3b8;border-radius:8px;font-weight:800;font-size:0.8rem;">
              <option value="TERM">📋 தேர்ந்தெடுத்த தேர்வின் Roll No-ஐ ஆதாரமாகக் கொள் (Selected Exam)</option>
              <option value="CLASS_MASTER">📘 Class Master Roll No-ஐ ஆதாரமாகக் கொள் (Class Master)</option>
              <option value="ALPHA_RESEQ">🔢 பிரிவு வாரியாக அகர வரிசையில் 1, 2, 3... எனப் புதிதாக வரிசைப்படுத்து (A–Z)</option>
            </select>
          </div>
          <div id="v1143SourceTermWrap" style="flex:1;min-width:220px;">
            <label style="display:block;font-size:0.75rem;font-weight:900;color:#0f294a;margin-bottom:4px;">ஆதாரத் தேர்வு (Source Exam)</label>
            <select id="v1143RollSourceTerm" onchange="window.refreshUnifiedRollSyncPreviewV1143()" style="width:100%;padding:7px 10px;border:1.5px solid #94a3b8;border-radius:8px;font-weight:800;font-size:0.8rem;">
              ${termOpts}
            </select>
          </div>
          <div>
            <label style="display:flex;align-items:center;gap:6px;font-size:0.78rem;font-weight:800;color:#334155;cursor:pointer;padding:7px 10px;background:#fff;border:1.5px solid #cbd5e1;border-radius:8px;">
              <input type="checkbox" id="v1143OnlyMismatchChk" onchange="window.refreshUnifiedRollSyncPreviewV1143()">
              மாறுபாடு உள்ள மாணவர்கள் மட்டும்
            </label>
          </div>
        </div>
        <div id="v1143RollSyncBody" style="padding:12px 16px;overflow-y:auto;flex:1;"></div>
        <div style="padding:10px 16px;background:#f8fafc;border-top:1.5px solid #e2e8f0;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div id="v1143RollSyncFooterMsg" style="font-size:0.78rem;font-weight:800;color:#0f766e;"></div>
          <div style="display:flex;gap:8px;">
            <button type="button" onclick="document.getElementById('ceosvgUnifiedRollSyncModalV1143').remove()" class="btn btn-outline btn-sm" style="font-weight:800;">✕ Close</button>
            <button type="button" id="v1143ApplyRollSyncBtn" onclick="window.applyUnifiedEmisRollNoSyncV1143()" class="btn btn-primary btn-sm" style="font-weight:900;background:linear-gradient(135deg,#0f766e,#0284c7);border:none;">✅ அனைத்துத் தேர்வுகளிலும் Roll No ஒத்திசை &amp; Save (D1)</button>
          </div>
        </div>
      </div>`;
    document.body.appendChild(modal);
    window.refreshUnifiedRollSyncPreviewV1143();
  };

  window.refreshUnifiedRollSyncPreviewV1143 = function() {
    const ctx = getActiveContext43();
    const mode = document.getElementById("v1143RollSourceMode")?.value || "TERM";
    const srcTermWrap = document.getElementById("v1143SourceTermWrap");
    if (srcTermWrap) srcTermWrap.style.display = (mode === "TERM") ? "block" : "none";
    const srcTerm = document.getElementById("v1143RollSourceTerm")?.value || ctx.activeTerm;
    const onlyMismatch = Boolean(document.getElementById("v1143OnlyMismatchChk")?.checked);

    const res = buildUnifiedRollPreviewV1143(ctx.uNo, ctx.is12, mode, srcTerm);
    window._v1143LastPreview = { ctx, mode, srcTerm, res };

    const body = document.getElementById("v1143RollSyncBody");
    const foot = document.getElementById("v1143RollSyncFooterMsg");
    const applyBtn = document.getElementById("v1143ApplyRollSyncBtn");
    if (!body) return;

    const shown = onlyMismatch ? res.allEntries.filter(e => e.hasMismatch) : res.allEntries;
    const examCols = res.list.map(ex => `<th style="padding:6px;white-space:nowrap;">${esc43(ex.shortLbl)}</th>`).join("");

    const rowsHtml = shown.map((ent, idx) => {
      const cells = res.list.map(ex => {
        if (!(ex.tk in ent.examRolls)) return `<td style="padding:5px;text-align:center;color:#cbd5e1;">—</td>`;
        const cur = ent.examRolls[ex.tk];
        const diff = Boolean(ent.targetRoll && cur !== ent.targetRoll);
        return `<td style="padding:5px;text-align:center;font-weight:${diff ? "900" : "700"};background:${diff ? "#fef2f2" : "#f0fdf4"};color:${diff ? "#b91c1c" : "#15803d"};">${esc43(cur || "-")} ${diff ? `→ <strong>${esc43(ent.targetRoll)}</strong>` : ""}</td>`;
      }).join("");
      return `<tr style="border-bottom:1px solid #e2e8f0;background:${ent.hasMismatch ? "#fffbeb" : "#fff"};">
        <td style="padding:5px;text-align:center;font-weight:800;color:#64748b;">${idx + 1}</td>
        <td style="padding:5px;text-align:center;font-family:monospace;font-weight:900;color:#1e40af;">${esc43(ent.emisId)}</td>
        <td style="padding:5px;font-weight:800;color:#0f294a;">${esc43(ent.nameTa || ent.name)}</td>
        <td style="padding:5px;text-align:center;font-weight:900;">${esc43(ent.section)}</td>
        <td style="padding:5px;text-align:center;font-weight:900;background:#dbeafe;color:#1e3a8a;">${esc43(ent.targetRoll || "-")}</td>
        ${cells}
      </tr>`;
    }).join("");

    body.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-bottom:10px;">
        <div style="background:#eff6ff;border:1.5px solid #3b82f6;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#1d4ed8;">மொத்த EMIS மாணவர்கள்</div><div style="font-size:1.25rem;font-weight:900;color:#1e3a8a;">${res.allEntries.length}</div></div>
        <div style="background:#f0fdfa;border:1.5px solid #14b8a6;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#0f766e;">தேர்வுகளின் எண்ணிக்கை</div><div style="font-size:1.25rem;font-weight:900;color:#115e59;">${res.list.length}</div></div>
        <div style="background:${res.mismatchStudents > 0 ? "#fef2f2" : "#f0fdf4"};border:1.5px solid ${res.mismatchStudents > 0 ? "#ef4444" : "#22c55e"};border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:${res.mismatchStudents > 0 ? "#b91c1c" : "#15803d"};">Roll No மாறுபாடு உள்ளவர்கள்</div><div style="font-size:1.25rem;font-weight:900;color:${res.mismatchStudents > 0 ? "#991b1b" : "#14532d"};">${res.mismatchStudents}</div></div>
        <div style="background:#fff7ed;border:1.5px solid #f97316;border-radius:10px;padding:8px;text-align:center;"><div style="font-size:0.72rem;font-weight:800;color:#c2410c;">சீரமைக்கப்படும் பதிவுகள்</div><div style="font-size:1.25rem;font-weight:900;color:#9a3412;">${res.totalCellsToUpdate}</div></div>
      </div>
      <div style="max-height:380px;overflow:auto;border:1.5px solid #cbd5e1;border-radius:10px;">
        <table style="width:100%;border-collapse:collapse;font-size:0.76rem;">
          <thead style="position:sticky;top:0;z-index:2;background:#0f294a;color:#fff;">
            <tr>
              <th style="padding:6px;">#</th>
              <th style="padding:6px;">EMIS எண்</th>
              <th style="padding:6px;text-align:left;">மாணவர் பெயர்</th>
              <th style="padding:6px;">பிரிவு</th>
              <th style="padding:6px;background:#1d4ed8;">புதிய Roll No</th>
              ${examCols}
            </tr>
          </thead>
          <tbody>${rowsHtml || `<tr><td colspan="${5 + res.list.length}" style="padding:18px;text-align:center;color:#15803d;font-weight:800;">✅ அனைத்துத் தேர்வுகளிலும் Roll No ஏற்கனவே ஒரே மாதிரியாக உள்ளது!</td></tr>`}</tbody>
        </table>
      </div>`;

    if (foot) {
      foot.textContent = res.mismatchStudents > 0
        ? `⚠️ ${res.mismatchStudents} மாணவர்களுக்கு Roll No மாறுபாடு உள்ளது. 'ஒத்திசை & Save' கிளிக் செய்தால் அனைத்துத் தேர்வுகளிலும் ஒரே Roll No அமைக்கப்படும்.`
        : "✅ அனைத்துத் தேர்வுகளிலும் EMIS அடிப்படையில் Roll No ஏற்கனவே சீராக உள்ளது!";
    }
    if (applyBtn) applyBtn.disabled = (res.mismatchStudents === 0 && res.totalCellsToUpdate === 0);
  };

  window.applyUnifiedEmisRollNoSyncV1143 = async function() {
    const pack = window._v1143LastPreview;
    if (!pack || !pack.res) return;
    const { ctx, res } = pack;
    const btn = document.getElementById("v1143ApplyRollSyncBtn");
    const foot = document.getElementById("v1143RollSyncFooterMsg");
    if (btn) { btn.disabled = true; btn.textContent = "⏳ ஒத்திசைக்கப்படுகிறது..."; }

    const targetByEmis = new Map();
    res.allEntries.forEach(ent => {
      if (ent.emisId && ent.targetRoll) targetByEmis.set(ent.emisId, ent.targetRoll);
    });

    let updatedExamCount = 0;
    let updatedRowCount = 0;

    // 1. Update every exam term's students ONLY on rollNo (100% marks-safe) + sort by section & numeric rollNo
    res.list.forEach(ex => {
      let touched = false;
      (ex.rec.students || []).forEach(st => {
        const em = normEmis43(st && st.emisId);
        if (em && targetByEmis.has(em)) {
          const newRoll = targetByEmis.get(em);
          if (String(st.rollNo || "").trim() !== newRoll) {
            st.rollNo = newRoll;
            touched = true;
            updatedRowCount++;
          }
        }
      });
      if (touched) {
        ex.rec.students.sort((a, b) => {
          const sa = String((a && a.section) || "A").trim().toUpperCase();
          const sb = String((b && b.section) || "A").trim().toUpperCase();
          if (sa !== sb) return sa.localeCompare(sb);
          return (parseInt(a && a.rollNo, 10) || 99999) - (parseInt(b && b.rollNo, 10) || 99999);
        });
        ex.rec.updatedAt = new Date().toISOString();
        if (typeof markRaTermDirtyForUNo === "function") markRaTermDirtyForUNo(ctx.uNo, ex.storeTk);
        updatedExamCount++;
      }
    });

    // 2. Also update Class Master rollNo so future exams inherit the exact same Roll No!
    if (res.cm && Array.isArray(res.cm.students)) {
      res.cm.students.forEach(st => {
        const em = normEmis43(st && st.emisId);
        if (em && targetByEmis.has(em)) st.rollNo = targetByEmis.get(em);
      });
      res.cm.students.sort((a, b) => {
        const sa = String((a && a.section) || "A").trim().toUpperCase();
        const sb = String((b && b.section) || "A").trim().toUpperCase();
        if (sa !== sb) return sa.localeCompare(sb);
        return (parseInt(a && a.rollNo, 10) || 99999) - (parseInt(b && b.rollNo, 10) || 99999);
      });
    }

    // 3. Persist to localStorage & Cloudflare D1
    try {
      if (typeof saveExamResultAnalysisStore === "function") {
        saveExamResultAnalysisStore(true);
      } else if (typeof safeSetStorage === "function") {
        safeSetStorage("CEOSVG_EXAM_RESULT_ANALYSIS_2026_V1", res.store, true);
      }
      if (typeof syncExamResultAnalysisToCloud === "function") {
        await Promise.race([syncExamResultAnalysisToCloud(true), new Promise(r => setTimeout(r, 4000))]);
      }
    } catch (e) {}

    if (foot) foot.textContent = `✅ ${updatedExamCount} தேர்வுகளில் ${updatedRowCount} மாணவர் பதிவுகளின் Roll No ஒரே மாதிரியாகச் சேமிக்கப்பட்டது!`;
    if (typeof showToast === "function") {
      showToast(`✅ ${updatedExamCount} தேர்வுகளிலும் (${updatedRowCount} பதிவுகள்) EMIS அடிப்படையில் ஒரே Roll No ஒத்திசைக்கப்பட்டது!`, "#0f766e");
    }
    if (typeof window.renderSchoolMidTermModule === "function") {
      try { window.renderSchoolMidTermModule(); } catch (e) {}
    }
    setTimeout(() => {
      const m = document.getElementById("ceosvgUnifiedRollSyncModalV1143");
      if (m) m.remove();
    }, 800);
  };

  // Inject the Unified Roll No Sync button into both Class Master & Result Analysis header bars
  function ensureUnifiedRollNoSyncBtnV1143() {
    try {
      const oldHdrBtn = document.getElementById("v1143UnifiedRollSyncBtn_1");
      if (oldHdrBtn) oldHdrBtn.remove();
      const targets = [
        document.getElementById("mtMainSectionClassMaster")
      ].filter(Boolean);

      targets.forEach((container, idx) => {
        if (container.style.display === "none") return;
        const btnId = "v1143UnifiedRollSyncBtn_" + idx;
        if (document.getElementById(btnId)) return;
        const anchor = container.querySelector("button[onclick*='triggerMidTermEmisStudentExcelUpload'], button[onclick*='addMidTermStudentRows'], button");
        const hostEl = (anchor && anchor.parentElement) ? anchor.parentElement : container;
        const b = document.createElement("button");
        b.type = "button";
        b.id = btnId;
        b.className = "btn btn-primary btn-sm";
        b.style.cssText = "background:linear-gradient(135deg,#1e3a8a,#0284c7);border:none;color:#fff;font-weight:900;white-space:nowrap;box-shadow:0 2px 8px rgba(2,132,199,0.28);";
        b.textContent = "🔢 அனைத்துத் தேர்வு Roll No ஒத்திசைவு (EMIS)";
        b.onclick = function() { window.openUnifiedEmisRollNoSyncModalV1143(); };
        hostEl.appendChild(b);
      });
    } catch (e) {}
  }

  if (typeof window.renderSchoolMidTermModule === "function" && !window.renderSchoolMidTermModule.__v1143RollSyncWrapped) {
    const _origMt43 = window.renderSchoolMidTermModule;
    window.renderSchoolMidTermModule = function() {
      const res = _origMt43.apply(this, arguments);
      setTimeout(ensureUnifiedRollNoSyncBtnV1143, 60);
      return res;
    };
    window.renderSchoolMidTermModule.__v1143RollSyncWrapped = true;
  }
  setTimeout(ensureUnifiedRollNoSyncBtnV1143, 1800);
})();

// ============================================================================
// v11.66: DAILY COMPLETED-SCHOOLS RESULT ANALYSIS ABSTRACT REPORT (VIEW + DIRECT PDF)
// Exact 10th & 12th Management-wise Abstract matching official CEO Sivagangai format
// ============================================================================
(function initAdminDailyAbstractReportV1227() {
  if (window.__ceosvgDailyAbstractV1227Loaded) return;
  window.__ceosvgDailyAbstractV1227Loaded = true;

  const EXAM_TITLE_EN_MAP = {
    "2026_MIDTERM_1": "First Mid-Term Examination",
    "2026_QUARTERLY": "Quarterly Examination",
    "2026_MIDTERM_2": "Second Mid-Term Examination",
    "2026_HALF_YEARLY": "Half Yearly Examination",
    "2027_REVISION_1": "First Revision Examination",
    "2027_REVISION_2": "Second Revision Examination",
    "2027_REVISION_3": "Third Revision Examination",
    "2027_SPECIAL_MODEL": "Special Model Examination"
  };

  function _pad2(n) { return String(n).padStart(2, "0"); }

  function _formatDateTimeStamp(d) {
    const dt = d || new Date();
    const dd = _pad2(dt.getDate());
    const mm = _pad2(dt.getMonth() + 1);
    const yyyy = dt.getFullYear();
    let hrs = dt.getHours();
    const ampm = hrs >= 12 ? "PM" : "AM";
    hrs = hrs % 12;
    if (hrs === 0) hrs = 12;
    const mins = _pad2(dt.getMinutes());
    const secs = _pad2(dt.getSeconds());
    return {
      dateStr: `${dd}-${mm}-${yyyy}`,
      fileDate: `${dd}${mm}${yyyy}`,
      dateTimeStr: `${dd}-${mm}-${yyyy} ${ _pad2(hrs) }:${mins}:${secs} ${ampm}`
    };
  }

  function _emptyBucket(key, label) {
    return {
      key, label, schools: 0,
      stu: { b: 0, g: 0, t: 0 },
      la: { b: 0, g: 0, t: 0 },
      ab: { b: 0, g: 0, t: 0 },
      hb: { b: 0, g: 0, t: 0 },
      app: { b: 0, g: 0, t: 0 },
      pass: { b: 0, g: 0, t: 0 },
      fail: 0
    };
  }

  function _addCalcToBucket(bkt, c) {
    bkt.schools += 1;
    bkt.stu.b += Number(c.emis && c.emis.m || 0);
    bkt.stu.g += Number(c.emis && c.emis.f || 0);
    bkt.stu.t += Number(c.emis && c.emis.t || 0);
    bkt.la.b += Number(c.la && c.la.m || 0);
    bkt.la.g += Number(c.la && c.la.f || 0);
    bkt.la.t += Number(c.la && c.la.t || 0);
    bkt.ab.b += Number(c.ab && c.ab.m || 0);
    bkt.ab.g += Number(c.ab && c.ab.f || 0);
    bkt.ab.t += Number(c.ab && c.ab.t || 0);
    bkt.hb.b += Number(c.hb && c.hb.m || 0);
    bkt.hb.g += Number(c.hb && c.hb.f || 0);
    bkt.hb.t += Number(c.hb && c.hb.t || 0);
    bkt.app.b += Number(c.appeared && c.appeared.m || 0);
    bkt.app.g += Number(c.appeared && c.appeared.f || 0);
    bkt.app.t += Number(c.appeared && c.appeared.t || 0);
    bkt.pass.b += Number(c.passed && c.passed.m || 0);
    bkt.pass.g += Number(c.passed && c.passed.f || 0);
    bkt.pass.t += Number(c.passed && c.passed.t || 0);
    bkt.fail += Number(c.failed && c.failed.t || 0);
  }

  function _normalizeMgmtKey(rawMgmt) {
    const m = String(rawMgmt || "").trim().toUpperCase();
    if (m === "1G" || m.includes("GOV")) return "1G";
    if (m === "2A" || m.includes("AID")) return "2A";
    if (m === "3P" || m.includes("PRI") || m.includes("PVT") || m.includes("MAT")) return "3P";
    return "1G";
  }

  function _computeStdAbstract(stdStr, termKey, filterMode) {
    const schools = (stdStr === "12")
      ? (typeof getHssSchoolsListFor12th === "function" ? getHssSchoolsListFor12th() : [])
      : (typeof getHighAndHigherSecSchoolsList === "function" ? getHighAndHigherSecSchoolsList() : []);

    const buckets = {
      "1G": _emptyBucket("1G", "GOVERNMENT"),
      "2A": _emptyBucket("2A", "AIDED"),
      "3P": _emptyBucket("3P", "PRIVATE")
    };
    const total = _emptyBucket("TOTAL", "TOTAL");
    let totalDistrictSchools = schools.length;

    schools.forEach(sch => {
      if (typeof computeSchoolExamResultAnalysis !== "function") return;
      const c = computeSchoolExamResultAnalysis(sch.uNo, termKey, stdStr);
      if (!c || !c.hasStudentEntries) return;
      const evalList = Array.isArray(c.evaluatedStudents) ? c.evaluatedStudents : [];
      const pendingCount = evalList.filter(st => st && st.resultType === "PENDING").length;
      const isFullyEntered = evalList.length > 0 && pendingCount === 0;
      const isFinalSubmitted = Boolean(c.rec && (c.rec.isSubmitted || c.rec.finalSubmitted));

      let include = false;
      if (filterMode === "COMPLETED_NO_FINAL") {
        // 100% students entered (0 pending), Final Submit not yet clicked
        include = isFullyEntered && !isFinalSubmitted;
      } else if (filterMode === "FINAL_SUBMITTED_ONLY") {
        include = isFinalSubmitted && isFullyEntered;
      } else if (filterMode === "ALL_ENTERED") {
        include = (Number(c.appeared && c.appeared.t || 0) + Number(c.la && c.la.t || 0) + Number(c.ab && c.ab.t || 0) + Number(c.hb && c.hb.t || 0)) > 0;
      } else {
        // Default: COMPLETED_ONLY (All students entered, 0 pending — both Final Submitted & Not-Yet Final Submitted)
        include = isFullyEntered;
      }
      if (!include) return;

      const mk = _normalizeMgmtKey(sch.mgmt1);
      _addCalcToBucket(buckets[mk], c);
      _addCalcToBucket(total, c);
    });

    return {
      stdStr,
      totalDistrictSchools,
      rows: [buckets["1G"], buckets["2A"], buckets["3P"]],
      total
    };
  }

  function _fmtNum(n) {
    return Number(n || 0).toLocaleString("en-IN");
  }

  function _fmtPct(passT, appT) {
    if (!appT || appT <= 0) return "0.00%";
    return ((passT / appT) * 100).toFixed(2) + "%";
  }

  function _buildSingleStdTableHtml(data, examTitleEn) {
    const titleText = `${data.stdStr}th Standard ${examTitleEn} - Result Analysis Report`;
    const cellBase = "border:1px solid #334155; padding:5px 4px; text-align:center; font-size:11.5px; color:#0f172a; font-variant-numeric:tabular-nums;";
    const totColBg = "background:#fef9c3; font-weight:800;";
    const totalRowBg = "background:#fde6cd; font-weight:900;";

    const bodyRows = data.rows.map((r, idx) => `
      <tr>
        <td style="${cellBase} font-weight:700;">${idx + 1}</td>
        <td style="${cellBase} text-align:left; padding-left:7px; font-weight:800; white-space:nowrap;">${r.label}</td>
        <td style="${cellBase} font-weight:800;">${_fmtNum(r.schools)}</td>
        <td style="${cellBase}">${_fmtNum(r.stu.b)}</td>
        <td style="${cellBase}">${_fmtNum(r.stu.g)}</td>
        <td style="${cellBase} ${totColBg}">${_fmtNum(r.stu.t)}</td>
        <td style="${cellBase}">${_fmtNum(r.la.b)}</td>
        <td style="${cellBase}">${_fmtNum(r.la.g)}</td>
        <td style="${cellBase} ${totColBg}">${_fmtNum(r.la.t)}</td>
        <td style="${cellBase}">${_fmtNum(r.ab.b)}</td>
        <td style="${cellBase}">${_fmtNum(r.ab.g)}</td>
        <td style="${cellBase} ${totColBg}">${_fmtNum(r.ab.t)}</td>
        <td style="${cellBase}">${_fmtNum(r.hb.b)}</td>
        <td style="${cellBase}">${_fmtNum(r.hb.g)}</td>
        <td style="${cellBase} ${totColBg}">${_fmtNum(r.hb.t)}</td>
        <td style="${cellBase}">${_fmtNum(r.app.b)}</td>
        <td style="${cellBase}">${_fmtNum(r.app.g)}</td>
        <td style="${cellBase} ${totColBg}">${_fmtNum(r.app.t)}</td>
        <td style="${cellBase}">${_fmtNum(r.pass.b)}</td>
        <td style="${cellBase}">${_fmtNum(r.pass.g)}</td>
        <td style="${cellBase} font-weight:800;">${_fmtNum(r.pass.t)}</td>
        <td style="${cellBase} font-weight:800; color:#15803d;">${_fmtPct(r.pass.t, r.app.t)}</td>
        <td style="${cellBase} font-weight:800; color:#b91c1c;">${_fmtNum(r.fail)}</td>
      </tr>
    `).join("");

    const t = data.total;
    return `
      <div style="margin-bottom:14px;">
        <table style="width:100%; border-collapse:collapse; table-layout:auto; background:#ffffff; font-family:'Segoe UI', Arial, sans-serif;">
          <thead>
            <tr>
              <th colspan="23" style="border:1px solid #334155; background:#f8fafc; padding:7px 8px; text-align:center; font-size:13.5px; font-weight:900; color:#0f172a; letter-spacing:0.2px;">
                ${titleText}
              </th>
            </tr>
            <tr>
              <th rowspan="2" style="${cellBase} font-weight:900; background:#ffffff; width:30px;">S.<br>N</th>
              <th rowspan="2" style="${cellBase} font-weight:900; background:#ffffff; min-width:105px;">Management</th>
              <th rowspan="2" style="${cellBase} font-weight:900; background:#ffffff; width:52px;">No.of<br>Schools</th>
              <th colspan="3" style="${cellBase} font-weight:900; background:#e6f4ea;">No.of Students</th>
              <th colspan="3" style="${cellBase} font-weight:900; background:#ffffff;">Long<br>Absent</th>
              <th colspan="3" style="${cellBase} font-weight:900; background:#ffffff; color:#dc2626;">Absent</th>
              <th colspan="3" style="${cellBase} font-weight:900; background:#ffffff;">Home Based<br>Students</th>
              <th colspan="3" style="${cellBase} font-weight:900; background:#e0f2fe;">Appeared</th>
              <th colspan="4" style="${cellBase} font-weight:900; background:#dcfce7;">Passed</th>
              <th rowspan="2" style="${cellBase} font-weight:900; background:#fef08a; width:46px;">FAIL</th>
            </tr>
            <tr>
              <th style="${cellBase} font-weight:800; background:#ffffff;">B</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">G</th>
              <th style="${cellBase} font-weight:800; background:#fef9c3;">Total</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">B</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">G</th>
              <th style="${cellBase} font-weight:800; background:#fef9c3;">Total</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">B</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">G</th>
              <th style="${cellBase} font-weight:800; background:#fef9c3;">Total</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">B</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">G</th>
              <th style="${cellBase} font-weight:800; background:#fef9c3;">Total</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">B</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">G</th>
              <th style="${cellBase} font-weight:800; background:#fef9c3;">Total</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">B</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">G</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">Total</th>
              <th style="${cellBase} font-weight:800; background:#ffffff;">Pass %</th>
            </tr>
          </thead>
          <tbody>
            ${bodyRows}
            <tr>
              <td colspan="2" style="${cellBase} ${totalRowBg} font-size:12px;">TOTAL</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.schools)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.stu.b)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.stu.g)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.stu.t)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.la.b)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.la.g)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.la.t)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.ab.b)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.ab.g)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.ab.t)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.hb.b)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.hb.g)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.hb.t)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.app.b)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.app.g)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.app.t)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.pass.b)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.pass.g)}</td>
              <td style="${cellBase} ${totalRowBg}">${_fmtNum(t.pass.t)}</td>
              <td style="${cellBase} ${totalRowBg} color:#166534;">${_fmtPct(t.pass.t, t.app.t)}</td>
              <td style="${cellBase} ${totalRowBg} color:#991b1b;">${_fmtNum(t.fail)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    `;
  }

  function _buildPrintableAbstractSheetHtml(termKey, filterMode, nowDate) {
    const stamp = _formatDateTimeStamp(nowDate || new Date());
    const examTitleEn = EXAM_TITLE_EN_MAP[termKey] || termKey;
    const d10 = _computeStdAbstract("10", termKey, filterMode);
    const d12 = _computeStdAbstract("12", termKey, filterMode);
    const filterLabel = filterMode === "COMPLETED_NO_FINAL"
      ? "100% Marks Entered (Final Submit Pending Only)"
      : (filterMode === "FINAL_SUBMITTED_ONLY"
        ? "Final Submitted Schools Only"
        : (filterMode === "ALL_ENTERED"
          ? "All Entered Schools (Partial + Completed)"
          : "Fully Completed Schools (100% Marks Entered — incl. Final Submit Pending)"));

    return {
      stamp,
      d10,
      d12,
      html: `
        <div style="background:#ffffff; color:#0f172a; padding:12px 14px 10px 14px; font-family:'Segoe UI', Arial, sans-serif; box-sizing:border-box;">
          <div style="text-align:center; border-bottom:2px solid #0f294a; padding-bottom:6px; margin-bottom:10px;">
            <div style="font-size:15px; font-weight:900; color:#0f294a; letter-spacing:0.4px;">
              CHIEF EDUCATIONAL OFFICE, SIVAGANGAI DISTRICT
            </div>
            <div style="font-size:11.5px; font-weight:700; color:#334155; margin-top:2px;">
              R1_Abstract &bull; Daily Result Analysis Abstract &bull; ${filterLabel} &bull; As on ${stamp.dateStr}
              &nbsp;|&nbsp; 10th Completed: <strong>${d10.total.schools} / ${d10.totalDistrictSchools}</strong> Schools
              &nbsp;|&nbsp; 12th Completed: <strong>${d12.total.schools} / ${d12.totalDistrictSchools}</strong> Schools
            </div>
          </div>

          ${_buildSingleStdTableHtml(d10, examTitleEn)}
          ${_buildSingleStdTableHtml(d12, examTitleEn)}

          <div style="display:flex; justify-content:space-between; align-items:center; border-top:1.5px solid #94a3b8; padding-top:6px; margin-top:10px; font-size:10.5px; font-weight:700; color:#334155;">
            <div>🌐 Portal: <strong style="color:#0f294a;">https://portal.ceosvg.in</strong> &nbsp;|&nbsp; Chief Educational Office, Sivagangai</div>
            <div>🕒 Downloaded on: <strong style="color:#0f294a;">${stamp.dateTimeStr}</strong></div>
          </div>
        </div>
      `
    };
  }

  function _ensureModalDom() {
    let modal = document.getElementById("admDailyAbstractReportModalV1227");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "admDailyAbstractReportModalV1227";
    modal.style.cssText = "display:none; position:fixed; inset:0; z-index:10050; background:rgba(15,23,42,0.72); backdrop-filter:blur(3px); overflow-y:auto; padding:16px;";
    modal.onclick = function(e) { if (e.target === modal) modal.style.display = "none"; };
    modal.innerHTML = `
      <div style="max-width:1280px; margin:8px auto; background:#ffffff; border-radius:14px; box-shadow:0 20px 55px rgba(15,23,42,0.4); overflow:hidden; border:2px solid #0f766e;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; padding:12px 16px; background:linear-gradient(135deg,#0f294a,#0f766e); color:#ffffff;">
          <div>
            <div style="font-size:1.05rem; font-weight:900;">📊 R1_Abstract — தினசரி தேர்ச்சிப் பகுப்பாய்வு சுருக்க அறிக்கை (10th &amp; 12th)</div>
            <div style="font-size:0.76rem; color:#ccfbf1; font-weight:700; margin-top:2px;">முழுமையாக மதிப்பெண் பதிவு செய்த பள்ளிகளின் நிர்வாகம் வாரியான (Government / Aided / Private) சுருக்க அறிக்கை &amp; நேரடி PDF பதிவிறக்கம்</div>
          </div>
          <button type="button" onclick="document.getElementById('admDailyAbstractReportModalV1227').style.display='none'" style="cursor:pointer; background:rgba(255,255,255,0.18); color:#fff; border:1px solid rgba(255,255,255,0.4); border-radius:8px; padding:5px 12px; font-weight:900; font-size:0.85rem;">✕ மூடு</button>
        </div>

        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; padding:10px 16px; background:#f8fafc; border-bottom:1.5px solid #cbd5e1;">
          <div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px;">
            <label style="font-size:0.78rem; font-weight:800; color:#0f294a;">தேர்வு:</label>
            <select id="admAbstractTermSelectV1227" onchange="window.renderAdminDailyAbstractReportV1227()" style="padding:5px 10px; border-radius:7px; border:1.5px solid #0f766e; font-size:0.78rem; font-weight:800; color:#0f294a; background:#ffffff;">
              <option value="2026_MIDTERM_1">1. முதல் இடைப்பருவத்தேர்வு</option>
              <option value="2026_QUARTERLY">2. காலாண்டுத்தேர்வு</option>
              <option value="2026_MIDTERM_2">3. இரண்டாம் இடைப்பருவத்தேர்வு</option>
              <option value="2026_HALF_YEARLY" selected>4. அரையாண்டுத்தேர்வு</option>
              <option value="2027_REVISION_1">5. முதல் திருப்புதல் தேர்வு</option>
              <option value="2027_REVISION_2">6. இரண்டாம் திருப்புதல் தேர்வு</option>
              <option value="2027_REVISION_3">7. மூன்றாம் திருப்புதல் தேர்வு</option>
              <option value="2027_SPECIAL_MODEL">8. சிறப்பு மாதிரித்தேர்வு</option>
            </select>
            <label style="font-size:0.78rem; font-weight:800; color:#0f294a;">பள்ளிகள் வடிகட்டி:</label>
            <select id="admAbstractFilterSelectV1227" onchange="window.renderAdminDailyAbstractReportV1227()" style="padding:5px 10px; border-radius:7px; border:1.5px solid #cbd5e1; font-size:0.78rem; font-weight:800; color:#0f294a; background:#ffffff;">
              <option value="COMPLETED_ONLY" selected>✅ முழுமையாக நிறைவு செய்த பள்ளிகள் (100% பதிவு — Final Submit உட்பட / செய்யாதவையும்)</option>
              <option value="COMPLETED_NO_FINAL">📝 100% பதிவு முடிந்து Final Submit மட்டும் செய்யாத பள்ளிகள்</option>
              <option value="FINAL_SUBMITTED_ONLY">🔒 Final Submit செய்த பள்ளிகள் மட்டும்</option>
              <option value="ALL_ENTERED">📋 பதிவு தொடங்கிய அனைத்துப் பள்ளிகள் (பகுதி + முழு)</option>
            </select>
            <button type="button" id="admAbstractRefreshBtnV1227" onclick="window.refreshAdminDailyAbstractD1V1227()" style="cursor:pointer; padding:5px 11px; border-radius:7px; border:1.5px solid #0284c7; background:#e0f2fe; color:#0369a1; font-size:0.76rem; font-weight:900;">
              🔄 Refresh D1
            </button>
          </div>
          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" id="admAbstractDirectPdfBtnV1227" onclick="window.downloadAdminDailyAbstractPdfV1227(this)" style="cursor:pointer; padding:6px 14px; border-radius:8px; border:none; background:linear-gradient(135deg,#dc2626,#b91c1c); color:#ffffff; font-size:0.80rem; font-weight:900; box-shadow:0 2px 8px rgba(185,28,28,0.28);">
              📥 நேரடி PDF பதிவிறக்கு (A4 Landscape)
            </button>
            <button type="button" onclick="window.printAdminDailyAbstractV1227()" style="cursor:pointer; padding:6px 12px; border-radius:8px; border:1.5px solid #475569; background:#ffffff; color:#0f172a; font-size:0.78rem; font-weight:900;">
              🖨️ அச்சிடு
            </button>
          </div>
        </div>

        <div id="admAbstractPreviewWrapV1227" style="padding:14px 16px; overflow-x:auto; background:#f1f5f9;">
          <div id="admAbstractPreviewInnerV1227" style="min-width:1080px; background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; box-shadow:0 2px 10px rgba(15,23,42,0.06);"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    return modal;
  }

  window.renderAdminDailyAbstractReportV1227 = function() {
    const inner = document.getElementById("admAbstractPreviewInnerV1227");
    if (!inner) return;
    const termSel = document.getElementById("admAbstractTermSelectV1227");
    const filtSel = document.getElementById("admAbstractFilterSelectV1227");
    const termKey = (termSel && termSel.value) || (typeof _activeMidTermTermKey !== "undefined" ? _activeMidTermTermKey : "2026_HALF_YEARLY");
    const filterMode = (filtSel && filtSel.value) || "COMPLETED_ONLY";
    const built = _buildPrintableAbstractSheetHtml(termKey, filterMode, new Date());
    inner.innerHTML = built.html;
  };

  window.openAdminDailyAbstractReportModalV1227 = function() {
    const modal = _ensureModalDom();
    const termSel = document.getElementById("admAbstractTermSelectV1227");
    const curTerm = (document.getElementById("admMidTermExamSelect") && document.getElementById("admMidTermExamSelect").value)
      || (typeof _activeMidTermTermKey !== "undefined" ? _activeMidTermTermKey : "2026_HALF_YEARLY");
    if (termSel && curTerm) termSel.value = curTerm;
    modal.style.display = "block";
    window.renderAdminDailyAbstractReportV1227();
  };

  window.refreshAdminDailyAbstractD1V1227 = async function() {
    const btn = document.getElementById("admAbstractRefreshBtnV1227");
    const orig = btn ? btn.innerHTML : "";
    if (btn) { btn.disabled = true; btn.innerHTML = "⏳ D1 ஏற்றுகிறது..."; }
    try {
      if (typeof refreshAdminResultAnalysisFromD1V1022 === "function") {
        await refreshAdminResultAnalysisFromD1V1022();
      }
      window.renderAdminDailyAbstractReportV1227();
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = orig || "🔄 Refresh D1"; }
    }
  };

  window.downloadAdminDailyAbstractPdfV1227 = async function(btnEl) {
    const termSel = document.getElementById("admAbstractTermSelectV1227");
    const filtSel = document.getElementById("admAbstractFilterSelectV1227");
    const termKey = (termSel && termSel.value) || (typeof _activeMidTermTermKey !== "undefined" ? _activeMidTermTermKey : "2026_HALF_YEARLY");
    const filterMode = (filtSel && filtSel.value) || "COMPLETED_ONLY";
    const built = _buildPrintableAbstractSheetHtml(termKey, filterMode, new Date());

    // Also refresh preview timestamp so screen matches downloaded PDF
    const inner = document.getElementById("admAbstractPreviewInnerV1227");
    if (inner) inner.innerHTML = built.html;

    if (typeof window.html2canvas === "undefined" && typeof window.html2pdf === "undefined") {
      window.printAdminDailyAbstractV1227();
      return;
    }

    const origBtn = btnEl ? btnEl.innerHTML : "";
    if (btnEl) { btnEl.disabled = true; btnEl.innerHTML = "⏳ PDF உருவாக்கப்படுகிறது..."; }

    const RENDER_W = 1180;
    const tempWrap = document.createElement("div");
    tempWrap.id = "ceosvgAbstractPdfWrapV1227_" + Date.now();
    tempWrap.style.cssText = `position:absolute; left:0; top:0; width:${RENDER_W}px; min-width:${RENDER_W}px; max-width:${RENDER_W}px; background:#ffffff !important; z-index:-9999; opacity:0.01; pointer-events:none; overflow:visible !important;`;
    tempWrap.innerHTML = `<div style="width:${RENDER_W}px; background:#ffffff; box-sizing:border-box;">${built.html}</div>`;
    document.body.appendChild(tempWrap);

    try {
      const targetEl = tempWrap.firstElementChild;
      await new Promise(r => setTimeout(r, 60));

      let pdfDoc = null;
      if (window.jspdf && window.jspdf.jsPDF) {
        pdfDoc = new window.jspdf.jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
      } else if (window.jsPDF) {
        pdfDoc = new window.jsPDF({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
      }

      if (pdfDoc && typeof window.html2canvas === "function") {
        const canvas = await window.html2canvas(targetEl, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          width: RENDER_W,
          windowWidth: RENDER_W,
          scrollX: 0,
          scrollY: 0,
          logging: false
        });
        const imgData = canvas.toDataURL("image/jpeg", 0.96);
        const pageW = 297, pageH = 210, marginX = 7, marginY = 7;
        const maxW = pageW - marginX * 2;
        const maxH = pageH - marginY * 2;
        const ratio = Math.min(maxW / canvas.width, maxH / canvas.height);
        const drawW = canvas.width * ratio;
        const drawH = canvas.height * ratio;
        const drawX = (pageW - drawW) / 2;
        const drawY = marginY;
        pdfDoc.setFillColor(255, 255, 255);
        pdfDoc.rect(0, 0, pageW, pageH, "F");
        pdfDoc.addImage(imgData, "JPEG", drawX, drawY, drawW, drawH, undefined, "FAST");
        const fname = `R1_Abstract_CEOSVG_${termKey}_${built.stamp.fileDate}.pdf`;
        pdfDoc.save(fname);
      } else if (typeof window.html2pdf === "function") {
        const fname = `R1_Abstract_CEOSVG_${termKey}_${built.stamp.fileDate}.pdf`;
        await window.html2pdf().set({
          margin: [6, 6, 6, 6],
          filename: fname,
          image: { type: "jpeg", quality: 0.96 },
          html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff", width: RENDER_W, windowWidth: RENDER_W },
          jsPDF: { unit: "mm", format: "a4", orientation: "landscape" }
        }).from(targetEl).save();
      }
      if (typeof showToast === "function") {
        showToast("✅ தினசரி தேர்ச்சி சுருக்க அறிக்கை PDF பதிவிறக்கம் செய்யப்பட்டது!", "#15803d");
      }
    } catch (err) {
      console.error("Daily Abstract PDF error:", err);
      if (typeof showToast === "function") {
        showToast("⚠️ PDF உருவாக்கத்தில் பிழை: " + (err && err.message ? err.message : err), "#dc2626");
      }
    } finally {
      if (tempWrap && tempWrap.parentNode) tempWrap.parentNode.removeChild(tempWrap);
      if (btnEl) { btnEl.disabled = false; btnEl.innerHTML = origBtn || "📥 நேரடி PDF பதிவிறக்கு (A4 Landscape)"; }
    }
  };

  window.printAdminDailyAbstractV1227 = function() {
    const termSel = document.getElementById("admAbstractTermSelectV1227");
    const filtSel = document.getElementById("admAbstractFilterSelectV1227");
    const termKey = (termSel && termSel.value) || (typeof _activeMidTermTermKey !== "undefined" ? _activeMidTermTermKey : "2026_HALF_YEARLY");
    const filterMode = (filtSel && filtSel.value) || "COMPLETED_ONLY";
    const built = _buildPrintableAbstractSheetHtml(termKey, filterMode, new Date());
    const w = window.open("", "_blank", "width=1200,height=800");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>CEOSVG Daily Result Analysis Abstract</title><style>@page{size:A4 landscape;margin:8mm;}body{margin:0;background:#fff;}</style></head><body>${built.html}<script>window.onload=function(){window.print();};</script></body></html>`);
    w.document.close();
  };
})();


// ============================================================================
// CEOSVG v11.68: R2_SCHOOL WISE REPORT (PREVIEW MODAL + MULTI-PAGE A4 LANDSCAPE PDF + CSV)
// Exact layout matching R2_School wise Report.pdf (10th & 12th)
// ============================================================================
(function initAdminR2SchoolWiseReportV1234() {
  const EXAM_EN_LABELS = {
    "2026_MIDTERM_1": "First Mid-Term",
    "2026_QUARTERLY": "Quarterly",
    "2026_MIDTERM_2": "Second Mid-Term",
    "2026_HALF_YEARLY": "Half Yearly",
    "2027_REVISION_1": "First Revision",
    "2027_REVISION_2": "Second Revision",
    "2027_REVISION_3": "Third Revision",
    "2027_SPECIAL_MODEL": "Special Model"
  };

  function _esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function _formatStamp(nowObj) {
    const d = nowObj instanceof Date ? nowObj : new Date();
    const pad = n => String(n).padStart(2, "0");
    const dd = pad(d.getDate()), mm = pad(d.getMonth() + 1), yyyy = d.getFullYear();
    let hr = d.getHours();
    const ampm = hr >= 12 ? "PM" : "AM";
    hr = hr % 12; if (hr === 0) hr = 12;
    return {
      dateStr: `${dd}-${mm}-${yyyy}`,
      dateTimeStr: `${dd}-${mm}-${yyyy} ${pad(hr)}:${pad(d.getMinutes())}:${pad(d.getSeconds())} ${ampm}`,
      fileDate: `${yyyy}-${mm}-${dd}`
    };
  }

  function _isFullyMarksEntered(c) {
    if (!c) return false;
    if (c.rec && c.rec.isSubmitted) return true;
    const emisT = Number((c.emis && c.emis.t) || 0);
    if (emisT <= 0) return false;
    const acc = Number((c.appeared && c.appeared.t) || 0) + Number((c.la && c.la.t) || 0) + Number((c.ab && c.ab.t) || 0) + Number((c.hb && c.hb.t) || 0);
    return acc >= emisT;
  }

  function _collectR2Data(stdStr, termKey, filterMode, blkFilter, mgmtFilter, sortBy) {
    const is12 = String(stdStr) === "12";
    const schools = is12
      ? (typeof getHssSchoolsListFor12th === "function" ? getHssSchoolsListFor12th() : [])
      : (typeof getHighAndHigherSecSchoolsList === "function" ? getHighAndHigherSecSchoolsList() : []);

    const rows = [];
    schools.forEach(s => {
      if (blkFilter && String(s.block || "") !== blkFilter) return;
      if (mgmtFilter && String(s.mgmt1 || "") !== mgmtFilter) return;
      const c = typeof computeSchoolExamResultAnalysis === "function"
        ? computeSchoolExamResultAnalysis(s.uNo, termKey, is12 ? "12" : "10")
        : null;
      if (!c) return;
      const isDone = Boolean(c.hasStudentEntries || (c.rec && c.rec.isSubmitted));
      const isFull = _isFullyMarksEntered(c);
      if (filterMode === "COMPLETED_ONLY" && !isFull) return;
      if (filterMode === "FINAL_ONLY" && !(c.rec && c.rec.isSubmitted)) return;
      if (filterMode === "ALL_ENTERED" && !isDone) return;

      const pub = (typeof window.getAdminPub3YrPassPctForSchoolV1002 === "function")
        ? (window.getAdminPub3YrPassPctForSchoolV1002(s.uNo, is12 ? "12" : "10") || {})
        : {};
      const subs = c.subStats || {};
      const failSubArr = is12
        ? [
            Number((subs.LANG && subs.LANG.failed) || 0),
            Number((subs.ENG && subs.ENG.failed) || 0),
            Number((subs.PHY && subs.PHY.failed) || 0),
            Number((subs.CHE && subs.CHE.failed) || 0),
            Number((subs.MAT && subs.MAT.failed) || 0),
            Number((subs.ECO && subs.ECO.failed) || 0),
            Number((subs.ACC && subs.ACC.failed) || 0)
          ]
        : [
            Number((subs.TAMIL && subs.TAMIL.failed) || 0),
            Number((subs.ENGLISH && subs.ENGLISH.failed) || 0),
            Number((subs.MATHS && subs.MATHS.failed) || 0),
            Number((subs.SCIENCE && subs.SCIENCE.failed) || 0),
            Number((subs.SOCIAL && subs.SOCIAL.failed) || 0)
          ];

      const fc = c.failedSubCounts || {};
      rows.push({
        uNo: String(s.uNo || ""),
        uNum: parseInt(s.uNo, 10) || 0,
        name: String(s.nameEn || s.nameTa || ""),
        nameTa: String(s.nameTa || s.nameEn || ""),
        block: String(s.block || ""),
        mgmt: String(s.mgmt1 || ""),
        isDone,
        emis: Number((c.emis && c.emis.t) || 0),
        la: isDone ? Number((c.la && c.la.t) || 0) : 0,
        ab: isDone ? Number((c.ab && c.ab.t) || 0) : 0,
        hb: isDone ? Number((c.hb && c.hb.t) || 0) : 0,
        appear: isDone ? Number((c.appeared && c.appeared.t) || 0) : 0,
        pass: isDone ? Number((c.passed && c.passed.t) || 0) : 0,
        fail: isDone ? Number((c.failed && c.failed.t) || 0) : 0,
        passPctNum: isDone ? Number(c.passPctNum || 0) : -1,
        passPctStr: isDone ? String(c.passPctStr || "0%") : "-",
        y2526: pub.y2526 || "-",
        y2425: pub.y2425 || "-",
        y2324: pub.y2324 || "-",
        firstMark: isDone ? Number(c.schoolFirstMark || 0) : 0,
        avgMark: isDone ? Number(c.schoolAvgMark100 || 0) : 0,
        s1: isDone ? Number(fc.s1 || 0) : 0,
        s2: isDone ? Number(fc.s2 || 0) : 0,
        s3: isDone ? Number(fc.s3 || 0) : 0,
        s4: isDone ? Number(fc.s4 || 0) : 0,
        sAll: isDone ? (is12 ? (Number(fc.s5 || 0) + Number(fc.s6 || 0)) : Number(fc.s5 || 0)) : 0,
        subFails: isDone ? failSubArr : failSubArr.map(() => 0)
      });
    });

    // Sort
    if (sortBy === "PASS_DESC") {
      rows.sort((a, b) => (b.passPctNum - a.passPctNum) || (b.appear - a.appear) || (a.uNum - b.uNum));
    } else if (sortBy === "PASS_ASC") {
      rows.sort((a, b) => (a.passPctNum - b.passPctNum) || (a.uNum - b.uNum));
    } else if (sortBy === "AVG_DESC") {
      rows.sort((a, b) => (b.avgMark - a.avgMark) || (b.passPctNum - a.passPctNum) || (a.uNum - b.uNum));
    } else if (sortBy === "BLOCK_UNO") {
      rows.sort((a, b) => a.block.localeCompare(b.block) || (a.uNum - b.uNum));
    } else {
      rows.sort((a, b) => a.uNum - b.uNum);
    }

    // Totals
    const tot = {
      emis: 0, la: 0, ab: 0, hb: 0, appear: 0, pass: 0, fail: 0,
      firstMark: 0, avgSum: 0, avgCount: 0,
      s1: 0, s2: 0, s3: 0, s4: 0, sAll: 0,
      subFails: is12 ? [0,0,0,0,0,0,0] : [0,0,0,0,0]
    };
    rows.forEach(r => {
      tot.emis += r.emis; tot.la += r.la; tot.ab += r.ab; tot.hb += r.hb;
      tot.appear += r.appear; tot.pass += r.pass; tot.fail += r.fail;
      if (r.firstMark > tot.firstMark) tot.firstMark = r.firstMark;
      if (r.isDone && r.avgMark > 0) { tot.avgSum += r.avgMark; tot.avgCount++; }
      tot.s1 += r.s1; tot.s2 += r.s2; tot.s3 += r.s3; tot.s4 += r.s4; tot.sAll += r.sAll;
      r.subFails.forEach((v, i) => { tot.subFails[i] += v; });
    });
    tot.passPctStr = tot.appear > 0 ? ((tot.pass / tot.appear) * 100).toFixed(2) + "%" : "0.00%";
    tot.avgMarkStr = tot.avgCount > 0 ? (tot.avgSum / tot.avgCount).toFixed(1) : "-";

    return { is12, rows, tot, totalDistrictSchools: schools.length };
  }

  function _buildR2TableChunkHtml(data, sliceRows, startSn, includeTotal, stdStr, termKey, filterLabel, stamp, pageNum, totalPages) {
    const is12 = data.is12;
    const examEn = EXAM_EN_LABELS[termKey] || "Half Yearly";
    const subHeaders = is12
      ? ["LANG", "ENG", "PHY", "CHE", "MAT", "ECO", "ACC"]
      : ["TAMIL", "ENGLISH", "MATHS", "SCIENCE", "SOCIAL SCI."];
    const totalCols = 3 + 13 + 5 + subHeaders.length;
    const bdr = "border:1px solid #0f172a;";
    const vTh = `${bdr} padding:4px 2px; text-align:center; vertical-align:bottom; font-size:9.5px; font-weight:800; line-height:1.1; height:86px;`;
    const vDiv = "writing-mode:vertical-rl; transform:rotate(180deg); white-space:nowrap; margin:0 auto;";

    const rowsHtml = sliceRows.map((r, i) => {
      const bg = (i % 2 === 1) ? "#eff6ff" : "#ffffff";
      const cell = `${bdr} padding:3px 3px; text-align:center; font-size:9.5px; font-weight:700; font-variant-numeric:tabular-nums; background:${bg};`;
      const yCell = `${bdr} padding:3px 3px; text-align:center; font-size:9.5px; font-weight:900; font-variant-numeric:tabular-nums; background:#fef08a; color:#0f172a;`;
      const cCell = `${bdr} padding:3px 2px; text-align:center; font-size:9px; font-weight:700; font-variant-numeric:tabular-nums; background:#fef9e7; color:#334155;`;
      return `
        <tr>
          <td style="${cell} font-weight:800;">${startSn + i}</td>
          <td style="${cell} font-weight:900; color:#9a3412;">${_esc(r.uNo)}</td>
          <td style="${bdr} padding:3px 5px; text-align:left; font-size:9.3px; font-weight:800; color:#0f172a; background:${bg}; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:215px;">${_esc(r.name)}</td>
          <td style="${cell}">${r.emis}</td>
          <td style="${cell}">${r.isDone ? r.la : "-"}</td>
          <td style="${cell}">${r.isDone ? r.ab : "-"}</td>
          <td style="${cell}">${r.isDone ? r.hb : "-"}</td>
          <td style="${cell} color:#1d4ed8; font-weight:900;">${r.isDone ? r.appear : "-"}</td>
          <td style="${cell} color:#15803d; font-weight:900;">${r.isDone ? r.pass : "-"}</td>
          <td style="${cell} color:#dc2626; font-weight:900;">${r.isDone ? r.fail : "-"}</td>
          <td style="${yCell}">${_esc(r.passPctStr)}</td>
          <td style="${cCell}">${_esc(r.y2526)}</td>
          <td style="${cCell}">${_esc(r.y2425)}</td>
          <td style="${cCell}">${_esc(r.y2324)}</td>
          <td style="${cell} font-weight:900; color:#4c1d95;">${r.isDone ? r.firstMark : "-"}</td>
          <td style="${yCell}">${r.isDone ? r.avgMark : "-"}</td>
          <td style="${cell}">${r.isDone ? r.s1 : "-"}</td>
          <td style="${cell}">${r.isDone ? r.s2 : "-"}</td>
          <td style="${cell}">${r.isDone ? r.s3 : "-"}</td>
          <td style="${cell}">${r.isDone ? r.s4 : "-"}</td>
          <td style="${cell}">${r.isDone ? r.sAll : "-"}</td>
          ${r.subFails.map(v => `<td style="${cell}">${r.isDone ? v : "-"}</td>`).join("")}
        </tr>
      `;
    }).join("");

    const t = data.tot;
    const tCell = `${bdr} padding:4px 3px; text-align:center; font-size:10px; font-weight:900; background:#e2e8f0; color:#0f172a; font-variant-numeric:tabular-nums;`;
    const totalRowHtml = includeTotal ? `
      <tr>
        <td style="${tCell}"></td>
        <td style="${tCell}"></td>
        <td style="${bdr} padding:4px 6px; text-align:left; font-size:10.5px; font-weight:900; background:#e2e8f0; color:#0f172a;">TOTAL (${data.rows.length} Schools)</td>
        <td style="${tCell}">${t.emis.toLocaleString("en-IN")}</td>
        <td style="${tCell}">${t.la}</td>
        <td style="${tCell}">${t.ab}</td>
        <td style="${tCell}">${t.hb}</td>
        <td style="${tCell} color:#1d4ed8;">${t.appear.toLocaleString("en-IN")}</td>
        <td style="${tCell} color:#15803d;">${t.pass.toLocaleString("en-IN")}</td>
        <td style="${tCell} color:#b91c1c;">${t.fail.toLocaleString("en-IN")}</td>
        <td style="${bdr} padding:4px 3px; text-align:center; font-size:10px; font-weight:900; background:#fde047; color:#0f172a;">${t.passPctStr}</td>
        <td style="${tCell} background:#fef3c7;">-</td>
        <td style="${tCell} background:#fef3c7;">-</td>
        <td style="${tCell} background:#fef3c7;">-</td>
        <td style="${tCell} color:#4c1d95;">${t.firstMark || "-"}</td>
        <td style="${bdr} padding:4px 3px; text-align:center; font-size:10px; font-weight:900; background:#fde047; color:#0f172a;">${t.avgMarkStr}</td>
        <td style="${tCell}">${t.s1}</td>
        <td style="${tCell}">${t.s2}</td>
        <td style="${tCell}">${t.s3}</td>
        <td style="${tCell}">${t.s4}</td>
        <td style="${tCell}">${t.sAll}</td>
        ${t.subFails.map(v => `<td style="${tCell}">${v}</td>`).join("")}
      </tr>
    ` : "";

    return `
      <div style="font-family:'Segoe UI',Arial,sans-serif; color:#0f172a; background:#ffffff; padding:8px 10px 6px; box-sizing:border-box;">
        <div style="display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:5px;">
          <div style="font-size:13px; font-weight:900; color:#0f172a; letter-spacing:0.3px;">CHIEF EDUCATIONAL OFFICE, SIVAGANGAI DISTRICT</div>
          <div style="font-size:10px; font-weight:800; color:#475569;">R2_School Wise Report • ${_esc(filterLabel)} • As on ${stamp.dateStr}${totalPages ? ` • Page ${pageNum}/${totalPages}` : ""}</div>
        </div>
        <table style="width:100%; border-collapse:collapse; table-layout:auto;">
          <thead>
            <tr>
              <th rowspan="3" style="${bdr} width:26px; text-align:center; font-size:10px; font-weight:900; background:#f8fafc;">S.<br>No</th>
              <th rowspan="3" style="${bdr} width:34px; text-align:center; font-size:10px; font-weight:900; background:#f8fafc;">Un.<br>No</th>
              <th rowspan="3" style="${bdr} min-width:175px; text-align:center; font-size:11px; font-weight:900; background:#f8fafc;">Name of the School</th>
              <th colspan="${totalCols - 3}" style="${bdr} padding:5px 6px; text-align:center; font-size:12.5px; font-weight:900; background:#ffffff; color:#0f172a;">${is12 ? "12th" : "10th"} Standard ${examEn} Examination - Result Analysis Report</th>
            </tr>
            <tr>
              <th rowspan="2" style="${vTh} background:#ffffff;"><div style="${vDiv}">No.of Students</div></th>
              <th rowspan="2" style="${vTh} background:#ffffff;"><div style="${vDiv}">Long Absent</div></th>
              <th rowspan="2" style="${vTh} background:#ffffff;"><div style="${vDiv}">Absent</div></th>
              <th rowspan="2" style="${vTh} background:#ffffff;"><div style="${vDiv}">Home Based</div></th>
              <th rowspan="2" style="${vTh} background:#ffffff;"><div style="${vDiv}">Appear</div></th>
              <th rowspan="2" style="${vTh} background:#ffffff;"><div style="${vDiv}">Pass</div></th>
              <th rowspan="2" style="${vTh} background:#ffffff;"><div style="${vDiv}">Fail</div></th>
              <th rowspan="2" style="${bdr} padding:4px 3px; text-align:center; font-size:10.5px; font-weight:900; background:#fef08a;">Pass<br>%</th>
              <th rowspan="2" style="${vTh} background:#fef3c7;"><div style="${vDiv}">2025-26 Public<br>Pass %</div></th>
              <th rowspan="2" style="${vTh} background:#fef3c7;"><div style="${vDiv}">2024-25 Public<br>Pass %</div></th>
              <th rowspan="2" style="${vTh} background:#fef3c7;"><div style="${vDiv}">2023-24 Public<br>Pass %</div></th>
              <th rowspan="2" style="${bdr} padding:4px 3px; text-align:center; font-size:9.5px; font-weight:900; background:#ffffff;">School<br>First<br>Mark</th>
              <th rowspan="2" style="${bdr} padding:4px 3px; text-align:center; font-size:9.5px; font-weight:900; background:#fef08a;">School<br>Average<br>Mark</th>
              <th colspan="5" style="${bdr} padding:3px 4px; text-align:center; font-size:9.5px; font-weight:900; background:#ffedd5;">No.of Failed Students</th>
              <th colspan="${subHeaders.length}" style="${bdr} padding:3px 4px; text-align:center; font-size:9.5px; font-weight:900; background:#ffedd5;">Subject wise Fail</th>
            </tr>
            <tr>
              <th style="${vTh} height:74px; background:#fff7ed;"><div style="${vDiv}">Single Subject</div></th>
              <th style="${vTh} height:74px; background:#fff7ed;"><div style="${vDiv}">Two Subject</div></th>
              <th style="${vTh} height:74px; background:#fff7ed;"><div style="${vDiv}">Three Subject</div></th>
              <th style="${vTh} height:74px; background:#fff7ed;"><div style="${vDiv}">Four Subject</div></th>
              <th style="${vTh} height:74px; background:#fff7ed;"><div style="${vDiv}">All Subject</div></th>
              ${subHeaders.map(sh => `<th style="${vTh} height:74px; background:#fff7ed;"><div style="${vDiv}">${sh}</div></th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${rowsHtml || `<tr><td colspan="${totalCols}" style="${bdr} padding:18px; text-align:center; font-size:11px; color:#64748b; font-weight:800;">தேர்ந்தெடுத்த வடிகட்டிக்குப் பொருத்தமான பள்ளிகள் இல்லை.</td></tr>`}
            ${totalRowHtml}
          </tbody>
        </table>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px; padding-top:4px; border-top:1px solid #cbd5e1; font-size:9.5px; font-weight:800; color:#334155;">
          <span>🌐 Portal: https://portal.ceosvg.in &nbsp;|&nbsp; Chief Educational Office, Sivagangai</span>
          <span>🕒 Downloaded on: ${stamp.dateTimeStr}${totalPages ? ` &nbsp;|&nbsp; Page ${pageNum} of ${totalPages}` : ""}</span>
        </div>
      </div>
    `;
  }

  function _ensureR2Modal() {
    let modal = document.getElementById("admR2SchoolWiseModalV1234");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "admR2SchoolWiseModalV1234";
    modal.style.cssText = "display:none; position:fixed; inset:0; background:rgba(15,23,42,0.75); z-index:9960; overflow:auto; padding:12px; backdrop-filter:blur(2px);";
    modal.innerHTML = `
      <div style="max-width:1360px; margin:8px auto; background:#ffffff; border-radius:14px; border:1.5px solid #cbd5e1; box-shadow:0 24px 60px rgba(15,23,42,0.34); overflow:hidden;">
        <div style="background:linear-gradient(135deg,#0f172a,#1e3a8a); color:#ffffff; padding:12px 16px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
          <div>
            <div style="font-size:0.98rem; font-weight:900;">📑 R2_School Wise Result Analysis Report (10th &amp; 12th)</div>
            <div style="font-size:0.74rem; color:#bfdbfe; font-weight:700;">பள்ளி வாரியான தேர்ச்சி %, 3-ஆண்டு பொதுத்தேர்வு ஒப்பீடு, 1S–All Subject &amp; பாடவாரியான தோல்வி அறிக்கை</div>
          </div>
          <button type="button" onclick="document.getElementById('admR2SchoolWiseModalV1234').style.display='none'" style="cursor:pointer; background:rgba(255,255,255,0.16); color:#fff; border:1px solid rgba(255,255,255,0.3); border-radius:8px; padding:5px 12px; font-weight:900; font-size:0.80rem;">✕ மூடு</button>
        </div>

        <div style="background:#f8fafc; border-bottom:1px solid #e2e8f0; padding:10px 14px; display:flex; flex-wrap:wrap; gap:8px; align-items:center; justify-content:space-between;">
          <div style="display:flex; flex-wrap:wrap; gap:7px; align-items:center;">
            <select id="admR2StdSelV1234" onchange="window.renderAdminR2SchoolWiseReportV1234()" style="padding:5px 8px; border-radius:7px; border:1px solid #cbd5e1; font-size:0.78rem; font-weight:900; color:#0f294a; background:#fff;">
              <option value="10">📘 10th Std</option>
              <option value="12">📙 12th Std</option>
            </select>
            <select id="admR2TermSelV1234" onchange="window.renderAdminR2SchoolWiseReportV1234()" style="padding:5px 8px; border-radius:7px; border:1px solid #cbd5e1; font-size:0.78rem; font-weight:800; color:#0f294a; background:#fff;">
              <option value="2026_MIDTERM_1">1. முதல் இடைப்பருவத்தேர்வு</option>
              <option value="2026_QUARTERLY">2. காலாண்டுத்தேர்வு</option>
              <option value="2026_MIDTERM_2">3. இரண்டாம் இடைப்பருவத்தேர்வு</option>
              <option value="2026_HALF_YEARLY" selected>4. அரையாண்டுத்தேர்வு</option>
              <option value="2027_REVISION_1">5. முதல் திருப்புதல் தேர்வு</option>
              <option value="2027_REVISION_2">6. இரண்டாம் திருப்புதல் தேர்வு</option>
              <option value="2027_REVISION_3">7. மூன்றாம் திருப்புதல் தேர்வு</option>
              <option value="2027_SPECIAL_MODEL">8. சிறப்பு மாதிரித்தேர்வு</option>
            </select>
            <select id="admR2FilterSelV1234" onchange="window.renderAdminR2SchoolWiseReportV1234()" style="padding:5px 8px; border-radius:7px; border:1px solid #cbd5e1; font-size:0.78rem; font-weight:800; color:#0f294a; background:#fff;">
              <option value="COMPLETED_ONLY" selected>✅ முழுமையாகப் பதிவு செய்த பள்ளிகள் (0 Pending)</option>
              <option value="ALL_ENTERED">📝 பதிவு தொடங்கிய அனைத்துப் பள்ளிகள்</option>
              <option value="FINAL_ONLY">🔒 Final Submit செய்த பள்ளிகள் மட்டும்</option>
              <option value="ALL_SCHOOLS">🏫 மாவட்டத்தின் அனைத்துப் பள்ளிகள்</option>
            </select>
            <select id="admR2BlockSelV1234" onchange="window.renderAdminR2SchoolWiseReportV1234()" style="padding:5px 8px; border-radius:7px; border:1px solid #cbd5e1; font-size:0.78rem; font-weight:800; color:#0f294a; background:#fff;">
              <option value="">அனைத்து 12 ஒன்றியங்கள்</option>
            </select>
            <select id="admR2MgmtSelV1234" onchange="window.renderAdminR2SchoolWiseReportV1234()" style="padding:5px 8px; border-radius:7px; border:1px solid #cbd5e1; font-size:0.78rem; font-weight:800; color:#0f294a; background:#fff;">
              <option value="">அனைத்து நிர்வாகம்</option>
              <option value="1G">1G - Government</option>
              <option value="2A">2A - Aided</option>
              <option value="3P">3P - Private</option>
            </select>
            <select id="admR2SortSelV1234" onchange="window.renderAdminR2SchoolWiseReportV1234()" style="padding:5px 8px; border-radius:7px; border:1px solid #cbd5e1; font-size:0.78rem; font-weight:800; color:#0f294a; background:#fff;">
              <option value="UNO">வரிசை: U.No</option>
              <option value="PASS_DESC">வரிசை: Pass % (அதிகம் → குறைவு)</option>
              <option value="PASS_ASC">வரிசை: Pass % (குறைவு → அதிகம்)</option>
              <option value="AVG_DESC">வரிசை: School Avg (அதிகம்)</option>
              <option value="BLOCK_UNO">வரிசை: ஒன்றியம் → U.No</option>
            </select>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:6px; align-items:center;">
            <button type="button" id="admR2PdfBtnV1234" onclick="window.downloadAdminR2SchoolWisePdfV1234(this)" style="cursor:pointer; border:none; border-radius:8px; padding:6px 13px; background:linear-gradient(135deg,#dc2626,#b91c1c); color:#fff; font-size:0.78rem; font-weight:900; box-shadow:0 2px 8px rgba(185,28,28,0.28);">📥 நேரடி PDF (A4 Landscape)</button>
            <button type="button" onclick="window.exportAdminR2SchoolWiseCsvV1234()" style="cursor:pointer; border:1px solid #15803d; border-radius:8px; padding:6px 12px; background:#ecfdf5; color:#15803d; font-size:0.78rem; font-weight:900;">📊 Excel / CSV</button>
            <button type="button" onclick="window.printAdminR2SchoolWiseV1234()" style="cursor:pointer; border:1px solid #cbd5e1; border-radius:8px; padding:6px 11px; background:#fff; color:#0f294a; font-size:0.78rem; font-weight:800;">🖨️ அச்சிடு</button>
          </div>
        </div>

        <div id="admR2PreviewWrapV1234" style="padding:10px 14px 16px; max-height:74vh; overflow:auto; background:#f1f5f9;">
          <div id="admR2PreviewInnerV1234" style="background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; overflow-x:auto;"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    return modal;
  }

  function _getR2Params() {
    const stdStr = (document.getElementById("admR2StdSelV1234") && document.getElementById("admR2StdSelV1234").value) || "10";
    const termKey = (document.getElementById("admR2TermSelV1234") && document.getElementById("admR2TermSelV1234").value) || "2026_HALF_YEARLY";
    const filterMode = (document.getElementById("admR2FilterSelV1234") && document.getElementById("admR2FilterSelV1234").value) || "COMPLETED_ONLY";
    const blkFilter = (document.getElementById("admR2BlockSelV1234") && document.getElementById("admR2BlockSelV1234").value) || "";
    const mgmtFilter = (document.getElementById("admR2MgmtSelV1234") && document.getElementById("admR2MgmtSelV1234").value) || "";
    const sortBy = (document.getElementById("admR2SortSelV1234") && document.getElementById("admR2SortSelV1234").value) || "UNO";
    const fLabels = {
      "COMPLETED_ONLY": "Fully Completed Schools",
      "ALL_ENTERED": "All Entered Schools",
      "FINAL_ONLY": "Final Submitted Only",
      "ALL_SCHOOLS": "All District Schools"
    };
    const parts = [fLabels[filterMode] || filterMode];
    if (blkFilter) parts.push("Block: " + blkFilter);
    if (mgmtFilter) parts.push("Mgmt: " + mgmtFilter);
    return { stdStr, termKey, filterMode, blkFilter, mgmtFilter, sortBy, filterLabel: parts.join(" | ") };
  }

  window.renderAdminR2SchoolWiseReportV1234 = function() {
    const p = _getR2Params();
    const data = _collectR2Data(p.stdStr, p.termKey, p.filterMode, p.blkFilter, p.mgmtFilter, p.sortBy);
    const stamp = _formatStamp(new Date());
    const inner = document.getElementById("admR2PreviewInnerV1234");
    if (inner) {
      inner.innerHTML = _buildR2TableChunkHtml(data, data.rows, 1, true, p.stdStr, p.termKey, p.filterLabel, stamp, 0, 0);
    }
  };

  window.openAdminR2SchoolWiseReportModalV1234 = function() {
    const modal = _ensureR2Modal();
    const blkSel = document.getElementById("admR2BlockSelV1234");
    if (blkSel && blkSel.options.length <= 1 && typeof getHighAndHigherSecSchoolsList === "function") {
      const blocks = Array.from(new Set(getHighAndHigherSecSchoolsList().map(s => s.block).filter(Boolean))).sort();
      blkSel.innerHTML = `<option value="">அனைத்து 12 ஒன்றியங்கள்</option>` + blocks.map(b => `<option value="${_esc(b)}">${_esc(b)}</option>`).join("");
    }
    const stdSel = document.getElementById("admR2StdSelV1234");
    if (stdSel && typeof _activeResultAnalysisStd !== "undefined") stdSel.value = String(_activeResultAnalysisStd) === "12" ? "12" : "10";
    const termSel = document.getElementById("admR2TermSelV1234");
    const curTerm = (document.getElementById("admMidTermExamSelect") && document.getElementById("admMidTermExamSelect").value)
      || (typeof _activeMidTermTermKey !== "undefined" ? _activeMidTermTermKey : "2026_HALF_YEARLY");
    if (termSel && curTerm) termSel.value = curTerm;
    modal.style.display = "block";
    window.renderAdminR2SchoolWiseReportV1234();
  };

  window.downloadAdminR2SchoolWisePdfV1234 = async function(btnEl) {
    const p = _getR2Params();
    const data = _collectR2Data(p.stdStr, p.termKey, p.filterMode, p.blkFilter, p.mgmtFilter, p.sortBy);
    const stamp = _formatStamp(new Date());
    if (!data.rows.length) {
      if (typeof showToast === "function") showToast("⚠️ PDF உருவாக்கப் பொருத்தமான பள்ளிகள் இல்லை.", "#d97706");
      return;
    }

    let jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF || null;
    if (!jsPDFCtor || typeof window.html2canvas !== "function") {
      window.printAdminR2SchoolWiseV1234();
      return;
    }

    const origTxt = btnEl ? btnEl.innerHTML : "";
    if (btnEl) { btnEl.disabled = true; btnEl.innerHTML = "⏳ PDF பக்கங்கள் உருவாகின்றன..."; }

    const ROWS_PER_PAGE = 24;
    const chunks = [];
    for (let i = 0; i < data.rows.length; i += ROWS_PER_PAGE) {
      chunks.push({ startSn: i + 1, rows: data.rows.slice(i, i + ROWS_PER_PAGE) });
    }
    const totalPages = chunks.length;
    const RENDER_W = 1320;
    const pdfDoc = new jsPDFCtor({ orientation: "landscape", unit: "mm", format: "a4", compress: true });
    const pageW = 297, pageH = 210, marginX = 5, marginY = 5;
    const maxW = pageW - marginX * 2, maxH = pageH - marginY * 2;

    const tempWrap = document.createElement("div");
    tempWrap.style.cssText = `position:absolute; left:0; top:0; width:${RENDER_W}px; background:#ffffff; z-index:-9999; opacity:0.01; pointer-events:none;`;
    document.body.appendChild(tempWrap);

    try {
      for (let pi = 0; pi < chunks.length; pi++) {
        if (btnEl) btnEl.innerHTML = `⏳ பக்கம் ${pi + 1}/${totalPages}...`;
        const ch = chunks[pi];
        const isLast = (pi === chunks.length - 1);
        tempWrap.innerHTML = _buildR2TableChunkHtml(data, ch.rows, ch.startSn, isLast, p.stdStr, p.termKey, p.filterLabel, stamp, pi + 1, totalPages);
        await new Promise(r => setTimeout(r, 35));
        const canvas = await window.html2canvas(tempWrap.firstElementChild, {
          scale: 2, useCORS: true, backgroundColor: "#ffffff",
          width: RENDER_W, windowWidth: RENDER_W, scrollX: 0, scrollY: 0, logging: false
        });
        if (pi > 0) pdfDoc.addPage("a4", "landscape");
        pdfDoc.setFillColor(255, 255, 255);
        pdfDoc.rect(0, 0, pageW, pageH, "F");
        const ratio = Math.min(maxW / canvas.width, maxH / canvas.height);
        const drawW = canvas.width * ratio;
        const drawH = canvas.height * ratio;
        pdfDoc.addImage(canvas.toDataURL("image/jpeg", 0.94), "JPEG", (pageW - drawW) / 2, marginY, drawW, drawH, undefined, "FAST");
      }
      const fname = `R2_School_Wise_${p.stdStr}th_${p.termKey}_${stamp.fileDate}.pdf`;
      pdfDoc.save(fname);
      if (typeof showToast === "function") showToast(`✅ R2_School Wise PDF (${totalPages} பக்கங்கள்) பதிவிறக்கம் செய்யப்பட்டது!`, "#15803d");
    } catch (err) {
      console.error("R2 PDF error:", err);
      if (typeof showToast === "function") showToast("⚠️ R2 PDF பிழை: " + (err && err.message ? err.message : err), "#dc2626");
    } finally {
      if (tempWrap.parentNode) tempWrap.parentNode.removeChild(tempWrap);
      if (btnEl) { btnEl.disabled = false; btnEl.innerHTML = origTxt || "📥 நேரடி PDF (A4 Landscape)"; }
    }
  };

  window.exportAdminR2SchoolWiseCsvV1234 = function() {
    const p = _getR2Params();
    const data = _collectR2Data(p.stdStr, p.termKey, p.filterMode, p.blkFilter, p.mgmtFilter, p.sortBy);
    const stamp = _formatStamp(new Date());
    const subHdr = data.is12
      ? ["LANG_Fail", "ENG_Fail", "PHY_Fail", "CHE_Fail", "MAT_Fail", "ECO_Fail", "ACC_Fail"]
      : ["TAMIL_Fail", "ENGLISH_Fail", "MATHS_Fail", "SCIENCE_Fail", "SOCIAL_SCI_Fail"];
    const hdr = [
      "S.No", "Un.No", "Name of the School", "Block", "Mgmt",
      "No.of Students", "Long Absent", "Absent", "Home Based", "Appear", "Pass", "Fail", "Pass %",
      "2025-26 Public Pass %", "2024-25 Public Pass %", "2023-24 Public Pass %",
      "School First Mark", "School Average Mark",
      "Single Subject", "Two Subject", "Three Subject", "Four Subject", "All Subject",
      ...subHdr
    ];
    const csvEsc = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const lines = [hdr.map(csvEsc).join(",")];
    data.rows.forEach((r, idx) => {
      lines.push([
        idx + 1, r.uNo, r.name, r.block, r.mgmt,
        r.emis, r.la, r.ab, r.hb, r.appear, r.pass, r.fail, r.passPctStr,
        r.y2526, r.y2425, r.y2324, r.firstMark, r.avgMark,
        r.s1, r.s2, r.s3, r.s4, r.sAll, ...r.subFails
      ].map(csvEsc).join(","));
    });
    const t = data.tot;
    lines.push([
      "", "", `TOTAL (${data.rows.length} Schools)`, "", "",
      t.emis, t.la, t.ab, t.hb, t.appear, t.pass, t.fail, t.passPctStr,
      "", "", "", t.firstMark, t.avgMarkStr,
      t.s1, t.s2, t.s3, t.s4, t.sAll, ...t.subFails
    ].map(csvEsc).join(","));

    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `R2_School_Wise_${p.stdStr}th_${p.termKey}_${stamp.fileDate}.csv`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 400);
    if (typeof showToast === "function") showToast("✅ R2_School Wise Excel/CSV பதிவிறக்கம் செய்யப்பட்டது!", "#15803d");
  };

  window.printAdminR2SchoolWiseV1234 = function() {
    const p = _getR2Params();
    const data = _collectR2Data(p.stdStr, p.termKey, p.filterMode, p.blkFilter, p.mgmtFilter, p.sortBy);
    const stamp = _formatStamp(new Date());
    const html = _buildR2TableChunkHtml(data, data.rows, 1, true, p.stdStr, p.termKey, p.filterLabel, stamp, 0, 0);
    const w = window.open("", "_blank", "width=1300,height=850");
    if (!w) return;
    w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>R2_School Wise Report</title><style>@page{size:A4 landscape;margin:6mm;}body{margin:0;background:#fff;}thead{display:table-header-group;}tr{page-break-inside:avoid;}</style></head><body>${html}<script>window.onload=function(){window.print();};</script></body></html>`);
    w.document.close();
  };
})();