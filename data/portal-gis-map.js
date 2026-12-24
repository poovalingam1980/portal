// ============================================================================
// CEOSVG v1.03: SIVAGANGAI DISTRICT EDUCATIONAL ADMINISTRATIVE GIS MAP
// Zero-API-Key Leaflet.js + OpenStreetMap / Esri Satellite / CartoDB Voyager
// Features: 309 Schools, 12 Blocks, 10th/12th Pass % Heatmap, Exam Centres,
//           5/10/15 km Haversine Radius Tool, Multi-Stop Inspection Route, GPS Audit
// ============================================================================
(function initCeosvgDistrictGisMapV100() {
  let _leafletPromise = null;
  let _map = null;
  let _tileLayers = null;
  let _activeTileKey = "OSM";
  let _markersLayer = null;
  let _radiusLayer = null;
  let _routeLayer = null;
  let _activeMode = "MGMT"; // MGMT | PASS10 | PASS12 | CENTRES
  let _radiusKm = 10;
  let _selectedRadiusUNo = "";
  let _routeStops = []; // array of school objects
  let _schoolPointsCache = [];
  let _markerByUNo = {};

  const SVG_CENTER = [9.8477, 78.4809]; // Sivagangai HQ
  const BOUNDS_CHECK = { minLat: 9.50, maxLat: 10.45, minLng: 78.00, maxLng: 79.15 };

  function _esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function _haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const toRad = d => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }


  function _injectGuaranteedLeafletCss() {
    if (document.getElementById("ceosvgLeafletCoreCssV103")) return;
    const st = document.createElement("style");
    st.id = "ceosvgLeafletCoreCssV103";
    st.textContent = `
      #ceosvgGisMapCanvasV100 { position: relative; overflow: hidden; background: #e2e8f0; outline: 0; font: 12px/1.4 'Segoe UI', Arial, sans-serif; }
      #ceosvgGisMapCanvasV100 .leaflet-pane,
      #ceosvgGisMapCanvasV100 .leaflet-tile,
      #ceosvgGisMapCanvasV100 .leaflet-marker-icon,
      #ceosvgGisMapCanvasV100 .leaflet-marker-shadow,
      #ceosvgGisMapCanvasV100 .leaflet-tile-container,
      #ceosvgGisMapCanvasV100 .leaflet-pane > svg,
      #ceosvgGisMapCanvasV100 .leaflet-pane > canvas,
      #ceosvgGisMapCanvasV100 .leaflet-zoom-box,
      #ceosvgGisMapCanvasV100 .leaflet-image-layer,
      #ceosvgGisMapCanvasV100 .leaflet-layer { position: absolute !important; left: 0; top: 0; }
      #ceosvgGisMapCanvasV100 .leaflet-container { overflow: hidden; }
      #ceosvgGisMapCanvasV100 .leaflet-tile,
      #ceosvgGisMapCanvasV100 .leaflet-marker-icon,
      #ceosvgGisMapCanvasV100 .leaflet-marker-shadow { -webkit-user-select: none; user-select: none; -webkit-user-drag: none; }
      #ceosvgGisMapCanvasV100 .leaflet-tile { filter: inherit; visibility: hidden; }
      #ceosvgGisMapCanvasV100 .leaflet-tile-loaded { visibility: inherit; }
      #ceosvgGisMapCanvasV100 img.leaflet-tile,
      #ceosvgGisMapCanvasV100 .leaflet-container img.leaflet-image-layer { max-width: none !important; max-height: none !important; width: 256px; height: 256px; padding: 0 !important; margin: 0 !important; border: none !important; }
      #ceosvgGisMapCanvasV100 .leaflet-tile-pane { z-index: 200; }
      #ceosvgGisMapCanvasV100 .leaflet-overlay-pane { z-index: 400; }
      #ceosvgGisMapCanvasV100 .leaflet-shadow-pane { z-index: 500; }
      #ceosvgGisMapCanvasV100 .leaflet-marker-pane { z-index: 600; }
      #ceosvgGisMapCanvasV100 .leaflet-tooltip-pane { z-index: 650; }
      #ceosvgGisMapCanvasV100 .leaflet-popup-pane { z-index: 700; }
      #ceosvgGisMapCanvasV100 .leaflet-map-pane canvas { z-index: 100; }
      #ceosvgGisMapCanvasV100 .leaflet-map-pane svg { z-index: 200; }
      #ceosvgGisMapCanvasV100 .leaflet-control { position: relative; z-index: 800; pointer-events: auto; }
      #ceosvgGisMapCanvasV100 .leaflet-top,
      #ceosvgGisMapCanvasV100 .leaflet-bottom { position: absolute; z-index: 1000; pointer-events: none; }
      #ceosvgGisMapCanvasV100 .leaflet-top { top: 0; }
      #ceosvgGisMapCanvasV100 .leaflet-right { right: 0; }
      #ceosvgGisMapCanvasV100 .leaflet-bottom { bottom: 0; }
      #ceosvgGisMapCanvasV100 .leaflet-left { left: 0; }
      #ceosvgGisMapCanvasV100 .leaflet-control { float: left; clear: both; }
      #ceosvgGisMapCanvasV100 .leaflet-right .leaflet-control { float: right; margin-right: 10px; }
      #ceosvgGisMapCanvasV100 .leaflet-left .leaflet-control { margin-left: 10px; }
      #ceosvgGisMapCanvasV100 .leaflet-top .leaflet-control { margin-top: 10px; }
      #ceosvgGisMapCanvasV100 .leaflet-bottom .leaflet-control { margin-bottom: 10px; }
      #ceosvgGisMapCanvasV100 .leaflet-bar { box-shadow: 0 2px 8px rgba(15,23,42,0.22); border-radius: 6px; overflow: hidden; border: 1px solid #cbd5e1; }
      #ceosvgGisMapCanvasV100 .leaflet-bar a { background: #fff; border-bottom: 1px solid #e2e8f0; width: 30px; height: 30px; line-height: 30px; display: block; text-align: center; text-decoration: none; color: #0f172a; font-weight: 900; font-size: 18px; cursor: pointer; }
      #ceosvgGisMapCanvasV100 .leaflet-bar a:hover { background: #f1f5f9; }
      #ceosvgGisMapCanvasV100 .leaflet-bar a:last-child { border-bottom: none; }
      #ceosvgGisMapCanvasV100 .leaflet-control-attribution { background: rgba(255,255,255,0.85); padding: 2px 6px; font-size: 10px; color: #334155; border-top-left-radius: 5px; }
      #ceosvgGisMapCanvasV100 .leaflet-control-attribution a { color: #0369a1; text-decoration: none; }
      #ceosvgGisMapCanvasV100 .leaflet-popup { position: absolute; text-align: center; margin-bottom: 20px; }
      #ceosvgGisMapCanvasV100 .leaflet-popup-content-wrapper { padding: 1px; text-align: left; border-radius: 12px; background: #fff; color: #0f172a; box-shadow: 0 8px 24px rgba(15,23,42,0.24); border: 1px solid #cbd5e1; }
      #ceosvgGisMapCanvasV100 .leaflet-popup-content { margin: 10px 12px; line-height: 1.35; }
      #ceosvgGisMapCanvasV100 .leaflet-popup-tip-container { width: 40px; height: 20px; position: absolute; left: 50%; margin-left: -20px; overflow: hidden; pointer-events: none; }
      #ceosvgGisMapCanvasV100 .leaflet-popup-tip { width: 17px; height: 17px; padding: 1px; margin: -10px auto 0; transform: rotate(45deg); background: #fff; box-shadow: 0 3px 10px rgba(0,0,0,0.2); }
      #ceosvgGisMapCanvasV100 .leaflet-popup-close-button { position: absolute; top: 4px; right: 6px; border: none; text-align: center; width: 22px; height: 22px; font: 18px/20px Tahoma, sans-serif; color: #64748b; text-decoration: none; background: transparent; cursor: pointer; }
      #ceosvgGisMapCanvasV100 .leaflet-tooltip { position: absolute; padding: 4px 8px; background: #0f172a; color: #fff; border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; white-space: nowrap; pointer-events: none; box-shadow: 0 3px 10px rgba(0,0,0,0.28); font-size: 11px; }
      #ceosvgGisMapCanvasV100 .leaflet-grab { cursor: grab; }
      #ceosvgGisMapCanvasV100 .leaflet-dragging .leaflet-grab { cursor: grabbing; }
      #ceosvgGisMapCanvasV100 .leaflet-interactive { cursor: pointer; }
    `;
    document.head.appendChild(st);
  }

  function _ensureLeafletLoaded() {
    _injectGuaranteedLeafletCss();
    if (window.L && typeof window.L.map === "function") return Promise.resolve(window.L);
    if (_leafletPromise) return _leafletPromise;
    _leafletPromise = new Promise((resolve, reject) => {
      const cssUrls = [
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css",
        "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css",
        "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
      ];
      const cssDone = new Promise(resCss => {
        if (document.getElementById("ceosvgLeafletCssV100")) { resCss(); return; }
        let cssIdx = 0;
        const timer = setTimeout(resCss, 2200);
        const loadCss = () => {
          if (cssIdx >= cssUrls.length) { clearTimeout(timer); resCss(); return; }
          const link = document.createElement("link");
          link.id = "ceosvgLeafletCssV100";
          link.rel = "stylesheet";
          link.href = cssUrls[cssIdx++];
          link.onload = () => { clearTimeout(timer); resCss(); };
          link.onerror = () => { link.remove(); loadCss(); };
          document.head.appendChild(link);
        };
        loadCss();
      });
      const jsUrls = [
        "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js",
        "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js",
        "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"
      ];
      let idx = 0;
      const tryNext = () => {
        if (window.L && typeof window.L.map === "function") { cssDone.then(() => resolve(window.L)); return; }
        if (idx >= jsUrls.length) {
          _leafletPromise = null;
          reject(new Error("இணைய இணைப்பு காரணமாக Leaflet வரைபடம் ஏற்ற முடியவில்லை."));
          return;
        }
        const sc = document.createElement("script");
        sc.src = jsUrls[idx++];
        sc.async = true;
        sc.onload = () => (window.L && typeof window.L.map === "function" ? cssDone.then(() => resolve(window.L)) : tryNext());
        sc.onerror = () => tryNext();
        document.head.appendChild(sc);
      };
      tryNext();
    });
    return _leafletPromise;
  }

  function _buildSchoolPoints() {
    const list = (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) ? masterSchools : [];
    const c10Map = {};
    const c12Map = {};
    if (typeof INITIAL_EXAM_CENTRES_10 !== "undefined" && Array.isArray(INITIAL_EXAM_CENTRES_10)) {
      INITIAL_EXAM_CENTRES_10.forEach(c => { if (c && c.uNo) c10Map[String(c.uNo).trim()] = c.centreNo || c.cNo || "10th Centre"; });
    }
    if (typeof INITIAL_EXAM_CENTRES !== "undefined" && Array.isArray(INITIAL_EXAM_CENTRES)) {
      INITIAL_EXAM_CENTRES.forEach(c => { if (c && c.uNo) c12Map[String(c.uNo).trim()] = c.centreNo || c.cNo || "12th Centre"; });
    }
    const termKey = (typeof _activeMidTermTermKey !== "undefined" && _activeMidTermTermKey) ? _activeMidTermTermKey : "2026_HALF_YEARLY";

    return list.map(s => {
      const uNo = String(s.uNo || "").trim();
      const extra = (typeof getSchoolExtra === "function") ? (getSchoolExtra(uNo) || {}) : {};
      const latRaw = s.latitude || extra.latitude || (extra.ebs2026 && extra.ebs2026.f1 && extra.ebs2026.f1.latitude) || "";
      const lngRaw = s.longitude || extra.longitude || (extra.ebs2026 && extra.ebs2026.f1 && extra.ebs2026.f1.longitude) || "";
      const lat = parseFloat(String(latRaw).replace(/[^\d.-]/g, ""));
      const lng = parseFloat(String(lngRaw).replace(/[^\d.-]/g, ""));
      const hasCoords = Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0;
      const inDistrict = hasCoords && lat >= BOUNDS_CHECK.minLat && lat <= BOUNDS_CHECK.maxLat && lng >= BOUNDS_CHECK.minLng && lng <= BOUNDS_CHECK.maxLng;

      let p10 = null, p12 = null;
      if (typeof computeSchoolExamResultAnalysis === "function") {
        try {
          const r10 = computeSchoolExamResultAnalysis(uNo, termKey, "10");
          if (r10 && (r10.hasStudentEntries || (r10.rec && r10.rec.isSubmitted))) p10 = { pct: Number(r10.passPctNum || 0), str: r10.passPctStr || "0%", app: Number((r10.appeared && r10.appeared.t) || 0) };
        } catch (_e10) {}
        if (String(s.level || "").toUpperCase() === "HSS") {
          try {
            const r12 = computeSchoolExamResultAnalysis(uNo, termKey, "12");
            if (r12 && (r12.hasStudentEntries || (r12.rec && r12.rec.isSubmitted))) p12 = { pct: Number(r12.passPctNum || 0), str: r12.passPctStr || "0%", app: Number((r12.appeared && r12.appeared.t) || 0) };
          } catch (_e12) {}
        }
      }

      const staffCount = Array.isArray(extra.staff) ? extra.staff.length : 0;
      return {
        uNo,
        udise: String(s.udiseNo || ""),
        nameTa: String(s.nameTa || s.nameEn || ""),
        nameEn: String(s.nameEn || s.nameTa || ""),
        block: String(s.block || ""),
        mgmt: String(s.mgmt1 || "").toUpperCase(),
        level: String(s.level || "").toUpperCase(),
        hmName: String(s.hmName || ""),
        mobile: String(s.mobile || "").replace(/\D/g, "").slice(-10),
        lat: hasCoords ? lat : null,
        lng: hasCoords ? lng : null,
        hasCoords,
        inDistrict,
        c10: c10Map[uNo] || "",
        c12: c12Map[uNo] || "",
        p10,
        p12,
        staffCount
      };
    });
  }

  function _getPinStyle(pt) {
    if (_activeMode === "PASS10" || _activeMode === "PASS12") {
      const p = _activeMode === "PASS12" ? pt.p12 : pt.p10;
      if (!p) return { fill: "#94a3b8", stroke: "#475569", r: 6 };
      if (p.pct >= 90) return { fill: "#16a34a", stroke: "#14532d", r: 8 };
      if (p.pct >= 70) return { fill: "#f59e0b", stroke: "#92400e", r: 8 };
      return { fill: "#dc2626", stroke: "#7f1d1d", r: 9 };
    }
    if (_activeMode === "CENTRES") {
      if (pt.c10 && pt.c12) return { fill: "#7c3aed", stroke: "#2e1065", r: 9 };
      if (pt.c10) return { fill: "#0d9488", stroke: "#134e4a", r: 8 };
      if (pt.c12) return { fill: "#2563eb", stroke: "#1e3a8a", r: 8 };
      return { fill: "#cbd5e1", stroke: "#64748b", r: 5 };
    }
    // Default: MGMT
    if (pt.mgmt === "1G") return { fill: "#16a34a", stroke: "#14532d", r: pt.level === "HSS" ? 8 : 6.5 };
    if (pt.mgmt === "2A") return { fill: "#2563eb", stroke: "#1e3a8a", r: pt.level === "HSS" ? 8 : 6.5 };
    if (pt.mgmt === "3P") return { fill: "#9333ea", stroke: "#581c87", r: pt.level === "HSS" ? 8 : 6.5 };
    return { fill: "#475569", stroke: "#0f172a", r: 6.5 };
  }

  function _buildPopupHtml(pt) {
    const mgmtLabel = pt.mgmt === "1G" ? "1G அரசு" : (pt.mgmt === "2A" ? "2A உதவிபெறும்" : (pt.mgmt === "3P" ? "3P தனியார்" : pt.mgmt));
    const badges = [
      `<span style="background:#0f172a;color:#fff;padding:1px 6px;border-radius:4px;font-weight:900;">U.No ${ _esc(pt.uNo) }</span>`,
      `<span style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;padding:1px 6px;border-radius:4px;font-weight:800;">${ _esc(pt.level || "-") } • ${ _esc(mgmtLabel) }</span>`
    ];
    if (pt.c10) badges.push(`<span style="background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;padding:1px 6px;border-radius:4px;font-weight:900;">10th மையம்: ${_esc(pt.c10)}</span>`);
    if (pt.c12) badges.push(`<span style="background:#f5f3ff;color:#6d28d9;border:1px solid #ddd6fe;padding:1px 6px;border-radius:4px;font-weight:900;">12th மையம்: ${_esc(pt.c12)}</span>`);

    const perfLine = (pt.p10 || pt.p12)
      ? `<div style="margin-top:5px;padding:4px 7px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;font-size:11px;font-weight:800;">
           ${pt.p10 ? `10th Pass: <strong style="color:${pt.p10.pct>=90?'#15803d':(pt.p10.pct>=70?'#b45309':'#dc2626')};">${_esc(pt.p10.str)}</strong> (${pt.p10.app})` : ""}
           ${(pt.p10 && pt.p12) ? " &nbsp;|&nbsp; " : ""}
           ${pt.p12 ? `12th Pass: <strong style="color:${pt.p12.pct>=90?'#15803d':(pt.p12.pct>=70?'#b45309':'#dc2626')};">${_esc(pt.p12.str)}</strong> (${pt.p12.app})` : ""}
         </div>` : "";

    const gmapUrl = `https://www.google.com/maps/dir/?api=1&destination=${pt.lat},${pt.lng}`;
    return `
      <div style="font-family:'Segoe UI',Arial,sans-serif; min-width:245px; max-width:295px; color:#0f172a;">
        <div style="display:flex; flex-wrap:wrap; gap:4px; font-size:10.5px; margin-bottom:5px;">${badges.join("")}</div>
        <div style="font-size:13px; font-weight:900; color:#0f294a; line-height:1.3;">${_esc(pt.nameTa)}</div>
        <div style="font-size:11px; color:#475569; font-weight:700; margin-top:2px;">📍 ${_esc(pt.block)} &nbsp;|&nbsp; UDISE: ${_esc(pt.udise || "-")}</div>
        <div style="font-size:11px; color:#334155; font-weight:700; margin-top:3px;">
          👤 HM: <strong>${_esc(pt.hmName || "-")}</strong>
          ${pt.mobile ? ` &nbsp; <a href="tel:${pt.mobile}" style="color:#15803d;font-weight:900;text-decoration:none;">📞 ${pt.mobile}</a>` : ""}
        </div>
        ${perfLine}
        <div style="font-size:10px; color:#64748b; margin-top:4px; font-family:monospace;">GPS: ${pt.lat.toFixed(5)}, ${pt.lng.toFixed(5)}</div>
        <div style="display:flex; flex-wrap:wrap; gap:5px; margin-top:7px;">
          <button type="button" onclick="window.setCeosvgGisRadiusCenterV100('${_esc(pt.uNo)}')" style="cursor:pointer;border:1px solid #0d9488;background:#f0fdfa;color:#0f766e;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:900;">📏 ${_radiusKm}km வட்டம்</button>
          <button type="button" onclick="window.addCeosvgGisRouteStopV100('${_esc(pt.uNo)}')" style="cursor:pointer;border:1px solid #2563eb;background:#eff6ff;color:#1d4ed8;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:900;">➕ பயணத்தில் சேர்</button>
          <a href="${gmapUrl}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;border:1px solid #16a34a;background:#ecfdf5;color:#15803d;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:900;text-decoration:none;">🧭 Maps</a>
          <button type="button" onclick="document.getElementById('admGisMapModalV1242').style.display='none'; if(typeof openAdminSchoolEbsDirect==='function') openAdminSchoolEbsDirect('${_esc(pt.uNo)}','F1');" style="cursor:pointer;border:1px solid #7c3aed;background:#f5f3ff;color:#6d28d9;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:900;">📋 EBS</button>
        </div>
      </div>
    `;
  }

  function _getFilteredPoints() {
    const q = (document.getElementById("gisSearchInpV100")?.value || "").trim().toLowerCase();
    const blk = document.getElementById("gisBlockSelV100")?.value || "";
    const mgmt = document.getElementById("gisMgmtSelV100")?.value || "";
    const lvl = document.getElementById("gisLvlSelV100")?.value || "";
    const ctr = document.getElementById("gisCentreSelV100")?.value || "";
    return _schoolPointsCache.filter(pt => {
      if (blk && pt.block !== blk) return false;
      if (mgmt && pt.mgmt !== mgmt) return false;
      if (lvl && pt.level !== lvl) return false;
      if (ctr === "C10" && !pt.c10) return false;
      if (ctr === "C12" && !pt.c12) return false;
      if (q) {
        const hay = `${pt.uNo} ${pt.udise} ${pt.nameTa} ${pt.nameEn} ${pt.block} ${pt.hmName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function _renderLegend() {
    const el = document.getElementById("gisLegendBarV100");
    if (!el) return;
    if (_activeMode === "PASS10" || _activeMode === "PASS12") {
      el.innerHTML = `<span style="color:#16a34a;">● ≥90%</span> &nbsp; <span style="color:#d97706;">● 70–89%</span> &nbsp; <span style="color:#dc2626;">● &lt;70%</span> &nbsp; <span style="color:#64748b;">● Pending</span>`;
    } else if (_activeMode === "CENTRES") {
      el.innerHTML = `<span style="color:#7c3aed;">● 10th &amp; 12th மையம்</span> &nbsp; <span style="color:#0d9488;">● 10th மையம்</span> &nbsp; <span style="color:#2563eb;">● 12th மையம்</span>`;
    } else {
      el.innerHTML = `<span style="color:#16a34a;">● 1G அரசு</span> &nbsp; <span style="color:#2563eb;">● 2A உதவிபெறும்</span> &nbsp; <span style="color:#9333ea;">● 3P தனியார்</span>`;
    }
  }

  function _renderRadiusOverlay() {
    if (!_map || !_radiusLayer) return;
    _radiusLayer.clearLayers();
    const box = document.getElementById("gisRadiusResultBoxV100");
    if (!_selectedRadiusUNo || _radiusKm <= 0) {
      if (box) box.style.display = "none";
      return;
    }
    const centerPt = _schoolPointsCache.find(p => p.uNo === _selectedRadiusUNo && p.inDistrict);
    if (!centerPt) { if (box) box.style.display = "none"; return; }

    window.L.circle([centerPt.lat, centerPt.lng], {
      radius: _radiusKm * 1000,
      color: "#0d9488",
      weight: 2,
      dashArray: "6,4",
      fillColor: "#14b8a6",
      fillOpacity: 0.12
    }).addTo(_radiusLayer);

    const nearby = _schoolPointsCache
      .filter(p => p.inDistrict && p.uNo !== centerPt.uNo)
      .map(p => ({ ...p, distKm: _haversineKm(centerPt.lat, centerPt.lng, p.lat, p.lng) }))
      .filter(p => p.distKm <= _radiusKm)
      .sort((a, b) => a.distKm - b.distKm);

    if (box) {
      box.style.display = "block";
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <strong style="font-size:0.74rem;color:#0f766e;">📏 U.No ${_esc(centerPt.uNo)} சுற்றி ${_radiusKm} கி.மீ. (${nearby.length} பள்ளிகள்)</strong>
          <button type="button" onclick="window.clearCeosvgGisRadiusV100()" style="cursor:pointer;border:none;background:#fee2e2;color:#b91c1c;border-radius:4px;padding:1px 6px;font-size:0.68rem;font-weight:900;">✕</button>
        </div>
        <div style="max-height:130px;overflow-y:auto;display:flex;flex-direction:column;gap:3px;">
          ${nearby.length ? nearby.map(n => `
            <div onclick="window.focusCeosvgGisSchoolV100('${_esc(n.uNo)}')" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:6px;padding:3px 6px;background:#ffffff;border:1px solid #ccfbf1;border-radius:6px;font-size:0.71rem;">
              <span style="font-weight:800;color:#0f294a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${_esc(n.uNo)} • ${_esc(n.nameTa)}</span>
              <span style="font-weight:900;color:#0f766e;white-space:nowrap;">${n.distKm.toFixed(1)} km</span>
            </div>
          `).join("") : `<div style="font-size:0.72rem;color:#64748b;">இந்த வட்டத்திற்குள் பிற பள்ளிகள் இல்லை.</div>`}
        </div>
      `;
    }
  }

  function _renderRouteOverlay() {
    if (!_map || !_routeLayer) return;
    _routeLayer.clearLayers();
    const box = document.getElementById("gisRouteBoxV100");
    if (!_routeStops.length) { if (box) box.style.display = "none"; return; }

    const latlngs = _routeStops.map(s => [s.lat, s.lng]);
    if (latlngs.length >= 2) {
      window.L.polyline(latlngs, { color: "#dc2626", weight: 3.5, dashArray: "8,6" }).addTo(_routeLayer);
    }
    let totalKm = 0;
    for (let i = 1; i < _routeStops.length; i++) {
      totalKm += _haversineKm(_routeStops[i - 1].lat, _routeStops[i - 1].lng, _routeStops[i].lat, _routeStops[i].lng);
    }
    const gUrl = _routeStops.length >= 2
      ? `https://www.google.com/maps/dir/${_routeStops.map(s => `${s.lat},${s.lng}`).join("/")}`
      : `https://www.google.com/maps/dir/?api=1&destination=${_routeStops[0].lat},${_routeStops[0].lng}`;

    if (box) {
      box.style.display = "block";
      box.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
          <strong style="font-size:0.74rem;color:#991b1b;">🚗 ஆய்வுப் பயணம் (${_routeStops.length} பள்ளிகள் • ~${totalKm.toFixed(1)} km)</strong>
          <button type="button" onclick="window.clearCeosvgGisRouteV100()" style="cursor:pointer;border:none;background:#fee2e2;color:#b91c1c;border-radius:4px;padding:1px 6px;font-size:0.68rem;font-weight:900;">Clear</button>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px;">
          ${_routeStops.map((s, idx) => `<span style="background:#fff;border:1px solid #fca5a5;color:#7f1d1d;border-radius:5px;padding:1px 6px;font-size:0.69rem;font-weight:800;">${idx + 1}. ${_esc(s.uNo)}</span>`).join("")}
        </div>
        <a href="${gUrl}" target="_blank" rel="noopener" style="display:block;text-align:center;background:linear-gradient(135deg,#dc2626,#b91c1c);color:#fff;border-radius:7px;padding:5px 8px;font-size:0.74rem;font-weight:900;text-decoration:none;">🧭 Google Maps-இல் வழித்தடம் திற</a>
      `;
    }
  }

  function _renderMarkersAndList() {
    if (!_map || !_markersLayer) return;
    _markersLayer.clearLayers();
    _markerByUNo = {};

    const filtered = _getFilteredPoints();
    const validOnMap = filtered.filter(p => p.inDistrict);
    const invalidAll = _schoolPointsCache.filter(p => !p.inDistrict);

    const kVis = document.getElementById("gisKpiVisibleV100");
    const kC10 = document.getElementById("gisKpiC10V100");
    const kC12 = document.getElementById("gisKpiC12V100");
    const kAud = document.getElementById("gisAuditCountBadgeV100");
    if (kVis) kVis.textContent = `${validOnMap.length} / ${filtered.length}`;
    if (kC10) kC10.textContent = filtered.filter(p => p.c10).length;
    if (kC12) kC12.textContent = filtered.filter(p => p.c12).length;
    if (kAud) kAud.textContent = invalidAll.length;

    const bounds = [];
    validOnMap.forEach(pt => {
      const st = _getPinStyle(pt);
      const m = window.L.circleMarker([pt.lat, pt.lng], {
        radius: st.r,
        fillColor: st.fill,
        color: st.stroke,
        weight: 1.6,
        opacity: 1,
        fillOpacity: 0.90
      });
      m.bindTooltip(`<strong>${_esc(pt.uNo)}</strong> • ${_esc(pt.nameTa)}`, { direction: "top", offset: [0, -6] });
      m.bindPopup(() => _buildPopupHtml(pt), { maxWidth: 310 });
      m.addTo(_markersLayer);
      _markerByUNo[pt.uNo] = { marker: m, pt };
      bounds.push([pt.lat, pt.lng]);
    });

    if (bounds.length > 0) {
      try { _map.fitBounds(bounds, { padding: [26, 26], maxZoom: 13 }); } catch (_fb) {}
    }

    const listEl = document.getElementById("gisSchoolListV100");
    if (listEl) {
      listEl.innerHTML = filtered.slice(0, 120).map(pt => `
        <div onclick="window.focusCeosvgGisSchoolV100('${_esc(pt.uNo)}')" style="cursor:pointer;padding:6px 8px;background:#ffffff;border:1px solid ${pt.inDistrict ? '#e2e8f0' : '#fecaca'};border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;transition:background 0.12s;" onmouseover="this.style.background='#f0f9ff'" onmouseout="this.style.background='#ffffff'">
          <div style="min-width:0;">
            <div style="font-size:0.75rem;font-weight:900;color:#0f294a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${_esc(pt.uNo)} • ${_esc(pt.nameTa)}</div>
            <div style="font-size:0.68rem;color:#64748b;font-weight:700;">${_esc(pt.block)} • ${_esc(pt.mgmt)} • ${_esc(pt.level)} ${pt.c10 ? '• 10th C' : ''}${pt.c12 ? ' • 12th C' : ''}</div>
          </div>
          <span style="font-size:0.68rem;font-weight:900;padding:1px 6px;border-radius:999px;background:${pt.inDistrict ? '#dcfce7' : '#fee2e2'};color:${pt.inDistrict ? '#15803d' : '#b91c1c'};white-space:nowrap;">${pt.inDistrict ? '📍 GPS' : '⚠️ இல்லை'}</span>
        </div>
      `).join("") + (filtered.length > 120 ? `<div style="text-align:center;font-size:0.70rem;color:#64748b;padding:6px;">மேலும் ${filtered.length - 120} பள்ளிகள் — தேடல்/ஒன்றிய வடிகட்டியைப் பயன்படுத்தவும்</div>` : "");
    }
    _renderLegend();
    _renderRadiusOverlay();
    _renderRouteOverlay();
  }

  function _ensureModalDom() {
    let modal = document.getElementById("admGisMapModalV1242");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "admGisMapModalV1242";
    modal.style.cssText = "display:none; position:fixed; inset:0; z-index:100020; background:#0f172a; flex-direction:column; width:100vw; height:100vh; overflow:hidden;";
    modal.innerHTML = `
      <!-- Top GIS Focus Header -->
      <div style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 60%,#0f3d3e 100%); color:#ffffff; padding:8px 14px; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; border-bottom:1px solid rgba(255,255,255,0.14);">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span style="background:#0d9488; width:28px; height:28px; border-radius:8px; display:inline-flex; align-items:center; justify-content:center; font-size:0.95rem;">🗺️</span>
          <div>
            <div style="font-size:0.92rem; font-weight:900;">சிவகங்கை மாவட்டம் — கல்வி நிர்வாக GIS வரைபடம்</div>
            <div style="font-size:0.68rem; color:#99f6e4; font-weight:700;">Sivagangai Educational Administrative GIS Command Map</div>
          </div>
          <div style="display:inline-flex; background:rgba(255,255,255,0.10); padding:2px; border-radius:8px; border:1px solid rgba(255,255,255,0.18); gap:2px; margin-left:6px;">
            <button type="button" id="gisModeBtn_MGMT" onclick="window.setCeosvgGisModeV100('MGMT')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:800;background:#0d9488;color:#fff;">🏫 நிர்வாகம்</button>
            <button type="button" id="gisModeBtn_PASS10" onclick="window.setCeosvgGisModeV100('PASS10')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:800;background:transparent;color:#e2e8f0;">📈 10th தேர்ச்சி %</button>
            <button type="button" id="gisModeBtn_PASS12" onclick="window.setCeosvgGisModeV100('PASS12')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:800;background:transparent;color:#e2e8f0;">📊 12th தேர்ச்சி %</button>
            <button type="button" id="gisModeBtn_CENTRES" onclick="window.setCeosvgGisModeV100('CENTRES')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:800;background:transparent;color:#e2e8f0;">🏛️ தேர்வு மையங்கள்</button>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <select id="gisBasemapSelV100" onchange="window.setCeosvgGisBasemapV100(this.value)" style="padding:4px 8px;border-radius:7px;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.12);color:#fff;font-size:0.74rem;font-weight:800;cursor:pointer;">
            <option value="OSM" selected style="color:#0f172a;">🗺️ OpenStreetMap (தமிழ்)</option>
            <option value="STREET" style="color:#0f172a;">🛣️ Esri Street Map</option>
            <option value="SAT" style="color:#0f172a;">🛰️ Satellite (Esri)</option>
            <option value="TOPO" style="color:#0f172a;">⛰️ Terrain / Topo</option>
          </select>
          <select id="gisRadiusSelV100" onchange="window.setCeosvgGisRadiusKmV100(this.value)" style="padding:4px 8px;border-radius:7px;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.12);color:#fff;font-size:0.74rem;font-weight:800;cursor:pointer;">
            <option value="5" style="color:#0f172a;">📏 வட்டம்: 5 km</option>
            <option value="10" selected style="color:#0f172a;">📏 வட்டம்: 10 km</option>
            <option value="15" style="color:#0f172a;">📏 வட்டம்: 15 km</option>
            <option value="20" style="color:#0f172a;">📏 வட்டம்: 20 km</option>
          </select>
          <button type="button" onclick="window.exportCeosvgGisAuditCsvV100()" style="cursor:pointer;border:1px solid #fcd34d;background:rgba(251,191,36,0.16);color:#fde68a;border-radius:7px;padding:4px 9px;font-size:0.73rem;font-weight:900;">⚠️ GPS பிழை: <span id="gisAuditCountBadgeV100">0</span> (CSV)</button>
          <button type="button" onclick="document.getElementById('admGisMapModalV1242').style.display='none'" style="cursor:pointer;border:1px solid #f87171;background:#dc2626;color:#fff;border-radius:7px;padding:5px 12px;font-size:0.75rem;font-weight:900;">✕ மூடு</button>
        </div>
      </div>

      <!-- Body: Left Executive Sidebar + Right Full Interactive Map -->
      <div style="flex:1; display:flex; min-height:0; background:#f8fafc;">
        <div style="width:310px; max-width:38vw; background:#f8fafc; border-right:1.5px solid #cbd5e1; display:flex; flex-direction:column; padding:10px; gap:8px; overflow:hidden;">
          <input type="text" id="gisSearchInpV100" oninput="window.refreshCeosvgGisMapV100()" placeholder="🔍 U.No / பள்ளி / UDISE / HM தேடு..." style="width:100%;box-sizing:border-box;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;font-weight:800;background:#fff;">
          <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;">
            <select id="gisBlockSelV100" onchange="window.refreshCeosvgGisMapV100()" style="width:100%;min-width:0;box-sizing:border-box;padding:5px 6px;border-radius:7px;border:1px solid #cbd5e1;font-size:0.72rem;font-weight:800;background:#fff;">
              <option value="">அனைத்து ஒன்றியம்</option>
            </select>
            <select id="gisMgmtSelV100" onchange="window.refreshCeosvgGisMapV100()" style="width:100%;min-width:0;box-sizing:border-box;padding:5px 6px;border-radius:7px;border:1px solid #cbd5e1;font-size:0.72rem;font-weight:800;background:#fff;">
              <option value="">அனைத்து நிர்வாகம்</option>
              <option value="1G">1G அரசு</option>
              <option value="2A">2A உதவிபெறும்</option>
              <option value="3P">3P தனியார்</option>
            </select>
            <select id="gisLvlSelV100" onchange="window.refreshCeosvgGisMapV100()" style="width:100%;min-width:0;box-sizing:border-box;padding:5px 6px;border-radius:7px;border:1px solid #cbd5e1;font-size:0.72rem;font-weight:800;background:#fff;">
              <option value="">HS &amp; HSS</option>
              <option value="HS">HS மட்டும்</option>
              <option value="HSS">HSS மட்டும்</option>
            </select>
            <select id="gisCentreSelV100" onchange="window.refreshCeosvgGisMapV100()" style="width:100%;min-width:0;box-sizing:border-box;padding:5px 6px;border-radius:7px;border:1px solid #cbd5e1;font-size:0.72rem;font-weight:800;background:#fff;">
              <option value="">அனைத்துப் பள்ளிகள்</option>
              <option value="C10">10th தேர்வு மையம்</option>
              <option value="C12">12th தேர்வு மையம்</option>
            </select>
          </div>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px;text-align:center;">
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:4px;"><div style="font-size:0.64rem;font-weight:800;color:#64748b;">வரைபடத்தில்</div><div id="gisKpiVisibleV100" style="font-size:0.84rem;font-weight:900;color:#0f766e;">0</div></div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:4px;"><div style="font-size:0.64rem;font-weight:800;color:#64748b;">10th மையம்</div><div id="gisKpiC10V100" style="font-size:0.84rem;font-weight:900;color:#0d9488;">0</div></div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:4px;"><div style="font-size:0.64rem;font-weight:800;color:#64748b;">12th மையம்</div><div id="gisKpiC12V100" style="font-size:0.84rem;font-weight:900;color:#6d28d9;">0</div></div>
          </div>
          <div id="gisLegendBarV100" style="background:#ffffff;border:1px solid #e2e8f0;border-radius:7px;padding:5px 8px;font-size:0.70rem;font-weight:900;text-align:center;"></div>
          <div id="gisRadiusResultBoxV100" style="display:none;background:#f0fdfa;border:1px solid #5eead4;border-radius:9px;padding:7px 8px;"></div>
          <div id="gisRouteBoxV100" style="display:none;background:#fef2f2;border:1px solid #fca5a5;border-radius:9px;padding:7px 8px;"></div>
          <div id="gisSchoolListV100" style="flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:5px;padding-right:2px;"></div>
        </div>
        <div style="flex:1; position:relative; min-width:0;">
          <div id="ceosvgGisMapCanvasV100" style="width:100%; height:100%;"></div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    return modal;
  }

  window.openCeosvgDistrictGisMapV100 = async function() {
    try {
      const modal = _ensureModalDom();
      modal.style.display = "flex";
      const canvasEl = document.getElementById("ceosvgGisMapCanvasV100");
      if (!_map && canvasEl) {
        canvasEl.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;height:100%;background:#0f172a;color:#e2e8f0;font-weight:800;font-size:0.95rem;gap:10px;">🗺️ சிவகங்கை மாவட்ட GIS வரைபடம் ஏற்றப்படுகிறது...</div>`;
      }
      try {
        _schoolPointsCache = _buildSchoolPoints();
      } catch (_bpErr) {
        _schoolPointsCache = [];
      }

      const blkSel = document.getElementById("gisBlockSelV100");
      if (blkSel && blkSel.options.length <= 1) {
        const blocks = Array.from(new Set(_schoolPointsCache.map(p => p.block).filter(Boolean))).sort();
        blkSel.innerHTML = `<option value="">அனைத்து 12 ஒன்றியம்</option>` + blocks.map(b => `<option value="${_esc(b)}">${_esc(b)}</option>`).join("");
      }

      const L = await _ensureLeafletLoaded();
      if (!_map) {
        if (canvasEl) canvasEl.innerHTML = "";
        _map = L.map("ceosvgGisMapCanvasV100", { zoomControl: true, preferCanvas: true }).setView(SVG_CENTER, 10);
        _tileLayers = {
          OSM: L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", maxZoom: 19 }),
          STREET: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { attribution: "© Esri World Street Map", maxZoom: 19 }),
          SAT: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { attribution: "© Esri World Imagery", maxZoom: 19 }),
          TOPO: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", { attribution: "© Esri Topographic", maxZoom: 19 })
        };
        _tileLayers[_activeTileKey].addTo(_map);
        _markersLayer = L.layerGroup().addTo(_map);
        _radiusLayer = L.layerGroup().addTo(_map);
        _routeLayer = L.layerGroup().addTo(_map);
      }
      setTimeout(() => { try { _map.invalidateSize(); } catch (_e) {} _renderMarkersAndList(); }, 120);
      setTimeout(() => { try { _map.invalidateSize(); } catch (_e) {} }, 420);
    } catch (err) {
      const msg = err && err.message ? err.message : String(err);
      const canvasEl = document.getElementById("ceosvgGisMapCanvasV100");
      if (!_map && canvasEl) {
        canvasEl.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;background:#1e293b;color:#fecaca;padding:24px;text-align:center;font-weight:800;">⚠️ GIS வரைபடம் ஏற்ற முடியவில்லை: ${_esc(msg)}</div>`;
      }
      if (typeof showToast === "function") showToast("⚠️ GIS வரைபடம் ஏற்றப் பிழை: " + msg, "#dc2626");
    }
  };

  window.refreshCeosvgGisMapV100 = function() { _renderMarkersAndList(); };

  window.setCeosvgGisModeV100 = function(mode) {
    _activeMode = mode || "MGMT";
    ["MGMT", "PASS10", "PASS12", "CENTRES"].forEach(k => {
      const b = document.getElementById("gisModeBtn_" + k);
      if (b) {
        b.style.background = (k === _activeMode) ? "#0d9488" : "transparent";
        b.style.color = (k === _activeMode) ? "#ffffff" : "#e2e8f0";
      }
    });
    _renderMarkersAndList();
  };

  window.setCeosvgGisBasemapV100 = function(key) {
    if (!_map || !_tileLayers || !_tileLayers[key]) return;
    Object.values(_tileLayers).forEach(tl => { if (_map.hasLayer(tl)) _map.removeLayer(tl); });
    _activeTileKey = key;
    _tileLayers[key].addTo(_map);
  };

  window.setCeosvgGisRadiusKmV100 = function(val) {
    _radiusKm = Number(val) || 10;
    _renderRadiusOverlay();
  };

  window.setCeosvgGisRadiusCenterV100 = function(uNo) {
    _selectedRadiusUNo = String(uNo || "").trim();
    _renderRadiusOverlay();
  };

  window.clearCeosvgGisRadiusV100 = function() {
    _selectedRadiusUNo = "";
    _renderRadiusOverlay();
  };

  window.addCeosvgGisRouteStopV100 = function(uNo) {
    const pt = _schoolPointsCache.find(p => p.uNo === String(uNo) && p.inDistrict);
    if (!pt) return;
    if (_routeStops.some(s => s.uNo === pt.uNo)) return;
    if (_routeStops.length >= 8) {
      if (typeof showToast === "function") showToast("⚠️ அதிகபட்சம் 8 பள்ளிகள் வரை ஆய்வுப் பயணத்தில் சேர்க்கலாம்.", "#d97706");
      return;
    }
    _routeStops.push(pt);
    _renderRouteOverlay();
  };

  window.clearCeosvgGisRouteV100 = function() {
    _routeStops = [];
    _renderRouteOverlay();
  };

  window.focusCeosvgGisSchoolV100 = function(uNo) {
    const entry = _markerByUNo[String(uNo)];
    if (!entry || !_map) {
      if (typeof showToast === "function") showToast(`⚠️ U.No ${uNo} பள்ளிக்குச் சரியான GPS முகவரி பதிவு செய்யப்படவில்லை.`, "#d97706");
      return;
    }
    _map.flyTo([entry.pt.lat, entry.pt.lng], 14, { duration: 0.65 });
    setTimeout(() => { try { entry.marker.openPopup(); } catch (_e) {} }, 450);
  };

  window.exportCeosvgGisAuditCsvV100 = function() {
    const bad = _schoolPointsCache.filter(p => !p.inDistrict);
    const csvEsc = v => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`;
    const lines = [["S.No", "U.No", "UDISE", "School Name", "Block", "Mgmt", "Level", "Latitude", "Longitude", "Issue"].map(csvEsc).join(",")];
    bad.forEach((p, i) => {
      const issue = !p.hasCoords ? "Missing GPS Coordinates" : "Outside Sivagangai District Bounds";
      lines.push([i + 1, p.uNo, p.udise, p.nameEn, p.block, p.mgmt, p.level, p.lat || "", p.lng || "", issue].map(csvEsc).join(","));
    });
    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CEOSVG_GPS_Audit_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 400);
    if (typeof showToast === "function") showToast(`✅ GPS பிழை அறிக்கை (${bad.length} பள்ளிகள்) CSV பதிவிறக்கம் செய்யப்பட்டது!`, "#15803d");
  };
})();