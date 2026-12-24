// ============================================================================
// CEOSVG v1.04: SIVAGANGAI DISTRICT EDUCATIONAL ADMINISTRATIVE GIS MAP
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
  let _maskLayer = null;
  let _districtOnly = true; // Sivagangai-only spotlight mask ON by default
  let _pickModeUNo = ""; // When set, clicking map picks GPS for this school
  let _activeMode = "MGMT"; // MGMT | PASS10 | PASS12 | CENTRES
  let _radiusKm = 10;
  let _selectedRadiusUNo = "";
  let _routeStops = []; // array of school objects
  let _schoolPointsCache = [];
  let _markerByUNo = {};

  const SVG_CENTER = [9.8650, 78.5600]; // Sivagangai District Center
  const BOUNDS_CHECK = { minLat: 9.50, maxLat: 10.45, minLng: 78.00, maxLng: 79.15 };
  const STATE_BOARD_MGMTS = new Set(["1G", "2A", "3P"]);

  // Sivagangai District Outer Boundary Polygon (covers all 12 blocks cleanly)
  const SIVAGANGAI_BOUNDARY_LATLNG = [
    [10.335, 78.340], [10.365, 78.430], [10.345, 78.540], [10.295, 78.630],
    [10.255, 78.735], [10.215, 78.835], [10.165, 78.935], [10.095, 78.995],
    [10.015, 79.020], [9.935, 78.995],  [9.865, 78.955],  [9.790, 78.890],
    [9.715, 78.820],  [9.645, 78.730],  [9.590, 78.620],  [9.615, 78.500],
    [9.660, 78.395],  [9.715, 78.295],  [9.775, 78.220],  [9.845, 78.180],
    [9.920, 78.205],  [9.995, 78.245],  [10.080, 78.265], [10.165, 78.270],
    [10.255, 78.295], [10.335, 78.340]
  ];
  const WORLD_OUTER_RING = [
    [85, -180], [85, 180], [-85, 180], [-85, -180], [85, -180]
  ];

  function _isStateBoardMgmt(m) {
    return STATE_BOARD_MGMTS.has(String(m || "").toUpperCase());
  }

  // Expand boundary slightly if any valid Sivagangai school lies near/outside edge
  function _getEffectiveDistrictPolygon() {
    const pts = SIVAGANGAI_BOUNDARY_LATLNG.map(p => [p[0], p[1]]);
    const valid = _schoolPointsCache.filter(p => p.inDistrict);
    if (!valid.length) return pts;
    // Build smooth buffered convex hull of (base boundary + all valid schools) so zero valid schools get masked
    const all = pts.concat(valid.map(p => [p.lat, p.lng]));
    // Add 0.025 deg (~2.7 km) padding around each school
    const padded = [];
    all.forEach(p => {
      padded.push([p[0] + 0.022, p[1]], [p[0] - 0.022, p[1]], [p[0], p[1] + 0.022], [p[0], p[1] - 0.022]);
    });
    // Andrew's monotone chain convex hull (lat = y, lng = x)
    padded.sort((a, b) => (a[1] === b[1] ? a[0] - b[0] : a[1] - b[1]));
    const cross = (o, a, b) => (a[1] - o[1]) * (b[0] - o[0]) - (a[0] - o[0]) * (b[1] - o[1]);
    const lower = [];
    for (const p of padded) {
      while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
      lower.push(p);
    }
    const upper = [];
    for (let i = padded.length - 1; i >= 0; i--) {
      const p = padded[i];
      while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
      upper.push(p);
    }
    upper.pop();
    lower.pop();
    const hull = lower.concat(upper);
    if (hull.length >= 3) { hull.push(hull[0]); return hull; }
    return pts;
  }

  function _renderDistrictMask() {
    if (!_map || !_maskLayer) return;
    _maskLayer.clearLayers();
    const btn = document.getElementById("gisMaskToggleBtnV104");
    if (btn) {
      btn.style.background = _districtOnly ? "#0d9488" : "rgba(255,255,255,0.12)";
      btn.style.borderColor = _districtOnly ? "#5eead4" : "rgba(255,255,255,0.28)";
      btn.style.color = _districtOnly ? "#ffffff" : "#e2e8f0";
      btn.innerHTML = _districtOnly ? "🔒 சிவகங்கை மட்டும்" : "🌐 முழு வரைபடம்";
    }
    const poly = _getEffectiveDistrictPolygon();
    if (_districtOnly) {
      window.L.polygon([WORLD_OUTER_RING, poly], {
        color: "transparent",
        weight: 0,
        fillColor: "#f8fafc",
        fillOpacity: 0.94,
        interactive: false
      }).addTo(_maskLayer);
    }
    window.L.polygon(poly, {
      color: "#0f766e",
      weight: _districtOnly ? 2.5 : 1.8,
      dashArray: _districtOnly ? "" : "6,4",
      fill: false,
      interactive: false
    }).addTo(_maskLayer);
  }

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
        isStateBoard: _isStateBoardMgmt(s.mgmt1),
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
    const mgmtLabel = pt.mgmt === "1G" ? "1G அரசு" : (pt.mgmt === "2A" ? "2A உதவிபெறும்" : (pt.mgmt === "3P" ? "3P தனியார்" : (pt.mgmt === "6CB" ? "6CB CBSE" : (pt.mgmt === "5IC" ? "5IC ICSE" : (pt.mgmt === "4CG" ? "4CG KV" : pt.mgmt)))));
    const badges = [
      `<span style="background:#0f172a;color:#fff;padding:1px 6px;border-radius:4px;font-weight:900;">U.No ${ _esc(pt.uNo) }</span>`,
      `<span style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;padding:1px 6px;border-radius:4px;font-weight:800;">${ _esc(pt.level || "-") } • ${ _esc(mgmtLabel) }</span>`,
      `<span style="background:${pt.isStateBoard ? '#ecfdf5' : '#fef3c7'};color:${pt.isStateBoard ? '#047857' : '#92400e'};border:1px solid ${pt.isStateBoard ? '#a7f3d0' : '#fcd34d'};padding:1px 6px;border-radius:4px;font-weight:900;">${pt.isStateBoard ? 'மாநிலப் பாடத்திட்டம்' : 'மத்திய/பிற பாடத்திட்டம்'}</span>`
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
          <button type="button" onclick="window.openCeosvgGisQuickFixModalV104('${_esc(pt.uNo)}')" style="cursor:pointer;border:1px solid #d97706;background:#fffbeb;color:#b45309;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:900;">📍 GPS திருத்து</button>
        </div>
      </div>
    `;
  }

  function _getFilteredPoints() {
    const q = (document.getElementById("gisSearchInpV100")?.value || "").trim().toLowerCase();
    const brd = document.getElementById("gisBoardSelV104")?.value || "";
    const blk = document.getElementById("gisBlockSelV100")?.value || "";
    const mgmt = document.getElementById("gisMgmtSelV100")?.value || "";
    const lvl = document.getElementById("gisLvlSelV100")?.value || "";
    const ctr = document.getElementById("gisCentreSelV100")?.value || "";
    return _schoolPointsCache.filter(pt => {
      if (brd === "STATE" && !pt.isStateBoard) return false;
      if (brd === "NON_STATE" && pt.isStateBoard) return false;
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
      el.innerHTML = `<span style="color:#16a34a;">● 1G அரசு</span> &nbsp; <span style="color:#2563eb;">● 2A உதவி</span> &nbsp; <span style="color:#9333ea;">● 3P தனியார்</span> &nbsp; <span style="color:#475569;">● CBSE/ICSE</span>`;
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
        <div onclick="${pt.inDistrict ? `window.focusCeosvgGisSchoolV100('${_esc(pt.uNo)}')` : `window.openCeosvgGisQuickFixModalV104('${_esc(pt.uNo)}')`}" style="cursor:pointer;padding:6px 8px;background:#ffffff;border:1px solid ${pt.inDistrict ? '#e2e8f0' : '#fca5a5'};border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;transition:background 0.12s;" onmouseover="this.style.background='#f0f9ff'" onmouseout="this.style.background='#ffffff'">
          <div style="min-width:0;">
            <div style="font-size:0.75rem;font-weight:900;color:#0f294a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${_esc(pt.uNo)} • ${_esc(pt.nameTa)}</div>
            <div style="font-size:0.68rem;color:#64748b;font-weight:700;">${_esc(pt.block)} • ${_esc(pt.mgmt)} • ${_esc(pt.level)} ${pt.isStateBoard ? '• மாநிலம்' : '• CBSE/பிற'} ${pt.c10 ? '• 10C' : ''}${pt.c12 ? '• 12C' : ''}</div>
          </div>
          <span style="font-size:0.68rem;font-weight:900;padding:2px 6px;border-radius:999px;background:${pt.inDistrict ? '#dcfce7' : '#fef2f2'};color:${pt.inDistrict ? '#15803d' : '#b91c1c'};border:1px solid ${pt.inDistrict ? '#86efac' : '#f87171'};white-space:nowrap;">${pt.inDistrict ? '📍 GPS' : '✏️ GPS சேர்'}</span>
        </div>
      `).join("") + (filtered.length > 120 ? `<div style="text-align:center;font-size:0.70rem;color:#64748b;padding:6px;">மேலும் ${filtered.length - 120} பள்ளிகள் — தேடல்/ஒன்றிய வடிகட்டியைப் பயன்படுத்தவும்</div>` : "");
    }
    _renderDistrictMask();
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
          <button type="button" id="gisMaskToggleBtnV104" onclick="window.toggleCeosvgGisDistrictMaskV104()" style="cursor:pointer;border:1px solid #5eead4;background:#0d9488;color:#fff;border-radius:7px;padding:4px 9px;font-size:0.73rem;font-weight:900;">🔒 சிவகங்கை மட்டும்</button>
          <button type="button" onclick="window.downloadCeosvgGisMapV104('PNG')" style="cursor:pointer;border:1px solid #60a5fa;background:#1d4ed8;color:#fff;border-radius:7px;padding:4px 9px;font-size:0.73rem;font-weight:900;">📥 PNG</button>
          <button type="button" onclick="window.downloadCeosvgGisMapV104('PDF')" style="cursor:pointer;border:1px solid #a78bfa;background:#6d28d9;color:#fff;border-radius:7px;padding:4px 9px;font-size:0.73rem;font-weight:900;">🖨️ A4 PDF</button>
          <button type="button" onclick="window.openCeosvgGisAuditPanelV104()" style="cursor:pointer;border:1px solid #fcd34d;background:rgba(251,191,36,0.18);color:#fde68a;border-radius:7px;padding:4px 9px;font-size:0.73rem;font-weight:900;">⚠️ GPS பிழை: <span id="gisAuditCountBadgeV100">0</span></button>
          <button type="button" onclick="document.getElementById('admGisMapModalV1242').style.display='none'" style="cursor:pointer;border:1px solid #f87171;background:#dc2626;color:#fff;border-radius:7px;padding:5px 12px;font-size:0.75rem;font-weight:900;">✕ மூடு</button>
        </div>
      </div>

      <!-- Body: Left Executive Sidebar + Right Full Interactive Map -->
      <div style="flex:1; display:flex; min-height:0; background:#f8fafc;">
        <div style="width:310px; max-width:38vw; background:#f8fafc; border-right:1.5px solid #cbd5e1; display:flex; flex-direction:column; padding:10px; gap:8px; overflow:hidden;">
          <input type="text" id="gisSearchInpV100" oninput="window.refreshCeosvgGisMapV100()" placeholder="🔍 U.No / பள்ளி / UDISE / HM தேடு..." style="width:100%;box-sizing:border-box;padding:6px 10px;border:1px solid #cbd5e1;border-radius:8px;font-size:0.78rem;font-weight:800;background:#fff;">
          <select id="gisBoardSelV104" onchange="window.refreshCeosvgGisMapV100()" style="width:100%;box-sizing:border-box;padding:5px 8px;border:1.5px solid #0d9488;border-radius:8px;font-size:0.75rem;font-weight:900;background:#f0fdfa;color:#0f3d3e;">
            <option value="">🎓 அனைத்துப் பாடத்திட்டம் (All Boards)</option>
            <option value="STATE">🏛️ மாநில அரசுப் பாடத்திட்டம் மட்டும் (1G + 2A + 3P)</option>
            <option value="NON_STATE">📘 மத்திய / பிற பாடத்திட்டம் (CBSE / ICSE / KV)</option>
          </select>
          <div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;">
            <select id="gisBlockSelV100" onchange="window.refreshCeosvgGisMapV100()" style="width:100%;min-width:0;box-sizing:border-box;padding:5px 6px;border-radius:7px;border:1px solid #cbd5e1;font-size:0.72rem;font-weight:800;background:#fff;">
              <option value="">அனைத்து ஒன்றியம்</option>
            </select>
            <select id="gisMgmtSelV100" onchange="window.refreshCeosvgGisMapV100()" style="width:100%;min-width:0;box-sizing:border-box;padding:5px 6px;border-radius:7px;border:1px solid #cbd5e1;font-size:0.72rem;font-weight:800;background:#fff;">
              <option value="">அனைத்து நிர்வாகம்</option>
              <option value="1G">1G அரசு</option>
              <option value="2A">2A உதவிபெறும்</option>
              <option value="3P">3P தனியார்</option>
              <option value="6CB">6CB CBSE</option>
              <option value="5IC">5IC ICSE</option>
              <option value="4CG">4CG KV</option>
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
          <div id="gisPickBannerV104" style="display:none; position:absolute; top:10px; left:50%; transform:translateX(-50%); z-index:1200; background:#0f172a; color:#fde047; border:2px solid #f59e0b; border-radius:999px; padding:6px 14px; font-size:0.78rem; font-weight:900; box-shadow:0 6px 20px rgba(0,0,0,0.35); align-items:center; gap:10px;">
            <span id="gisPickBannerTextV104">📍 வரைபடத்தில் பள்ளியின் இடத்தைக் கிளிக் செய்யவும்...</span>
            <button type="button" onclick="window.cancelCeosvgGisPickModeV104()" style="cursor:pointer;border:none;background:#dc2626;color:#fff;border-radius:999px;padding:2px 8px;font-size:0.70rem;font-weight:900;">ரத்து</button>
          </div>
          <div id="ceosvgGisMapCanvasV100" style="width:100%; height:100%;"></div>
          <div id="gisQuickFixOverlayV104" style="display:none; position:absolute; inset:0; z-index:1300; background:rgba(15,23,42,0.58); align-items:center; justify-content:center; padding:16px;">
            <div id="gisQuickFixCardV104" style="background:#ffffff; border-radius:14px; width:100%; max-width:460px; max-height:85vh; overflow-y:auto; box-shadow:0 20px 50px rgba(15,23,42,0.38); border:1.5px solid #cbd5e1; padding:16px;"></div>
          </div>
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
          OSM: L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap contributors", maxZoom: 19, crossOrigin: "anonymous" }),
          STREET: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", { attribution: "© Esri World Street Map", maxZoom: 19, crossOrigin: "anonymous" }),
          SAT: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", { attribution: "© Esri World Imagery", maxZoom: 19, crossOrigin: "anonymous" }),
          TOPO: L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}", { attribution: "© Esri Topographic", maxZoom: 19, crossOrigin: "anonymous" })
        };
        _tileLayers[_activeTileKey].addTo(_map);
        _maskLayer = L.layerGroup().addTo(_map);
        _markersLayer = L.layerGroup().addTo(_map);
        _radiusLayer = L.layerGroup().addTo(_map);
        _routeLayer = L.layerGroup().addTo(_map);
        _map.on("click", function(ev) {
          if (!_pickModeUNo || !ev || !ev.latlng) return;
          const uNo = _pickModeUNo;
          const latVal = ev.latlng.lat.toFixed(6);
          const lngVal = ev.latlng.lng.toFixed(6);
          window.cancelCeosvgGisPickModeV104();
          window.openCeosvgGisQuickFixModalV104(uNo, latVal, lngVal);
        });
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

  window.toggleCeosvgGisDistrictMaskV104 = function() {
    _districtOnly = !_districtOnly;
    _renderDistrictMask();
    if (_districtOnly && _map) {
      try { _map.fitBounds(_getEffectiveDistrictPolygon(), { padding: [20, 20], maxZoom: 11 }); } catch (_e) {}
    }
  };

  window.downloadCeosvgGisMapV104 = async function(fmt) {
    const mapEl = document.getElementById("ceosvgGisMapCanvasV100");
    if (!mapEl) return;
    if (typeof html2canvas !== "function") {
      if (typeof showToast === "function") showToast("⚠️ html2canvas நூலகம் தயாராக இல்லை — மீண்டும் முயற்சிக்கவும்.", "#dc2626");
      return;
    }
    if (typeof showToast === "function") showToast("📸 சிவகங்கை GIS வரைபடம் உருவாக்கப்படுகிறது...", "#0f766e");
    try {
      const shot = await html2canvas(mapEl, { useCORS: true, allowTaint: false, backgroundColor: "#f8fafc", scale: 2, logging: false });
      const pad = 24;
      const hdrH = 74;
      const ftrH = 42;
      const out = document.createElement("canvas");
      out.width = shot.width + pad * 2;
      out.height = shot.height + hdrH + ftrH + pad;
      const ctx = out.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, out.width, out.height);

      // Executive Header Bar
      ctx.fillStyle = "#0f294a";
      ctx.fillRect(0, 0, out.width, hdrH);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 28px 'Segoe UI', Arial, sans-serif";
      ctx.fillText("முதன்மைக் கல்வி அலுவலகம், சிவகங்கை — கல்வி நிர்வாக GIS வரைபடம்", pad, 36);

      const brdVal = document.getElementById("gisBoardSelV104")?.value || "";
      const blkVal = document.getElementById("gisBlockSelV100")?.value || "அனைத்து 12 ஒன்றியம்";
      const visTxt = document.getElementById("gisKpiVisibleV100")?.textContent || "";
      const brdTxt = brdVal === "STATE" ? "மாநில அரசுப் பாடத்திட்டம் (1G+2A+3P)" : (brdVal === "NON_STATE" ? "CBSE/ICSE/KV" : "அனைத்துப் பாடத்திட்டம்");
      const modeLbl = _activeMode === "PASS10" ? "10th தேர்ச்சி %" : (_activeMode === "PASS12" ? "12th தேர்ச்சி %" : (_activeMode === "CENTRES" ? "தேர்வு மையங்கள்" : "நிர்வாக வகை"));
      ctx.fillStyle = "#99f6e4";
      ctx.font = "bold 17px 'Segoe UI', Arial, sans-serif";
      ctx.fillText(`பார்வை: ${modeLbl}  |  பாடத்திட்டம்: ${brdTxt}  |  ஒன்றியம்: ${blkVal}  |  பள்ளிகள்: ${visTxt}`, pad, 62);

      // Draw Map Snapshot
      ctx.drawImage(shot, pad, hdrH + 10);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.strokeRect(pad, hdrH + 10, shot.width, shot.height);

      // Executive Footer Bar
      const fy = hdrH + 10 + shot.height + 28;
      ctx.fillStyle = "#334155";
      ctx.font = "bold 15px 'Segoe UI', Arial, sans-serif";
      const dateStr = new Date().toLocaleString("en-IN");
      ctx.fillText(`portal.ceosvg.in  •  ${_districtOnly ? "சிவகங்கை மாவட்டம் மட்டும்" : "முழு வரைபடம்"}  •  உருவாக்கப்பட்ட நேரம்: ${dateStr}`, pad, fy);

      const dataUrl = out.toDataURL("image/png");
      if (fmt === "PDF") {
        const win = window.open("", "_blank");
        if (!win) {
          if (typeof showToast === "function") showToast("⚠️ Pop-up தடுக்கப்பட்டுள்ளது — உலாவியில் Pop-up அனுமதித்து மீண்டும் அழுத்தவும்.", "#d97706");
          return;
        }
        win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Sivagangai GIS Map — portal.ceosvg.in</title><style>@page{size:A4 landscape;margin:6mm;}body{margin:0;display:flex;align-items:center;justify-content:center;background:#fff;}img{max-width:100%;max-height:98vh;object-fit:contain;}</style></head><body><img src="${dataUrl}" onload="setTimeout(function(){window.print();},250)"></body></html>`);
        win.document.close();
      } else {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = `CEOSVG_Sivagangai_GIS_Map_${new Date().toISOString().slice(0, 10)}.png`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { if (a.parentNode) a.parentNode.removeChild(a); }, 300);
        if (typeof showToast === "function") showToast("✅ சிவகங்கை GIS வரைபடம் (HD PNG) பதிவிறக்கம் செய்யப்பட்டது!", "#15803d");
      }
    } catch (err) {
      if (typeof showToast === "function") showToast("⚠️ வரைபடம் Download பிழை: " + (err && err.message ? err.message : err), "#dc2626");
    }
  };

  window.openCeosvgGisAuditPanelV104 = function() {
    const ov = document.getElementById("gisQuickFixOverlayV104");
    const card = document.getElementById("gisQuickFixCardV104");
    if (!ov || !card) return;
    const bad = _schoolPointsCache.filter(p => !p.inDistrict);
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">
        <div>
          <div style="font-size:0.92rem;font-weight:900;color:#991b1b;">⚠️ GPS இல்லாத / தவறான பள்ளிகள் (${bad.length})</div>
          <div style="font-size:0.72rem;color:#64748b;font-weight:700;">இங்கிருந்தே நேரடியாக GPS சேர்க்கலாம் அல்லது CSV பதிவிறக்கம் செய்யலாம்</div>
        </div>
        <button type="button" onclick="document.getElementById('gisQuickFixOverlayV104').style.display='none'" style="cursor:pointer;border:none;background:#f1f5f9;color:#334155;border-radius:7px;padding:4px 9px;font-weight:900;">✕</button>
      </div>
      ${bad.length ? bad.map(p => `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;background:#fef2f2;border:1px solid #fecaca;border-radius:9px;margin-bottom:7px;">
          <div style="min-width:0;">
            <div style="font-size:0.80rem;font-weight:900;color:#0f294a;">${_esc(p.uNo)} • ${_esc(p.nameTa)}</div>
            <div style="font-size:0.70rem;color:#64748b;font-weight:700;">${_esc(p.block)} • UDISE: ${_esc(p.udise || "-")} • ${p.hasCoords ? `தவறான GPS: ${p.lat}, ${p.lng}` : "GPS இல்லை"}</div>
          </div>
          <button type="button" onclick="window.openCeosvgGisQuickFixModalV104('${_esc(p.uNo)}')" style="cursor:pointer;border:none;background:#0d9488;color:#fff;border-radius:7px;padding:6px 10px;font-size:0.73rem;font-weight:900;white-space:nowrap;">📍 GPS சேர்</button>
        </div>
      `).join("") : `<div style="padding:14px;text-align:center;color:#15803d;font-weight:900;">✅ அனைத்து 309 பள்ளிகளுக்கும் சரியான GPS உள்ளது!</div>`}
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;padding-top:8px;border-top:1px solid #e2e8f0;">
        <button type="button" onclick="window.exportCeosvgGisAuditCsvV100()" style="cursor:pointer;border:1px solid #d97706;background:#fffbeb;color:#b45309;border-radius:7px;padding:6px 12px;font-size:0.75rem;font-weight:900;">📥 பிழை அறிக்கை CSV</button>
      </div>
    `;
    ov.style.display = "flex";
  };

  window.openCeosvgGisQuickFixModalV104 = function(uNo, preLat, preLng) {
    const ov = document.getElementById("gisQuickFixOverlayV104");
    const card = document.getElementById("gisQuickFixCardV104");
    if (!ov || !card) return;
    const pt = _schoolPointsCache.find(p => p.uNo === String(uNo));
    if (!pt) return;
    const curLat = preLat !== undefined ? preLat : (pt.lat || "");
    const curLng = preLng !== undefined ? preLng : (pt.lng || "");
    const qUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((pt.nameEn || pt.nameTa) + " " + pt.block + " Sivagangai Tamil Nadu")}`;
    card.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid #e2e8f0;">
        <div>
          <div style="font-size:0.90rem;font-weight:900;color:#0f294a;">📍 GPS முகவரி சேர் / திருத்து</div>
          <div style="font-size:0.74rem;color:#0f766e;font-weight:800;">U.No ${_esc(pt.uNo)} • ${_esc(pt.nameTa)}</div>
        </div>
        <button type="button" onclick="document.getElementById('gisQuickFixOverlayV104').style.display='none'" style="cursor:pointer;border:none;background:#f1f5f9;color:#334155;border-radius:7px;padding:4px 9px;font-weight:900;">✕</button>
      </div>
      <div style="background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;padding:8px 10px;font-size:0.73rem;color:#134e4a;font-weight:700;margin-bottom:10px;">
        💡 <a href="${qUrl}" target="_blank" rel="noopener" style="color:#0369a1;font-weight:900;">Google Maps-இல் இப்பள்ளியைத் தேடு ↗</a> — அங்கு பள்ளியின் மேல் <strong>Right-Click</strong> செய்து வரும் <code>Lat, Lng</code> எண்ணை கீழே Paste செய்யவும் (அல்லது வரைபடத்தில் நேரடியாக கிளிக் செய்யவும்).
      </div>
      <div style="margin-bottom:8px;">
        <label style="display:block;font-size:0.72rem;font-weight:800;color:#475569;margin-bottom:3px;">Google Maps Lat, Lng ஒட்டுக (எ.கா: 9.8477, 78.4809):</label>
        <input type="text" id="gisQuickPasteV104" oninput="window.parseCeosvgGisPasteV104(this.value)" placeholder="9.84770, 78.48090" style="width:100%;box-sizing:border-box;padding:7px 10px;border:1.5px solid #94a3b8;border-radius:8px;font-size:0.80rem;font-weight:800;">
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px;">
        <div>
          <label style="display:block;font-size:0.72rem;font-weight:800;color:#475569;margin-bottom:3px;">Latitude (அட்சரேகை):</label>
          <input type="text" id="gisQuickLatV104" value="${_esc(curLat)}" placeholder="9.50 - 10.45" style="width:100%;box-sizing:border-box;padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.82rem;font-weight:900;">
        </div>
        <div>
          <label style="display:block;font-size:0.72rem;font-weight:800;color:#475569;margin-bottom:3px;">Longitude (தீர்க்கரேகை):</label>
          <input type="text" id="gisQuickLngV104" value="${_esc(curLng)}" placeholder="78.00 - 79.15" style="width:100%;box-sizing:border-box;padding:7px 10px;border:1.5px solid #cbd5e1;border-radius:8px;font-size:0.82rem;font-weight:900;">
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <button type="button" onclick="window.startCeosvgGisPickModeV104('${_esc(pt.uNo)}')" style="cursor:pointer;border:1.5px solid #2563eb;background:#eff6ff;color:#1d4ed8;border-radius:8px;padding:7px 11px;font-size:0.76rem;font-weight:900;">🗺️ வரைபடத்தில் கிளிக் செய்து தேர்ந்தெடு</button>
        <button type="button" onclick="window.saveCeosvgGisQuickFixV104('${_esc(pt.uNo)}')" style="cursor:pointer;border:none;background:#16a34a;color:#fff;border-radius:8px;padding:8px 14px;font-size:0.78rem;font-weight:900;">✅ D1-இல் சேமி (Save GPS)</button>
      </div>
    `;
    ov.style.display = "flex";
  };

  window.parseCeosvgGisPasteV104 = function(val) {
    const m = String(val || "").match(/(-?\d+\.\d+)\s*[,\s]\s*(-?\d+\.\d+)/);
    if (!m) return;
    const latEl = document.getElementById("gisQuickLatV104");
    const lngEl = document.getElementById("gisQuickLngV104");
    if (latEl) latEl.value = m[1];
    if (lngEl) lngEl.value = m[2];
  };

  window.startCeosvgGisPickModeV104 = function(uNo) {
    _pickModeUNo = String(uNo || "").trim();
    const ov = document.getElementById("gisQuickFixOverlayV104");
    if (ov) ov.style.display = "none";
    const bn = document.getElementById("gisPickBannerV104");
    const bt = document.getElementById("gisPickBannerTextV104");
    if (bt) bt.textContent = `📍 U.No ${_pickModeUNo} பள்ளியின் இடத்தை வரைபடத்தில் கிளிக் செய்யவும்...`;
    if (bn) bn.style.display = "inline-flex";
  };

  window.cancelCeosvgGisPickModeV104 = function() {
    _pickModeUNo = "";
    const bn = document.getElementById("gisPickBannerV104");
    if (bn) bn.style.display = "none";
  };

  window.saveCeosvgGisQuickFixV104 = function(uNo) {
    const lat = parseFloat((document.getElementById("gisQuickLatV104")?.value || "").trim());
    const lng = parseFloat((document.getElementById("gisQuickLngV104")?.value || "").trim());
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < BOUNDS_CHECK.minLat || lat > BOUNDS_CHECK.maxLat || lng < BOUNDS_CHECK.minLng || lng > BOUNDS_CHECK.maxLng) {
      if (typeof showToast === "function") showToast("⚠️ சிவகங்கை மாவட்ட எல்லைக்குள் உள்ள சரியான Latitude (9.50–10.45) & Longitude (78.00–79.15) உள்ளிடவும்.", "#dc2626");
      return;
    }
    const latStr = lat.toFixed(6);
    const lngStr = lng.toFixed(6);
    if (typeof propagateSchoolAndHmDetailsEverywhere === "function") {
      propagateSchoolAndHmDetailsEverywhere(uNo, { latitude: latStr, longitude: lngStr, adminEditedV1: true, editedBy: "ADMIN_GIS", updatedAt: Date.now() });
    } else if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) {
      const s = masterSchools.find(m => m && String(m.uNo) === String(uNo));
      if (s) { s.latitude = latStr; s.longitude = lngStr; }
    }
    if (typeof safeSetStorage === "function" && typeof masterSchools !== "undefined") {
      window._activeSyncTargetUNo = String(uNo);
      safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
    }
    if (typeof saveSchoolExtra === "function" && typeof getSchoolExtra === "function") {
      const ex = getSchoolExtra(uNo);
      if (ex) { ex.latitude = latStr; ex.longitude = lngStr; saveSchoolExtra(uNo, ex); }
    }
    const ov = document.getElementById("gisQuickFixOverlayV104");
    if (ov) ov.style.display = "none";
    _schoolPointsCache = _buildSchoolPoints();
    _renderMarkersAndList();
    setTimeout(() => window.focusCeosvgGisSchoolV100(uNo), 200);
    if (typeof showToast === "function") showToast(`✅ U.No ${uNo} பள்ளியின் GPS (${latStr}, ${lngStr}) D1-இல் சேமிக்கப்பட்டது!`, "#15803d", true);
  };

})();