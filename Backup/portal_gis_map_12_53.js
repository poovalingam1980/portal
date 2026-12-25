// ============================================================================
// CEOSVG v1.11: SIVAGANGAI DISTRICT (Phase 1 State Board Exam Road Network + D1 Road Matrix + Google Maps D1 Sync + 12-Block GIS) EDUCATIONAL ADMINISTRATIVE GIS MAP
// Zero-API-Key Leaflet.js + OpenStreetMap / Esri Satellite / CartoDB Voyager
// Features: 309 Schools, 12 Blocks, 10th/12th Pass % Heatmap, Exam Centres,
//           5/10/15 km Haversine Radius Tool, Multi-Stop Inspection Route, GPS Audit
// ============================================================================
(function initCeosvgDistrictGisMapV100() {
  // Optional: Paste your HTTP-referrer-restricted Google Maps JavaScript API Key below
  // (restricted to https://portal.ceosvg.in/* in Google Cloud Console), OR enter it live via the "🔑 G-Maps" button.
  const CEOSVG_DEFAULT_GMAPS_API_KEY = "";
  const CEOSVG_GMAPS_STORAGE_KEY = "ceosvg_gmaps_js_api_key_v108";
  const CEOSVG_GMAPS_D1_STORE_PATH = "ceosvg_live/stores/CEOSVG_GIS_GMAPS_CONFIG_V1";
  const CEOSVG_GPS_D1_STORE_PATH = "ceosvg_live/stores/CEOSVG_GIS_GPS_OVERRIDES_V1";
  let _cloudGpsOverridesV110 = {};
  let _cloudGpsSyncPromiseV110 = null;
  let _cloudGmapsApiKeyV110 = "";
  let _cloudGmapsMetaV110 = null;
  let _cloudGmapsSyncPromiseV110 = null;
  let _gmapsSdkPromise = null;
  let _gmapsLoadedKey = "";
  let _gmapsMutantPromise = null;
  let _pendingGmapsLayerKey = "";
  let _leafletPromise = null;
  let _map = null;
  let _tileLayers = null;
  let _activeTileKey = "OSM";
  let _markersLayer = null;
  let _radiusLayer = null;
  let _routeLayer = null;
  let _roadNetLayerV111 = null;
  const CEOSVG_ROAD_MATRIX_D1_PATH = "ceosvg_live/stores/CEOSVG_ROAD_MATRIX_V1";
  let _roadMatrixCacheV111 = null;
  let _roadMatrixSyncStartedV111 = false;
  let _roadNetExamTypeV111 = "10"; // "10" | "12"
  let _roadNetSpiderOnV111 = false;
  let _roadNetSelectedUNoV111 = "";
  let _maskLayer = null;
  let _viewKind = "VECTOR"; // VECTOR (12-Block Clean Map) | LEAFLET (Live OSM/Sat GIS)
  let _prac10Cache = null;
  let _prac12Cache = null;
  let _pracFetchStarted = false;
  let _vecZoom = 1;
  let _vecPanX = 0;
  let _vecPanY = 0;
  let _vecBaseVb = { x: 18, y: 95, w: 920, h: 920 };
  let _vecDragState = null;
  let _vecDidDrag = false;
  let _gisLang = "TA"; // TA | EN
  let _vecLabelStyle = "PILL"; // PILL (Top-layer readable badge) | CALLOUT (Outside leader lines) | OFF

  // Outside callout label positions [lx, ly, anchor] around the Sivagangai perimeter (zero overlap with pins!)
  const CALLOUT_POS_V107 = {
    "01": [175, 165, "end"],     // S.Pudur (top-left)
    "02": [165, 345, "end"],     // Singampunari (upper-left)
    "03": [645, 200, "start"],   // Tiruppathur (top-right)
    "04": [865, 295, "start"],   // Kallal (upper-right)
    "05": [915, 395, "start"],   // Sakkottai (right-top)
    "06": [925, 555, "start"],   // Kannangudi (far-right)
    "07": [895, 735, "start"],   // Devakottai (lower-right)
    "08": [815, 865, "start"],   // Kalayarkoil (bottom-right)
    "09": [565, 1005, "middle"], // Ilayangudi (bottom)
    "10": [155, 925, "end"],     // Manamadurai (bottom-left)
    "11": [70, 565, "end"],      // Thiruppuvanam (far-left)
    "12": [140, 475, "end"]      // Sivagangai (mid-left)
  };

  function _t(ta, en) {
    return _gisLang === "EN" ? en : ta;
  }
  let _showCentreLabels = false; // Optional Exam Centre numbers on Vector map
  let _showPinsOnVector = true; // Show HS (●) & HSS (◆) markers on 12-Block Vector map
  let _districtOnly = true; // Sivagangai-only spotlight mask ON by default
  const SVG_12_BLOCKS_V105 = [{"code":"01","ta":"சி.புதூர்","en":"S.Pudur","keys":["pudur","s.pudur","01"],"fill":"#d6d0b8","cx":361.9,"cy":197.4,"bbox":[289,116,135,144],"pts":[[351,114],[345,126],[345,141],[353,144],[353,149],[342,159],[319,160],[298,170],[301,175],[310,178],[298,203],[287,211],[289,217],[295,220],[290,233],[290,247],[320,247],[325,252],[340,255],[348,261],[356,261],[359,255],[385,253],[391,258],[415,259],[422,245],[419,234],[423,224],[425,193],[417,179],[401,168],[401,158],[410,151],[411,137],[398,135],[392,126],[364,114]]},{"code":"02","ta":"சிங்கம்புணரி","en":"Singampunari","keys":["singampunari","02"],"fill":"#6ee79b","cx":395.9,"cy":394.9,"bbox":[302,258,187,257],"pts":[[332,256],[329,265],[314,268],[310,274],[300,279],[303,291],[318,308],[309,334],[302,344],[308,357],[321,361],[310,382],[325,389],[334,390],[338,386],[347,388],[357,400],[368,396],[377,404],[376,413],[364,422],[367,452],[361,452],[357,462],[337,466],[334,469],[337,479],[342,484],[352,487],[365,483],[418,486],[440,495],[461,516],[484,511],[490,505],[489,492],[478,468],[478,428],[454,377],[449,350],[435,331],[424,324],[421,326],[423,332],[415,335],[391,332],[376,317],[378,302],[392,289],[385,282],[383,276],[373,283],[363,283],[354,276],[353,262],[345,262],[338,256]]},{"code":"03","ta":"திருப்பத்தூர்","en":"Tiruppathur","keys":["thiruppathur","tiruppathur","03"],"fill":"#7cc4f5","cx":507.5,"cy":355.5,"bbox":[421,239,170,241],"pts":[[481,237],[477,241],[477,246],[482,257],[476,266],[470,266],[458,274],[447,268],[442,269],[434,277],[433,284],[425,288],[421,296],[422,313],[419,319],[435,327],[450,348],[456,377],[480,427],[478,456],[483,478],[486,481],[517,481],[525,477],[535,453],[541,447],[550,460],[556,458],[554,440],[559,419],[572,406],[574,386],[590,383],[592,377],[575,367],[574,346],[568,341],[575,326],[575,317],[554,296],[555,287],[547,280],[553,276],[552,266],[540,255],[521,254],[494,240]]},{"code":"04","ta":"கல்லல்","en":"Kallal","keys":["kallal","04"],"fill":"#cbb2e3","cx":583.8,"cy":521.1,"bbox":[489,386,186,242],"pts":[[590,384],[581,384],[575,388],[573,407],[560,420],[555,442],[557,460],[552,464],[542,451],[536,455],[524,481],[533,505],[509,521],[515,541],[489,581],[488,602],[495,610],[517,602],[520,607],[521,624],[525,629],[559,626],[588,611],[600,608],[602,599],[606,596],[621,595],[638,589],[667,551],[676,528],[674,518],[663,514],[652,502],[651,479],[657,454],[639,437],[640,420],[633,415],[631,409],[603,408],[593,403]]},{"code":"05","ta":"சாக்கோட்டை","en":"Sakkottai","keys":["sakkottai","karaikudi","05"],"fill":"#d9e64c","cx":727.0,"cy":420.2,"bbox":[594,312,292,204],"pts":[[592,377],[592,400],[603,407],[633,408],[634,414],[641,418],[639,436],[659,455],[651,481],[653,502],[663,513],[678,517],[697,501],[701,476],[726,469],[757,478],[775,512],[789,512],[808,503],[828,499],[833,495],[834,483],[827,477],[827,473],[832,474],[844,463],[838,448],[850,440],[852,432],[865,426],[875,440],[887,432],[884,423],[878,418],[878,407],[873,399],[869,399],[851,415],[843,412],[839,405],[831,406],[826,399],[812,391],[813,378],[808,369],[801,373],[786,369],[781,377],[766,389],[763,396],[751,396],[750,386],[736,382],[734,369],[720,357],[726,323],[715,310],[706,311],[700,316],[688,317],[673,325],[670,331],[670,346],[675,353],[672,357],[660,356],[645,362],[635,362],[627,351],[613,348]]},{"code":"06","ta":"கண்ணங்குடி","en":"Kannangudi","keys":["kannangudi","06"],"fill":"#ffd45c","cx":797.4,"cy":544.7,"bbox":[700,472,215,166],"pts":[[701,482],[698,505],[745,550],[772,589],[781,615],[795,639],[805,639],[808,636],[803,624],[821,601],[833,595],[862,597],[871,582],[890,575],[893,569],[904,563],[903,544],[916,539],[913,536],[906,537],[897,531],[877,531],[876,521],[869,514],[856,515],[846,511],[831,499],[813,503],[788,514],[774,514],[754,478],[728,470],[706,475]]},{"code":"07","ta":"தேவகோட்டை","en":"Devakottai","keys":["devakottai","07"],"fill":"#e6d8b5","cx":704.8,"cy":659.9,"bbox":[604,507,198,288],"pts":[[692,505],[676,519],[675,534],[669,549],[642,586],[630,593],[606,597],[602,601],[606,609],[629,626],[620,630],[611,643],[614,648],[618,647],[628,653],[623,661],[623,676],[617,685],[622,687],[628,678],[632,687],[631,696],[613,708],[613,719],[628,722],[639,750],[637,755],[629,758],[632,773],[645,776],[688,759],[721,770],[721,781],[728,794],[732,796],[735,789],[741,783],[751,780],[762,765],[789,765],[796,755],[797,743],[803,736],[801,729],[787,721],[787,701],[781,689],[776,663],[781,645],[790,635],[769,587],[744,551],[696,505]]},{"code":"08","ta":"காளையார்கோவில்","en":"Kalayarkoil","keys":["kalayarkoil","kalaiyarkoil","08"],"fill":"#5eead4","cx":505.6,"cy":693.8,"bbox":[390,482,247,364],"pts":[[521,480],[489,482],[487,486],[492,506],[482,514],[462,519],[452,562],[449,565],[431,565],[419,572],[418,598],[412,621],[394,652],[406,686],[403,704],[391,726],[388,743],[404,758],[412,774],[418,818],[446,839],[451,847],[478,815],[491,808],[524,811],[567,801],[578,833],[589,833],[611,821],[628,803],[624,791],[612,784],[612,778],[605,773],[605,769],[626,771],[630,763],[625,756],[638,753],[630,726],[612,720],[612,708],[631,693],[628,681],[622,689],[617,686],[618,677],[623,674],[623,665],[620,661],[625,658],[625,654],[618,650],[613,653],[611,646],[624,623],[608,610],[596,609],[559,627],[523,630],[516,604],[496,612],[487,602],[488,580],[513,542],[509,519],[531,506],[528,490]]},{"code":"09","ta":"இளையான்குடி","en":"Ilayangudi","keys":["ilayangudi","ilaiyangudi","09"],"fill":"#fef08a","cx":567.1,"cy":885.5,"bbox":[423,804,302,194],"pts":[[421,907],[421,921],[429,935],[445,933],[456,942],[467,943],[486,957],[494,958],[506,967],[512,967],[514,975],[521,982],[543,989],[561,999],[563,992],[557,982],[557,975],[582,961],[586,955],[586,941],[582,931],[582,921],[586,918],[596,921],[613,920],[626,924],[632,932],[647,933],[653,941],[674,934],[692,935],[713,930],[717,927],[712,922],[713,918],[722,915],[726,905],[711,898],[703,900],[691,884],[696,878],[688,869],[688,862],[696,851],[693,838],[701,826],[699,817],[681,802],[657,805],[651,816],[647,811],[625,809],[611,823],[588,835],[578,835],[575,832],[569,805],[564,802],[524,812],[492,809],[478,817],[461,836],[452,852],[457,862],[443,882],[424,898]]},{"code":"10","ta":"மானாமதுரை","en":"Manamadurai","keys":["manamadurai","10"],"fill":"#f9a8d4","cx":340.1,"cy":824.4,"bbox":[205,737,248,198],"pts":[[203,776],[205,781],[243,782],[243,814],[246,817],[243,821],[243,833],[248,837],[250,845],[243,854],[250,860],[256,854],[263,862],[281,860],[297,868],[297,888],[321,901],[322,918],[327,924],[349,900],[356,899],[361,903],[368,897],[381,908],[407,911],[404,920],[421,936],[424,934],[419,922],[420,901],[441,881],[454,861],[447,844],[416,819],[410,774],[403,760],[389,746],[309,756],[291,750],[274,735],[256,744],[241,761],[211,765]]},{"code":"11","ta":"திருப்புவனம்","en":"Thiruppuvanam","keys":["thiruppuvanam","tiruppuvanam","11"],"fill":"#7dd3fc","cx":186.5,"cy":701.1,"bbox":[36,585,302,185],"pts":[[273,590],[262,584],[250,583],[226,598],[220,618],[225,638],[217,656],[201,660],[194,653],[165,651],[163,653],[177,672],[177,678],[165,687],[159,687],[146,679],[145,672],[151,664],[148,661],[136,658],[132,660],[111,647],[104,653],[96,649],[86,654],[79,648],[68,647],[59,652],[60,670],[48,666],[36,670],[34,676],[40,685],[38,701],[42,708],[49,707],[64,692],[79,690],[95,705],[99,713],[98,721],[82,750],[78,747],[70,749],[67,746],[67,739],[77,732],[76,725],[64,716],[49,717],[52,736],[58,740],[56,746],[63,754],[73,757],[72,768],[78,771],[106,752],[130,752],[153,763],[166,758],[178,767],[200,758],[209,764],[241,758],[255,742],[275,732],[299,751],[310,754],[336,751],[339,743],[332,714],[316,695],[296,685],[259,688],[228,657],[228,647],[267,605]]},{"code":"12","ta":"சிவகங்கை","en":"Sivagangai","keys":["sivagangai","12"],"fill":"#fef9c3","cx":354.4,"cy":613.3,"bbox":[232,487,228,262],"pts":[[417,488],[396,485],[366,485],[355,488],[355,495],[368,509],[364,528],[357,532],[364,552],[339,561],[302,568],[291,567],[282,560],[278,567],[278,589],[269,606],[230,648],[232,660],[259,686],[294,682],[322,698],[334,713],[343,750],[387,742],[388,729],[402,703],[405,684],[391,655],[411,620],[418,570],[431,563],[448,563],[455,546],[461,520],[439,497]]}];

  function _matchBlockDefV105(blockStr) {
    const raw = String(blockStr || "").trim().toLowerCase();
    if (!raw) return null;
    const numM = raw.match(/^0?(\d{1,2})/);
    if (numM) {
      const code = numM[1].padStart(2, "0");
      const byCode = SVG_12_BLOCKS_V105.find(b => b.code === code);
      if (byCode) return byCode;
    }
    return SVG_12_BLOCKS_V105.find(b => b.keys.some(k => raw.includes(k))) || null;
  }

  function _pointInPolyV105(x, y, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const xi = poly[i][0], yi = poly[i][1];
      const xj = poly[j][0], yj = poly[j][1];
      const intersect = ((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / ((yj - yi) || 1e-9) + xi);
      if (intersect) inside = !inside;
    }
    return inside;
  }

  function _solve3x3V105(A, b) {
    const M = A.map((r, i) => [r[0], r[1], r[2], b[i]]);
    for (let col = 0; col < 3; col++) {
      let piv = col;
      for (let r = col + 1; r < 3; r++) if (Math.abs(M[r][col]) > Math.abs(M[piv][col])) piv = r;
      const tmp = M[col]; M[col] = M[piv]; M[piv] = tmp;
      const div = M[col][col];
      if (Math.abs(div) < 1e-12) return null;
      for (let c = col; c < 4; c++) M[col][c] /= div;
      for (let r = 0; r < 3; r++) {
        if (r === col) continue;
        const f = M[r][col];
        for (let c = col; c < 4; c++) M[r][c] -= f * M[col][c];
      }
    }
    return [M[0][3], M[1][3], M[2][3]];
  }

  function _calibrateGeoToSvgV105(points) {
    const byCode = {};
    points.forEach(p => {
      if (!p.inDistrict) return;
      const bd = _matchBlockDefV105(p.block);
      if (!bd) return;
      if (!byCode[bd.code]) byCode[bd.code] = { sumLat: 0, sumLng: 0, n: 0, bd };
      byCode[bd.code].sumLat += p.lat;
      byCode[bd.code].sumLng += p.lng;
      byCode[bd.code].n += 1;
    });
    const pairs = Object.values(byCode).filter(g => g.n > 0).map(g => ({
      lat: g.sumLat / g.n,
      lng: g.sumLng / g.n,
      x: g.bd.cx,
      y: g.bd.cy
    }));
    if (pairs.length >= 3) {
      let s00 = 0, s01 = 0, s02 = 0, s11 = 0, s12 = 0, s22 = 0;
      let bx0 = 0, bx1 = 0, bx2 = 0, by0 = 0, by1 = 0, by2 = 0;
      pairs.forEach(p => {
        s00 += 1; s01 += p.lng; s02 += p.lat;
        s11 += p.lng * p.lng; s12 += p.lng * p.lat; s22 += p.lat * p.lat;
        bx0 += p.x; bx1 += p.lng * p.x; bx2 += p.lat * p.x;
        by0 += p.y; by1 += p.lng * p.y; by2 += p.lat * p.y;
      });
      const A = [[s00, s01, s02], [s01, s11, s12], [s02, s12, s22]];
      const cx = _solve3x3V105(A, [bx0, bx1, bx2]);
      const cy = _solve3x3V105(A, [by0, by1, by2]);
      if (cx && cy) {
        return (lat, lng) => [cx[0] + cx[1] * lng + cx[2] * lat, cy[0] + cy[1] * lng + cy[2] * lat];
      }
    }
    return (lat, lng) => [
      50 + ((lng - 78.15) / 0.88) * 860,
      980 - ((lat - 9.58) / 0.82) * 860
    ];
  }
  let _pickModeUNo = ""; // When set, clicking map picks GPS for this school
  let _activeMode = "MGMT"; // MGMT | CENTRES | PRACTICAL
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

  function _readLocalPracDataV106(globalVar, localKey) {
    if (globalVar && Array.isArray(globalVar.centres)) return globalVar;
    try {
      const raw = localStorage.getItem(localKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.centres)) return parsed;
      }
    } catch (_e) {}
    return null;
  }

  async function _ensurePracticalCentresLoadedV106() {
    if (!_prac10Cache) _prac10Cache = _readLocalPracDataV106(window._ceosvgPrac10LiveDataV1125, "CEOSVG_PRACTICAL_10TH_MAPPING_V1");
    if (!_prac12Cache) _prac12Cache = _readLocalPracDataV106(window._ceosvgPrac12LiveDataV1124, "CEOSVG_PRACTICAL_12TH_MAPPING_V1");
    if (_pracFetchStarted || typeof buildFirebaseEndpoint !== "function") return;
    _pracFetchStarted = true;
    let updated = false;
    try {
      if (!_prac10Cache || !Array.isArray(_prac10Cache.centres) || !_prac10Cache.centres.length) {
        const r10 = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_PRACTICAL_10TH_MAPPING_V1"));
        if (r10 && r10.ok) {
          const d10 = await r10.json();
          if (d10 && Array.isArray(d10.centres) && d10.centres.length) {
            _prac10Cache = d10;
            window._ceosvgPrac10LiveDataV1125 = d10;
            try { localStorage.setItem("CEOSVG_PRACTICAL_10TH_MAPPING_V1", JSON.stringify(d10)); } catch (_e) {}
            updated = true;
          }
        }
      }
    } catch (_e10) {}
    try {
      if (!_prac12Cache || !Array.isArray(_prac12Cache.centres) || !_prac12Cache.centres.length) {
        const r12 = await fetch(buildFirebaseEndpoint("ceosvg_live/stores/CEOSVG_PRACTICAL_12TH_MAPPING_V1"));
        if (r12 && r12.ok) {
          const d12 = await r12.json();
          if (d12 && Array.isArray(d12.centres) && d12.centres.length) {
            _prac12Cache = d12;
            window._ceosvgPrac12LiveDataV1124 = d12;
            try { localStorage.setItem("CEOSVG_PRACTICAL_12TH_MAPPING_V1", JSON.stringify(d12)); } catch (_e) {}
            updated = true;
          }
        }
      }
    } catch (_e12) {}
    if (updated) {
      _schoolPointsCache = _buildSchoolPoints();
      _renderMarkersAndList();
    }
  }

  function _extractPracticalMapV106(dataObj, fallbackLabel) {
    const map = {};
    if (!dataObj || !Array.isArray(dataObj.centres)) return map;
    dataObj.centres.forEach(c => {
      if (!c) return;
      const code = String(c.centreNo || c.centreCode || c.cNo || fallbackLabel).trim();
      let hostU = String(c.hostUNo || "").trim();
      if (!hostU && Array.isArray(c.schools)) {
        const hObj = c.schools.find(x => x && x.isHost && x.uNo);
        if (hObj) hostU = String(hObj.uNo).trim();
      }
      if (hostU) {
        map[hostU] = {
          code,
          schoolsCount: Array.isArray(c.schools) ? c.schools.length : 1,
          zone: String(c.zone || "").trim()
        };
      }
    });
    return map;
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
    const p10Data = _prac10Cache || _readLocalPracDataV106(window._ceosvgPrac10LiveDataV1125, "CEOSVG_PRACTICAL_10TH_MAPPING_V1");
    const p12Data = _prac12Cache || _readLocalPracDataV106(window._ceosvgPrac12LiveDataV1124, "CEOSVG_PRACTICAL_12TH_MAPPING_V1");
    const prac10Map = _extractPracticalMapV106(p10Data, "10th Prac");
    const prac12Map = _extractPracticalMapV106(p12Data, "12th Prac");

    return list.map(s => {
      const uNo = String(s.uNo || "").trim();
      const extra = (typeof getSchoolExtra === "function") ? (getSchoolExtra(uNo) || {}) : {};
      const latRaw = s.latitude || extra.latitude || (extra.ebs2026 && extra.ebs2026.f1 && extra.ebs2026.f1.latitude) || "";
      const lngRaw = s.longitude || extra.longitude || (extra.ebs2026 && extra.ebs2026.f1 && extra.ebs2026.f1.longitude) || "";
      const lat = parseFloat(String(latRaw).replace(/[^\d.-]/g, ""));
      const lng = parseFloat(String(lngRaw).replace(/[^\d.-]/g, ""));
      const hasCoords = Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0;
      const inDistrict = hasCoords && lat >= BOUNDS_CHECK.minLat && lat <= BOUNDS_CHECK.maxLat && lng >= BOUNDS_CHECK.minLng && lng <= BOUNDS_CHECK.maxLng;

      const c10Val = c10Map[uNo] || String(s.centre10 || extra.centre10 || "").trim();
      const c12Val = c12Map[uNo] || String(s.centre12 || extra.centre12 || "").trim();
      const pr10 = prac10Map[uNo] || null;
      const pr12 = prac12Map[uNo] || null;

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
        c10: c10Val,
        c12: c12Val,
        pr10: pr10 ? pr10.code : "",
        pr10Schools: pr10 ? pr10.schoolsCount : 0,
        pr12: pr12 ? pr12.code : "",
        pr12Schools: pr12 ? pr12.schoolsCount : 0,
        isStateBoard: _isStateBoardMgmt(s.mgmt1)
      };
    });
  }

  function _getPinStyle(pt) {
    if (_activeMode === "PRACTICAL") {
      if (pt.pr10 && pt.pr12) return { fill: "#db2777", stroke: "#831843", r: 9 };
      if (pt.pr10) return { fill: "#0d9488", stroke: "#134e4a", r: 8 };
      if (pt.pr12) return { fill: "#ea580c", stroke: "#7c2d12", r: 8 };
      return { fill: "#cbd5e1", stroke: "#64748b", r: 5 };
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
    if (pt.c10) badges.push(`<span style="background:#f0fdfa;color:#0f766e;border:1px solid #99f6e4;padding:1px 6px;border-radius:4px;font-weight:900;">10th பொது: ${_esc(pt.c10)}</span>`);
    if (pt.c12) badges.push(`<span style="background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;padding:1px 6px;border-radius:4px;font-weight:900;">12th பொது: ${_esc(pt.c12)}</span>`);
    if (pt.pr10) badges.push(`<span style="background:#ecfeff;color:#0e7490;border:1px solid #a5f3fc;padding:1px 6px;border-radius:4px;font-weight:900;">🔬 10th செய்முறை: ${_esc(pt.pr10)}${pt.pr10Schools > 1 ? ` (${pt.pr10Schools} பள்ளிகள்)` : ""}</span>`);
    if (pt.pr12) badges.push(`<span style="background:#fff7ed;color:#c2410c;border:1px solid #fed7aa;padding:1px 6px;border-radius:4px;font-weight:900;">🧪 12th செய்முறை: ${_esc(pt.pr12)}${pt.pr12Schools > 1 ? ` (${pt.pr12Schools} பள்ளிகள்)` : ""}</span>`);
    const perfLine = "";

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
          ${["1G", "2A", "3P"].includes(pt.mgmt) ? `<button type="button" onclick="window.openCeosvgRoadNetForSchoolV111('${_esc(pt.uNo)}')" style="cursor:pointer;border:1px solid #0f766e;background:#f0fdfa;color:#0f766e;border-radius:6px;padding:3px 7px;font-size:11px;font-weight:900;">🛣️ அருகாமை மையங்கள்</button>` : ""}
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
      if (ctr === "CBOTH" && !(pt.c10 && pt.c12)) return false;
      if (ctr === "P10" && !pt.pr10) return false;
      if (ctr === "P12" && !pt.pr12) return false;
      if (ctr === "PBOTH" && !(pt.pr10 && pt.pr12)) return false;
      if (ctr === "PANY" && !(pt.pr10 || pt.pr12)) return false;
      if (ctr === "CANY" && !(pt.c10 || pt.c12 || pt.pr10 || pt.pr12)) return false;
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
    const symRow = `<div style="margin-bottom:3px;padding-bottom:3px;border-bottom:1px dashed #e2e8f0;color:#0f294a;font-size:0.69rem;"><strong>${_t("குறியீடு:", "Symbols:")}</strong> &nbsp; <span style="color:#0f766e;">● ${_t("உயர்நிலை (HS)", "High School (HS)")}</span> &nbsp;|&nbsp; <span style="color:#1d4ed8;">◆ ${_t("மேல்நிலை (HSS)", "Hr. Sec (HSS)")}</span></div>`;
    let colRow = "";
    if (_activeMode === "PRACTICAL") {
      colRow = `<span style="color:#0d9488;">● ${_t("10th செய்முறை", "10th Practical")}</span> &nbsp; <span style="color:#ea580c;">◆ ${_t("12th செய்முறை", "12th Practical")}</span> &nbsp; <span style="color:#db2777;">◆ ${_t("இரு செய்முறை", "Both Practical")}</span>`;
    } else if (_activeMode === "CENTRES") {
      colRow = `<span style="color:#0d9488;">● ${_t("10th பொது", "10th Public")}</span> &nbsp; <span style="color:#2563eb;">◆ ${_t("12th பொது", "12th Public")}</span> &nbsp; <span style="color:#7c3aed;">◆ ${_t("இரு மையம்", "Both Centres")}</span>`;
    } else {
      colRow = `<span style="color:#16a34a;">● ${_t("1G அரசு", "1G Govt")}</span> &nbsp; <span style="color:#2563eb;">● ${_t("2A உதவி", "2A Aided")}</span> &nbsp; <span style="color:#9333ea;">● ${_t("3P தனியார்", "3P Private")}</span> &nbsp; <span style="color:#475569;">● ${_t("CBSE/பிற", "CBSE/Other")}</span>`;
    }
    el.innerHTML = symRow + `<div>${colRow}</div>`;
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

  function _applyVectorViewBoxV106() {
    const svg = document.getElementById("ceosvgVectorSvgV105");
    if (!svg) return;
    const z = Math.max(1, Math.min(6, _vecZoom));
    const curW = _vecBaseVb.w / z;
    const curH = _vecBaseVb.h / z;
    const maxPanX = (_vecBaseVb.w - curW) / 2 + 120;
    const maxPanY = (_vecBaseVb.h - curH) / 2 + 120;
    _vecPanX = Math.max(-maxPanX, Math.min(maxPanX, _vecPanX));
    _vecPanY = Math.max(-maxPanY, Math.min(maxPanY, _vecPanY));
    const vx = _vecBaseVb.x + (_vecBaseVb.w - curW) / 2 - _vecPanX;
    const vy = _vecBaseVb.y + (_vecBaseVb.h - curH) / 2 - _vecPanY;
    svg.setAttribute("viewBox", `${vx.toFixed(1)} ${vy.toFixed(1)} ${curW.toFixed(1)} ${curH.toFixed(1)}`);
    const zLbl = document.getElementById("gisVecZoomPctV106");
    if (zLbl) zLbl.textContent = `${Math.round(z * 100)}%`;
  }

  function _bindVectorZoomPanEventsV106() {
    const stage = document.getElementById("ceosvgVectorStageV106");
    if (!stage || stage._boundV106) return;
    stage._boundV106 = true;
    stage.addEventListener("wheel", function(ev) {
      ev.preventDefault();
      const factor = ev.deltaY < 0 ? 1.22 : (1 / 1.22);
      _vecZoom = Math.max(1, Math.min(6, _vecZoom * factor));
      if (_vecZoom <= 1.02) { _vecZoom = 1; _vecPanX = 0; _vecPanY = 0; }
      _applyVectorViewBoxV106();
    }, { passive: false });

    stage.addEventListener("pointerdown", function(ev) {
      if (ev.button !== 0) return;
      _vecDidDrag = false;
      _vecDragState = { startX: ev.clientX, startY: ev.clientY, origPanX: _vecPanX, origPanY: _vecPanY };
      stage.style.cursor = "grabbing";
    });
    window.addEventListener("pointermove", function(ev) {
      if (!_vecDragState) return;
      const dx = ev.clientX - _vecDragState.startX;
      const dy = ev.clientY - _vecDragState.startY;
      if (Math.abs(dx) > 5 || Math.abs(dy) > 5) _vecDidDrag = true;
      if (!_vecDidDrag) return;
      const svg = document.getElementById("ceosvgVectorSvgV105");
      if (!svg) return;
      const rect = svg.getBoundingClientRect();
      const scaleX = (_vecBaseVb.w / _vecZoom) / Math.max(1, rect.width);
      const scaleY = (_vecBaseVb.h / _vecZoom) / Math.max(1, rect.height);
      _vecPanX = _vecDragState.origPanX + dx * scaleX;
      _vecPanY = _vecDragState.origPanY + dy * scaleY;
      _applyVectorViewBoxV106();
    });
    window.addEventListener("pointerup", function() {
      if (!_vecDragState) return;
      _vecDragState = null;
      const stg = document.getElementById("ceosvgVectorStageV106");
      if (stg) stg.style.cursor = "grab";
    });
  }

  function _renderVectorBlockMapV105(filtered) {
    const wrap = document.getElementById("ceosvgVectorMapCanvasV105");
    if (!wrap) return;
    const selBlkVal = document.getElementById("gisBlockSelV100")?.value || "";
    const selBlkDef = selBlkVal ? _matchBlockDefV105(selBlkVal) : null;
    const proj = _calibrateGeoToSvgV105(_schoolPointsCache);

    const blkStats = {};
    SVG_12_BLOCKS_V105.forEach(b => {
      blkStats[b.code] = { hs: 0, hss: 0, total: 0, c10: 0, c12: 0, pr10: 0, pr12: 0 };
    });
    filtered.forEach(pt => {
      const bd = _matchBlockDefV105(pt.block);
      if (!bd) return;
      const st = blkStats[bd.code];
      st.total += 1;
      if (pt.level === "HSS") st.hss += 1; else st.hs += 1;
      if (pt.c10) st.c10 += 1;
      if (pt.c12) st.c12 += 1;
      if (pt.pr10) st.pr10 += 1;
      if (pt.pr12) st.pr12 += 1;
    });

    // Expand viewBox slightly when CALLOUT outside labels are active so all 12 outer labels fit cleanly
    let vbX = (_vecLabelStyle === "CALLOUT" && !selBlkDef) ? -65 : 18;
    let vbY = (_vecLabelStyle === "CALLOUT" && !selBlkDef) ? 95 : 95;
    let vbW = (_vecLabelStyle === "CALLOUT" && !selBlkDef) ? 1150 : 920;
    let vbH = (_vecLabelStyle === "CALLOUT" && !selBlkDef) ? 950 : 920;
    if (selBlkDef) {
      const [bx, by, bw, bh] = selBlkDef.bbox;
      const pad = Math.max(45, Math.round(Math.max(bw, bh) * 0.18));
      vbX = Math.max(0, bx - pad);
      vbY = Math.max(85, by - pad);
      vbW = bw + pad * 2;
      vbH = bh + pad * 2;
    }
    _vecBaseVb = { x: vbX, y: vbY, w: vbW, h: vbH };

    const blocksToDraw = selBlkDef ? [selBlkDef] : SVG_12_BLOCKS_V105;

    // LAYER 1: 12 Block Polygons ONLY (no text yet so pins sit above polygons, below labels!)
    const polySvg = blocksToDraw.map(b => {
      const st = blkStats[b.code];
      const bName = _gisLang === "EN" ? b.en : b.ta;
      const ptsStr = b.pts.map(p => `${p[0]},${p[1]}`).join(" ");
      return `
        <g class="ceosvg-blk-group" style="cursor:pointer;" onclick="if(!window._gisVecWasDragV106()) window.selectCeosvgVectorBlockV105('${b.code}')">
          <polygon points="${ptsStr}" fill="${b.fill}" fill-opacity="0.88" stroke="#0f172a" stroke-width="${selBlkDef ? 2.5 : 2.2}" stroke-linejoin="round">
            <title>${_esc(bName)} — ${_t("மொத்தம்", "Total")}: ${st.total} (HS: ${st.hs}, HSS: ${st.hss})</title>
          </polygon>
        </g>`;
    }).join("");

    // LAYER 2: School Pins (● HS Circle, ◆ HSS Diamond)
    let pinsSvg = "";
    if (_showPinsOnVector) {
      const pinScale = selBlkDef ? Math.max(0.62, vbW / 650) : 0.92;
      const hsR = +(4.8 * pinScale).toFixed(1);
      const hssS = +(6.2 * pinScale).toFixed(1);
      const visiblePts = filtered.filter(pt => {
        const bd = _matchBlockDefV105(pt.block);
        if (!bd) return false;
        if (selBlkDef && bd.code !== selBlkDef.code) return false;
        return pt.inDistrict;
      });
      pinsSvg = visiblePts.map(pt => {
        const bd = _matchBlockDefV105(pt.block);
        let [px, py] = proj(pt.lat, pt.lng);
        if (bd && !_pointInPolyV105(px, py, bd.pts)) {
          for (let step = 1; step <= 8; step++) {
            const t = step / 8;
            const nx = px + (bd.cx - px) * t;
            const ny = py + (bd.cy - py) * t;
            if (_pointInPolyV105(nx, ny, bd.pts)) { px = nx; py = ny; break; }
          }
        }
        const st = _getPinStyle(pt);
        const rx = px.toFixed(1), ry = py.toFixed(1);
        const schNm = _gisLang === "EN" ? (pt.nameEn || pt.nameTa) : (pt.nameTa || pt.nameEn);
        const tip = `${pt.uNo} • ${schNm} (${pt.level} • ${pt.mgmt})${pt.c10 ? " | 10th Pub:" + pt.c10 : ""}${pt.c12 ? " | 12th Pub:" + pt.c12 : ""}${pt.pr10 ? " | 10th Prac:" + pt.pr10 : ""}${pt.pr12 ? " | 12th Prac:" + pt.pr12 : ""}`;
        const ctrCode = (_activeMode === "PRACTICAL")
          ? (pt.pr10 || pt.pr12 || "")
          : (pt.c10 || pt.c12 || pt.pr10 || pt.pr12 || "");
        const ctrTag = (_showCentreLabels && ctrCode)
          ? `<text x="${(px + hssS + 3).toFixed(1)}" y="${(py + 3).toFixed(1)}" font-family="Arial,sans-serif" font-size="${(9.5 * pinScale).toFixed(1)}" font-weight="900" fill="#0f172a" stroke="#ffffff" stroke-width="2.5" paint-order="stroke">${_esc(ctrCode)}</text>`
          : "";
        if (pt.level === "HSS") {
          const dPts = `${rx},${(py - hssS).toFixed(1)} ${(px + hssS).toFixed(1)},${ry} ${rx},${(py + hssS).toFixed(1)} ${(px - hssS).toFixed(1)},${ry}`;
          return `<g style="cursor:pointer;" onclick="event.stopPropagation(); if(!window._gisVecWasDragV106()) window.openCeosvgVectorSchoolCardV105('${_esc(pt.uNo)}')"><polygon points="${dPts}" fill="${st.fill}" stroke="#ffffff" stroke-width="1.4"><title>${_esc(tip)}</title></polygon>${ctrTag}</g>`;
        }
        return `<g style="cursor:pointer;" onclick="event.stopPropagation(); if(!window._gisVecWasDragV106()) window.openCeosvgVectorSchoolCardV105('${_esc(pt.uNo)}')"><circle cx="${rx}" cy="${ry}" r="${hsR}" fill="${st.fill}" stroke="#ffffff" stroke-width="1.3"><title>${_esc(tip)}</title></circle>${ctrTag}</g>`;
      }).join("");
    }

    // LAYER 3: TOP-MOST BLOCK LABELS (NEVER hidden behind pins!)
    let labelsSvg = "";
    if (_vecLabelStyle !== "OFF") {
      labelsSvg = blocksToDraw.map(b => {
        const st = blkStats[b.code];
        const bName = _gisLang === "EN" ? b.en : b.ta;
        const subLine = `${st.total} (HS:${st.hs} • HSS:${st.hss})`;
        if (_vecLabelStyle === "CALLOUT" && !selBlkDef && CALLOUT_POS_V107[b.code]) {
          const [lx, ly, anc] = CALLOUT_POS_V107[b.code];
          const boxW = Math.max(122, bName.length * (_gisLang === "EN" ? 9.5 : 10.5) + 18);
          const boxH = 36;
          const bx = anc === "end" ? (lx - boxW) : (anc === "start" ? lx : (lx - boxW / 2));
          const by = ly - boxH / 2;
          const tx = bx + boxW / 2;
          return `
            <g style="cursor:pointer;" onclick="if(!window._gisVecWasDragV106()) window.selectCeosvgVectorBlockV105('${b.code}')">
              <line x1="${b.cx}" y1="${b.cy}" x2="${anc === "end" ? lx : (anc === "start" ? lx : lx)}" y2="${ly}" stroke="#0f294a" stroke-width="1.6" stroke-dasharray="4,3"/>
              <circle cx="${b.cx}" cy="${b.cy}" r="3.5" fill="#0f294a" stroke="#ffffff" stroke-width="1.2"/>
              <rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${boxW.toFixed(1)}" height="${boxH}" rx="8" fill="#ffffff" fill-opacity="0.96" stroke="#0f294a" stroke-width="1.5"/>
              <text x="${tx.toFixed(1)}" y="${(by + 16).toFixed(1)}" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="14" font-weight="900" fill="#0f294a">${_esc(bName)}</text>
              <text x="${tx.toFixed(1)}" y="${(by + 30).toFixed(1)}" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="11" font-weight="800" fill="#0f766e">${_esc(subLine)}</text>
            </g>`;
        }
        // Default: Crisp Semi-Transparent Top-Layer Pill Badge (100% legible above every pin!)
        const fSz = selBlkDef ? Math.max(13, Math.round(vbW * 0.028)) : 14.5;
        const sSz = selBlkDef ? Math.max(10, Math.round(vbW * 0.019)) : 10.8;
        const pW = Math.max(selBlkDef ? 105 : 108, Math.max(bName.length * (_gisLang === "EN" ? 8.8 : 9.6), subLine.length * 6.5) + 16);
        const pH = selBlkDef ? 36 : 33;
        return `
          <g style="pointer-events:none;">
            <rect x="${(b.cx - pW / 2).toFixed(1)}" y="${(b.cy - pH / 2).toFixed(1)}" width="${pW.toFixed(1)}" height="${pH}" rx="8" fill="#ffffff" fill-opacity="0.90" stroke="#0f172a" stroke-width="1.2"/>
            <text x="${b.cx}" y="${(b.cy - 2).toFixed(1)}" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="${fSz}" font-weight="900" fill="#0f172a">${_esc(bName)}</text>
            <text x="${b.cx}" y="${(b.cy + 12).toFixed(1)}" text-anchor="middle" font-family="'Segoe UI', Arial, sans-serif" font-size="${sSz}" font-weight="800" fill="#0f766e">${_esc(subLine)}</text>
          </g>`;
      }).join("");
    }

    const naX = vbX + vbW - Math.round(vbW * 0.07);
    const naY = vbY + Math.round(vbH * 0.09);
    const naS = Math.max(0.45, vbW / 960);
    const northArrow = `
      <g transform="translate(${naX},${naY}) scale(${naS.toFixed(2)})">
        <text x="0" y="-34" text-anchor="middle" font-family="Georgia,serif" font-size="22" font-weight="900" fill="#0f172a">N</text>
        <polygon points="0,-26 -14,22 0,12" fill="#ffffff" stroke="#0f172a" stroke-width="2.2"/>
        <polygon points="0,-26 14,22 0,12" fill="#0f172a" stroke="#0f172a" stroke-width="2.2"/>
      </g>`;

    const hsCount = filtered.filter(p => p.level !== "HSS").length;
    const hssCount = filtered.filter(p => p.level === "HSS").length;
    const ctrVal = document.getElementById("gisCentreSelV100")?.value || "";
    const brdVal = document.getElementById("gisBoardSelV104")?.value || "";
    const ctrLabels = _gisLang === "EN" ? {
      C10: "10th Public Exam Centres", C12: "12th Public Exam Centres", CBOTH: "10th & 12th Both Public Centres",
      P10: "10th Practical Exam Centres", P12: "12th Practical Exam Centres", PBOTH: "10th & 12th Both Practical Centres",
      PANY: "All Practical Centres", CANY: "All Exam Centres"
    } : {
      C10: "10th பொதுத்தேர்வு மையங்கள்", C12: "12th பொதுத்தேர்வு மையங்கள்", CBOTH: "10th & 12th இரு பொது மையங்கள்",
      P10: "10th செய்முறைத் தேர்வு மையங்கள்", P12: "12th செய்முறைத் தேர்வு மையங்கள்", PBOTH: "10th & 12th இரு செய்முறை மையங்கள்",
      PANY: "அனைத்து செய்முறைத் தேர்வு மையங்கள்", CANY: "அனைத்துத் தேர்வு மையங்கள்"
    };
    const titleSub = [
      selBlkDef ? (_gisLang === "EN" ? `${selBlkDef.en} Block Only` : `${selBlkDef.ta} ஒன்றியம் மட்டும்`) : _t("அனைத்து 12 ஒன்றியங்கள்", "All 12 Blocks"),
      brdVal === "STATE" ? _t("மாநில அரசுப் பாடத்திட்டம்", "TN State Board") : (brdVal === "NON_STATE" ? "CBSE / ICSE / KV" : _t("அனைத்துப் பாடத்திட்டம்", "All Boards")),
      ctrLabels[ctrVal] || _t("அனைத்துப் பள்ளிகள்", "All Schools")
    ].join("  •  ");

    wrap.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;padding:7px 14px;background:#ffffff;border-bottom:1px solid #cbd5e1;">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <strong style="font-size:0.86rem;color:#0f294a;">🧩 ${selBlkDef ? (_gisLang === "EN" ? _esc(selBlkDef.en) + " Block" : _esc(selBlkDef.ta) + " ஒன்றியம்") : _t("சிவகங்கை மாவட்டம் — 12 ஒன்றியங்கள்", "Sivagangai District — 12 Blocks")}</strong>
          <span style="font-size:0.72rem;color:#0f766e;font-weight:800;background:#f0fdfa;border:1px solid #99f6e4;padding:2px 8px;border-radius:999px;">● HS: ${hsCount} &nbsp;|&nbsp; ◆ HSS: ${hssCount} &nbsp;|&nbsp; ${_t("மொத்தம்", "Total")}: ${filtered.length}</span>
          ${selBlkDef ? `<button type="button" onclick="window.selectCeosvgVectorBlockV105('')" style="cursor:pointer;border:1px solid #0d9488;background:#0d9488;color:#fff;border-radius:999px;padding:2px 9px;font-size:0.71rem;font-weight:900;">⬅️ ${_t("அனைத்து 12 ஒன்றியங்கள்", "All 12 Blocks")}</button>` : ""}
        </div>
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:0.72rem;font-weight:800;color:#334155;">
          <select onchange="window.setCeosvgVectorLabelStyleV107(this.value)" style="padding:3px 7px;border-radius:7px;border:1.5px solid #0d9488;background:#f0fdfa;color:#0f3d3e;font-size:0.72rem;font-weight:900;cursor:pointer;">
            <option value="PILL" ${_vecLabelStyle === "PILL" ? "selected" : ""}>🏷️ ${_t("பெயர்: தெளிவுப் பட்டை (உள்ளே)", "Labels: Clear Pill (Inside)")}</option>
            <option value="CALLOUT" ${_vecLabelStyle === "CALLOUT" ? "selected" : ""}>↗️ ${_t("பெயர்: வெளிப்புறக் கோடு (சுத்தம்)", "Labels: Outside Callouts")}</option>
            <option value="OFF" ${_vecLabelStyle === "OFF" ? "selected" : ""}>👁️ ${_t("பெயர் மறை", "Hide Labels")}</option>
          </select>
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" ${_showPinsOnVector ? "checked" : ""} onchange="window.toggleCeosvgVectorOptionV105('pins', this.checked)"> ● HS / ◆ HSS</label>
          <label style="display:inline-flex;align-items:center;gap:4px;cursor:pointer;"><input type="checkbox" ${_showCentreLabels ? "checked" : ""} onchange="window.toggleCeosvgVectorOptionV105('ctrLbl', this.checked)"> 🏷️ ${_t("மைய எண்", "Centre No")}</label>
        </div>
      </div>
      <div id="ceosvgVectorStageV106" style="flex:1;position:relative;min-height:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#fff7ed 0%,#ffffff 50%,#ecfeff 100%);padding:8px;overflow:hidden;cursor:grab;user-select:none;">
        <div style="position:absolute;top:12px;left:12px;z-index:20;display:flex;flex-direction:column;gap:4px;background:#ffffff;border:1.5px solid #cbd5e1;border-radius:10px;padding:4px;box-shadow:0 4px 14px rgba(15,23,42,0.14);">
          <button type="button" onclick="window.zoomCeosvgVectorV106(1.35)" title="Zoom In" style="cursor:pointer;width:30px;height:30px;border:1px solid #e2e8f0;background:#f8fafc;color:#0f172a;border-radius:7px;font-size:1.05rem;font-weight:900;">+</button>
          <div id="gisVecZoomPctV106" style="text-align:center;font-size:0.65rem;font-weight:900;color:#0f766e;">${Math.round(_vecZoom * 100)}%</div>
          <button type="button" onclick="window.zoomCeosvgVectorV106(0.74)" title="Zoom Out" style="cursor:pointer;width:30px;height:30px;border:1px solid #e2e8f0;background:#f8fafc;color:#0f172a;border-radius:7px;font-size:1.05rem;font-weight:900;">−</button>
          <button type="button" onclick="window.resetCeosvgVectorZoomV106()" title="Reset Zoom" style="cursor:pointer;width:30px;height:26px;border:1px solid #cbd5e1;background:#0f294a;color:#fff;border-radius:7px;font-size:0.72rem;font-weight:900;">⟲</button>
        </div>
        <svg id="ceosvgVectorSvgV105" xmlns="http://www.w3.org/2000/svg" viewBox="${vbX} ${vbY} ${vbW} ${vbH}" style="width:100%;height:100%;max-height:100%;display:block;" data-subtitle="${_esc(titleSub)}" data-hs="${hsCount}" data-hss="${hssCount}" data-total="${filtered.length}">
          ${polySvg}
          ${pinsSvg}
          ${labelsSvg}
          ${northArrow}
        </svg>
      </div>
    `;
    _applyVectorViewBoxV106();
    _bindVectorZoomPanEventsV106();
  }

  function _renderMarkersAndList() {
    const filtered = _getFilteredPoints();
    const validOnMap = filtered.filter(p => p.inDistrict);
    const invalidAll = _schoolPointsCache.filter(p => !p.inDistrict);

    const kVis = document.getElementById("gisKpiVisibleV100");
    const kC10 = document.getElementById("gisKpiC10V100");
    const kC12 = document.getElementById("gisKpiC12V100");
    const kAud = document.getElementById("gisAuditCountBadgeV100");
    const kP12 = document.getElementById("gisKpiP12V106");
    if (kVis) kVis.textContent = `${validOnMap.length}/${filtered.length}`;
    if (kC10) kC10.textContent = `${filtered.filter(p => p.c10).length}/${filtered.filter(p => p.c12).length}`;
    if (kC12) kC12.textContent = filtered.filter(p => p.pr10).length;
    if (kP12) kP12.textContent = filtered.filter(p => p.pr12).length;
    if (kAud) kAud.textContent = invalidAll.length;

    _renderVectorBlockMapV105(filtered);

    if (_map && _markersLayer) {
      _markersLayer.clearLayers();
      _markerByUNo = {};
      const bounds = [];
    validOnMap.forEach(pt => {
      const st = _getPinStyle(pt);
      let m;
      if (pt.level === "HSS") {
        const sz = Math.round(st.r * 1.9);
        const icon = window.L.divIcon({
          className: "ceosvg-hss-diamond-v105",
          html: `<div style="width:${sz}px;height:${sz}px;background:${st.fill};border:2px solid ${st.stroke};transform:rotate(45deg);box-shadow:0 1px 4px rgba(15,23,42,0.45);"></div>`,
          iconSize: [sz, sz],
          iconAnchor: [sz / 2, sz / 2]
        });
        m = window.L.marker([pt.lat, pt.lng], { icon });
      } else {
        m = window.L.circleMarker([pt.lat, pt.lng], {
          radius: st.r,
          fillColor: st.fill,
          color: st.stroke,
          weight: 1.6,
          opacity: 1,
          fillOpacity: 0.92
        });
      }
      m.bindTooltip(`<strong>${_esc(pt.uNo)}</strong> • ${_esc(pt.nameTa)}`, { direction: "top", offset: [0, -6] });
      m.bindPopup(() => _buildPopupHtml(pt), { maxWidth: 310 });
      m.addTo(_markersLayer);
      _markerByUNo[pt.uNo] = { marker: m, pt };
      bounds.push([pt.lat, pt.lng]);
    });

    if (bounds.length > 0) {
      try { _map.fitBounds(bounds, { padding: [26, 26], maxZoom: 13 }); } catch (_fb) {}
    }

    }

    const listEl = document.getElementById("gisSchoolListV100");
    if (listEl) {
      listEl.innerHTML = filtered.slice(0, 120).map(pt => `
        <div onclick="${pt.inDistrict ? `window.focusCeosvgGisSchoolV100('${_esc(pt.uNo)}')` : `window.openCeosvgGisQuickFixModalV104('${_esc(pt.uNo)}')`}" style="cursor:pointer;padding:6px 8px;background:#ffffff;border:1px solid ${pt.inDistrict ? '#e2e8f0' : '#fca5a5'};border-radius:8px;display:flex;justify-content:space-between;align-items:center;gap:6px;transition:background 0.12s;" onmouseover="this.style.background='#f0f9ff'" onmouseout="this.style.background='#ffffff'">
          <div style="min-width:0;">
            <div style="font-size:0.75rem;font-weight:900;color:#0f294a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${pt.level === "HSS" ? "◆" : "●"} ${_esc(pt.uNo)} • ${_esc(_gisLang === "EN" ? (pt.nameEn || pt.nameTa) : (pt.nameTa || pt.nameEn))}</div>
            <div style="font-size:0.68rem;color:#64748b;font-weight:700;">${_esc(pt.block)} • ${_esc(pt.mgmt)} • ${_esc(pt.level)} ${pt.isStateBoard ? '• மாநிலம்' : '• CBSE/பிற'} ${pt.c10 ? '• 10C' : ''}${pt.c12 ? '• 12C' : ''}${pt.pr10 ? ' • 🔬10P' : ''}${pt.pr12 ? ' • 🧪12P' : ''}</div>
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
            <div id="gisMainTitleV107" style="font-size:0.92rem; font-weight:900;">சிவகங்கை மாவட்டம் — கல்வி நிர்வாக GIS வரைபடம்</div>
            <div style="font-size:0.68rem; color:#99f6e4; font-weight:700;">Sivagangai Educational Administrative GIS Command Map</div>
          </div>
          <div style="display:inline-flex; background:rgba(255,255,255,0.12); padding:2px; border-radius:8px; border:1px solid #5eead4; gap:2px; margin-left:4px;">
            <button type="button" id="gisViewBtn_VECTOR" onclick="window.setCeosvgGisViewKindV105('VECTOR')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:900;background:#f59e0b;color:#0f172a;">🧩 12-ஒன்றிய வரைபடம்</button>
            <button type="button" id="gisViewBtn_LEAFLET" onclick="window.setCeosvgGisViewKindV105('LEAFLET')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:800;background:transparent;color:#e2e8f0;">🌍 நேரலை GIS</button>
          </div>
          <div style="display:inline-flex; background:rgba(255,255,255,0.10); padding:2px; border-radius:8px; border:1px solid rgba(255,255,255,0.18); gap:2px;">
            <button type="button" id="gisModeBtn_MGMT" onclick="window.setCeosvgGisModeV100('MGMT')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:800;background:#0d9488;color:#fff;">🏫 நிர்வாகம்</button>
            <button type="button" id="gisModeBtn_CENTRES" onclick="window.setCeosvgGisModeV100('CENTRES')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:800;background:transparent;color:#e2e8f0;">🏛️ பொதுத்தேர்வு</button>
            <button type="button" id="gisModeBtn_PRACTICAL" onclick="window.setCeosvgGisModeV100('PRACTICAL')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:800;background:transparent;color:#e2e8f0;">🔬 செய்முறை மையம்</button>
          </div>
        </div>
        <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
          <select id="gisBasemapSelV100" onchange="window.setCeosvgGisBasemapV100(this.value)" style="padding:4px 8px;border-radius:7px;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.12);color:#fff;font-size:0.74rem;font-weight:800;cursor:pointer;">
            <option value="OSM" selected style="color:#0f172a;">🗺️ OpenStreetMap (தமிழ்)</option>
            <option value="STREET" style="color:#0f172a;">🛣️ Esri Street Map</option>
            <option value="SAT" style="color:#0f172a;">🛰️ Satellite (Esri)</option>
            <option value="TOPO" style="color:#0f172a;">⛰️ Terrain / Topo</option>
            <option value="G_ROAD" style="color:#0f172a;">📍 Google Maps (Road)</option>
            <option value="G_HYBRID" style="color:#0f172a;">🛰️ Google Hybrid (Sat+Labels)</option>
            <option value="G_SAT" style="color:#0f172a;">🌍 Google Satellite</option>
            <option value="G_TERRAIN" style="color:#0f172a;">⛰️ Google Terrain</option>
          </select>
          <button type="button" id="gisGmapsKeyBtnV108" onclick="window.openCeosvgGmapsKeyModalV108()" title="Google Maps JavaScript API Key" style="cursor:pointer;border:1px solid #93c5fd;background:rgba(37,99,235,0.28);color:#dbeafe;border-radius:7px;padding:4px 9px;font-size:0.73rem;font-weight:900;">🔑 G-Maps</button>
          <select id="gisRadiusSelV100" onchange="window.setCeosvgGisRadiusKmV100(this.value)" style="padding:4px 8px;border-radius:7px;border:1px solid rgba(255,255,255,0.25);background:rgba(255,255,255,0.12);color:#fff;font-size:0.74rem;font-weight:800;cursor:pointer;">
            <option value="5" style="color:#0f172a;">📏 வட்டம்: 5 km</option>
            <option value="10" selected style="color:#0f172a;">📏 வட்டம்: 10 km</option>
            <option value="15" style="color:#0f172a;">📏 வட்டம்: 15 km</option>
            <option value="20" style="color:#0f172a;">📏 வட்டம்: 20 km</option>
          </select>
          <button type="button" id="gisMaskToggleBtnV104" onclick="window.toggleCeosvgGisDistrictMaskV104()" style="cursor:pointer;border:1px solid #5eead4;background:#0d9488;color:#fff;border-radius:7px;padding:4px 9px;font-size:0.73rem;font-weight:900;">🔒 சிவகங்கை மட்டும்</button>
          <button type="button" id="gisLangBtnV107" onclick="window.toggleCeosvgGisLangV107()" style="cursor:pointer;border:1px solid #fde047;background:rgba(253,224,71,0.18);color:#fde047;border-radius:7px;padding:4px 9px;font-size:0.73rem;font-weight:900;">🌐 EN</button>
          <button type="button" id="gisRoadNetBtnV111" onclick="window.toggleCeosvgRoadNetPanelV111()" title="State Board Exam Road Network (Phase 1)" style="cursor:pointer;border:1px solid #fbbf24;background:linear-gradient(135deg,#b45309,#d97706);color:#fff;border-radius:7px;padding:4px 9px;font-size:0.73rem;font-weight:900;">🛣️ சாலை வலைப்பின்னல்</button>
          <button type="button" onclick="window.exportCeosvgGisKmlV107()" title="Google My Maps / Google Earth KML" style="cursor:pointer;border:1px solid #34d399;background:#047857;color:#fff;border-radius:7px;padding:4px 9px;font-size:0.73rem;font-weight:900;">📍 KML</button>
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
              <option value="C10">🏛️ 10th பொதுத்தேர்வு மையம்</option>
              <option value="C12">🎓 12th பொதுத்தேர்வு மையம்</option>
              <option value="CBOTH">⭐ 10 &amp; 12 இரு பொது மையம்</option>
              <option value="P10">🔬 10th செய்முறை மையம்</option>
              <option value="P12">🧪 12th செய்முறை மையம்</option>
              <option value="PBOTH">🧬 10 &amp; 12 இரு செய்முறை</option>
              <option value="PANY">🔬 அனைத்து செய்முறை மையம்</option>
              <option value="CANY">🏫 அனைத்துத் தேர்வு மையம்</option>
            </select>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;text-align:center;">
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:4px 2px;"><div style="font-size:0.60rem;font-weight:800;color:#64748b;">பள்ளிகள்</div><div id="gisKpiVisibleV100" style="font-size:0.78rem;font-weight:900;color:#0f766e;">0</div></div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:4px 2px;"><div style="font-size:0.60rem;font-weight:800;color:#64748b;">10/12 பொது</div><div id="gisKpiC10V100" style="font-size:0.78rem;font-weight:900;color:#1d4ed8;">0/0</div></div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:4px 2px;"><div style="font-size:0.60rem;font-weight:800;color:#64748b;">10 செய்முறை</div><div id="gisKpiC12V100" style="font-size:0.78rem;font-weight:900;color:#0d9488;">0</div></div>
            <div style="background:#fff;border:1px solid #e2e8f0;border-radius:8px;padding:4px 2px;"><div style="font-size:0.60rem;font-weight:800;color:#64748b;">12 செய்முறை</div><div id="gisKpiP12V106" style="font-size:0.78rem;font-weight:900;color:#c2410c;">0</div></div>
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
          <div id="ceosvgVectorMapCanvasV105" style="width:100%; height:100%; display:flex; flex-direction:column;"></div>
          <div id="ceosvgGisMapCanvasV100" style="width:100%; height:100%; display:none;"></div>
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
      window.setCeosvgGisViewKindV105(_viewKind);
      _updateGmapsKeyBtnBadgeV108();
      _syncGmapsKeyFromD1V110(false);
      _syncGpsOverridesFromD1V110(false);
      _loadRoadMatrixFromD1V111(false);
      _ensurePracticalCentresLoadedV106();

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
        _roadNetLayerV111 = L.layerGroup().addTo(_map);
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
    ["MGMT", "CENTRES", "PRACTICAL"].forEach(k => {
      const b = document.getElementById("gisModeBtn_" + k);
      if (b) {
        b.style.background = (k === _activeMode) ? "#0d9488" : "transparent";
        b.style.color = (k === _activeMode) ? "#ffffff" : "#e2e8f0";
      }
    });
    _renderMarkersAndList();
  };

  function _getGmapsD1EndpointV110() {
    if (typeof buildFirebaseEndpoint === "function") {
      return buildFirebaseEndpoint(CEOSVG_GMAPS_D1_STORE_PATH);
    }
    const wBase = (typeof getWorkerBaseV85 === "function")
      ? getWorkerBaseV85()
      : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    return `${wBase}/${CEOSVG_GMAPS_D1_STORE_PATH}.json`;
  }

  function _getGmapsApiKeyV108() {
    if (_cloudGmapsApiKeyV110) return _cloudGmapsApiKeyV110;
    try {
      const saved = String(localStorage.getItem(CEOSVG_GMAPS_STORAGE_KEY) || "").trim();
      if (saved) return saved;
    } catch (_e) {}
    return String(CEOSVG_DEFAULT_GMAPS_API_KEY || "").trim();
  }

  function _updateGmapsKeyBtnBadgeV108() {
    const btn = document.getElementById("gisGmapsKeyBtnV108");
    if (!btn) return;
    const hasKey = !!_getGmapsApiKeyV108();
    const isCloud = !!(_cloudGmapsMetaV110 && _cloudGmapsMetaV110.apiKey);
    btn.style.background = hasKey ? "#15803d" : "rgba(37,99,235,0.28)";
    btn.style.borderColor = hasKey ? "#4ade80" : "#93c5fd";
    btn.style.color = "#ffffff";
    btn.textContent = isCloud ? "☁️ G-Maps ✓" : (hasKey ? "🔑 G-Maps ✓" : "🔑 G-Maps");
  }

  async function _syncGmapsKeyFromD1V110(forceRefresh) {
    if (!forceRefresh && _cloudGmapsSyncPromiseV110) return _cloudGmapsSyncPromiseV110;
    _cloudGmapsSyncPromiseV110 = (async () => {
      try {
        const url = _getGmapsD1EndpointV110();
        const resp = await fetch(url, { cache: "no-store" });
        if (resp && resp.ok) {
          const data = await resp.json();
          if (data && typeof data === "object") {
            const k = String(data.apiKey || "").trim();
            if (k && k.length >= 20) {
              _cloudGmapsApiKeyV110 = k;
              _cloudGmapsMetaV110 = data;
              try { localStorage.setItem(CEOSVG_GMAPS_STORAGE_KEY, k); } catch (_e) {}
            } else if (data.clearedAt) {
              _cloudGmapsApiKeyV110 = "";
              _cloudGmapsMetaV110 = null;
              try { localStorage.removeItem(CEOSVG_GMAPS_STORAGE_KEY); } catch (_e) {}
            }
          }
        }
      } catch (_err) {}
      _updateGmapsKeyBtnBadgeV108();
      return _getGmapsApiKeyV108();
    })();
    return _cloudGmapsSyncPromiseV110;
  }

  async function _saveGmapsKeyToD1V110(apiKey, isClear) {
    const payload = isClear
      ? { apiKey: "", clearedAt: new Date().toISOString(), source: "CEOSVG_D1_CLOUD_V110" }
      : { apiKey: apiKey, updatedAt: new Date().toISOString(), source: "CEOSVG_D1_CLOUD_V110" };
    const url = _getGmapsD1EndpointV110();
    const resp = await fetch(url, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    if (!resp || !resp.ok) {
      throw new Error("Cloudflare D1 HTTP " + (resp ? resp.status : "ERR"));
    }
    if (isClear) {
      _cloudGmapsApiKeyV110 = "";
      _cloudGmapsMetaV110 = null;
    } else {
      _cloudGmapsApiKeyV110 = apiKey;
      _cloudGmapsMetaV110 = payload;
    }
    return true;
  }

  function _getD1StoreUrlV110(storePath) {
    if (typeof buildFirebaseEndpoint === "function") {
      return buildFirebaseEndpoint(storePath);
    }
    const wBase = (typeof getWorkerBaseV85 === "function")
      ? getWorkerBaseV85()
      : "https://ceosvg-fb-cache.poovalingam1980.workers.dev";
    return `${wBase}/${storePath}.json`;
  }

  function _applyGpsOverridesLocallyV110(overridesMap) {
    if (!overridesMap || typeof overridesMap !== "object") return 0;
    let applied = 0;
    Object.keys(overridesMap).forEach(uKey => {
      const rec = overridesMap[uKey];
      if (!rec) return;
      const latNum = parseFloat(rec.lat);
      const lngNum = parseFloat(rec.lng);
      if (!Number.isFinite(latNum) || !Number.isFinite(lngNum)) return;
      if (latNum < BOUNDS_CHECK.minLat || latNum > BOUNDS_CHECK.maxLat || lngNum < BOUNDS_CHECK.minLng || lngNum > BOUNDS_CHECK.maxLng) return;
      const latStr = latNum.toFixed(6);
      const lngStr = lngNum.toFixed(6);
      if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) {
        const s = masterSchools.find(m => m && String(m.uNo).trim() === String(uKey).trim());
        if (s && (String(s.latitude || "") !== latStr || String(s.longitude || "") !== lngStr)) {
          s.latitude = latStr;
          s.longitude = lngStr;
          applied++;
        }
      }
      if (typeof getSchoolExtra === "function" && typeof saveSchoolExtra === "function") {
        const ex = getSchoolExtra(uKey);
        if (ex && (String(ex.latitude || "") !== latStr || String(ex.longitude || "") !== lngStr)) {
          ex.latitude = latStr;
          ex.longitude = lngStr;
          if (ex.ebs2026 && ex.ebs2026.f1) {
            ex.ebs2026.f1.latitude = latStr;
            ex.ebs2026.f1.longitude = lngStr;
          }
          try { saveSchoolExtra(uKey, ex); } catch (_e) {}
        }
      }
    });
    if (applied > 0 && typeof safeSetStorage === "function" && typeof masterSchools !== "undefined") {
      try { safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools); } catch (_e) {}
    }
    return applied;
  }

  async function _syncGpsOverridesFromD1V110(forceRefresh) {
    if (!forceRefresh && _cloudGpsSyncPromiseV110) return _cloudGpsSyncPromiseV110;
    _cloudGpsSyncPromiseV110 = (async () => {
      try {
        const resp = await fetch(_getD1StoreUrlV110(CEOSVG_GPS_D1_STORE_PATH), { cache: "no-store" });
        if (resp && resp.ok) {
          const data = await resp.json();
          if (data && typeof data === "object") {
            _cloudGpsOverridesV110 = data;
            const cnt = _applyGpsOverridesLocallyV110(data);
            if (cnt > 0) {
              _schoolPointsCache = _buildSchoolPoints();
              _renderMarkersAndList();
            }
          }
        }
      } catch (_e) {}
      return _cloudGpsOverridesV110;
    })();
    return _cloudGpsSyncPromiseV110;
  }

  window.syncAllLocalGpsToD1V110 = async function() {
    const btn = document.getElementById("gisSyncAllGpsD1BtnV110");
    if (btn) {
      btn.disabled = true;
      btn.textContent = _t("⏳ D1-இல் சேமிக்கப்படுகிறது...", "⏳ Syncing to D1...");
    }
    try {
      const pts = _buildSchoolPoints().filter(p => p.inDistrict);
      const merged = Object.assign({}, _cloudGpsOverridesV110 || {});
      const nowIso = new Date().toISOString();
      pts.forEach(p => {
        merged[String(p.uNo).trim()] = {
          lat: Number(p.lat).toFixed(6),
          lng: Number(p.lng).toFixed(6),
          nameEn: p.nameEn || "",
          updatedAt: nowIso
        };
        if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) {
          const s = masterSchools.find(m => m && String(m.uNo).trim() === String(p.uNo).trim());
          if (s) {
            s.latitude = Number(p.lat).toFixed(6);
            s.longitude = Number(p.lng).toFixed(6);
          }
        }
      });
      const r1 = await fetch(_getD1StoreUrlV110(CEOSVG_GPS_D1_STORE_PATH), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(merged)
      });
      let r2Ok = false;
      if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) && masterSchools.length > 0) {
        const r2 = await fetch(_getD1StoreUrlV110("ceosvg_live/stores/CEOSVG_MASTER_SCHOOLS"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(masterSchools)
        });
        r2Ok = !!(r2 && r2.ok);
      }
      if (!r1 || !r1.ok) throw new Error("D1 HTTP " + (r1 ? r1.status : "ERR"));
      _cloudGpsOverridesV110 = merged;
      if (typeof safeSetStorage === "function" && typeof masterSchools !== "undefined") {
        try { safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools); } catch (_e) {}
      }
      if (typeof showToast === "function") {
        showToast(_t(`☁️ அனைத்து ${pts.length} பள்ளிகளின் GPS விவரங்களும் Cloudflare D1-இல் நிரந்தரமாகப் புதுப்பிக்கப்பட்டன!`, `☁️ All ${pts.length} schools' GPS coordinates permanently updated in Cloudflare D1!`), "#15803d", true);
      }
      const ov = document.getElementById("gisQuickFixOverlayV104");
      if (ov) ov.style.display = "none";
    } catch (err) {
      if (typeof showToast === "function") {
        showToast(_t("⚠️ D1 GPS ஒத்திசைவுப் பிழை: ", "⚠️ D1 GPS Sync Error: ") + (err && err.message ? err.message : err), "#dc2626");
      }
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = _t("☁️ அனைத்து 309 GPS-ஐயும் D1-இல் சேமி", "☁️ Sync All GPS to Cloudflare D1");
      }
    }
  };

  function _loadScriptOnceV108(url) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = url;
      s.async = true;
      s.defer = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Script load failed: " + url));
      document.head.appendChild(s);
    });
  }

  async function _ensureGoogleMapsAndMutantV108(apiKey) {
    if (!apiKey) throw new Error("API Key missing");
    // 1. Load Google Maps JavaScript API
    if (!(window.google && window.google.maps && _gmapsLoadedKey === apiKey)) {
      if (!_gmapsSdkPromise || _gmapsLoadedKey !== apiKey) {
        _gmapsLoadedKey = apiKey;
        _gmapsSdkPromise = new Promise((resolve, reject) => {
          const cbName = "__ceosvgGmapsReadyV108_" + Date.now();
          let settled = false;
          window[cbName] = function() {
            settled = true;
            try { delete window[cbName]; } catch (_e) {}
            resolve();
          };
          window.gm_authFailure = function() {
            if (typeof showToast === "function") {
              showToast(_t("⚠️ Google Maps API Key செல்லுபடியாகவில்லை அல்லது Domain கட்டுப்பாடு (portal.ceosvg.in) பிழை. OpenStreetMap-க்கு மாற்றப்படுகிறது.", "⚠️ Google Maps API Key invalid or referrer restriction error. Switching back to OpenStreetMap."), "#dc2626");
            }
            const sel = document.getElementById("gisBasemapSelV100");
            if (sel) sel.value = "OSM";
            if (_map && _tileLayers && _tileLayers.OSM) {
              Object.values(_tileLayers).forEach(tl => { if (tl && _map.hasLayer(tl)) _map.removeLayer(tl); });
              _activeTileKey = "OSM";
              _tileLayers.OSM.addTo(_map);
            }
          };
          const langParam = _gisLang === "EN" ? "en" : "ta";
          const src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(apiKey)}&language=${langParam}&region=IN&callback=${cbName}`;
          const sc = document.createElement("script");
          sc.src = src;
          sc.async = true;
          sc.defer = true;
          sc.onerror = () => {
            if (!settled) reject(new Error(_t("Google Maps API ஏற்ற முடியவில்லை.", "Failed to load Google Maps JS API.")));
          };
          document.head.appendChild(sc);
          setTimeout(() => {
            if (!settled && !(window.google && window.google.maps)) {
              reject(new Error(_t("Google Maps API இணைப்பு நேரம் முடிந்தது.", "Google Maps JS API timed out.")));
            }
          }, 12000);
        });
      }
      await _gmapsSdkPromise;
    }

    // 2. Load Leaflet.GridLayer.GoogleMutant (2 CDN fallbacks)
    if (!(window.L && window.L.gridLayer && typeof window.L.gridLayer.googleMutant === "function")) {
      if (!_gmapsMutantPromise) {
        _gmapsMutantPromise = (async () => {
          const cdns = [
            "https://cdn.jsdelivr.net/npm/leaflet.gridlayer.googlemutant@0.15.0/dist/Leaflet.GoogleMutant.js",
            "https://unpkg.com/leaflet.gridlayer.googlemutant@0.15.0/dist/Leaflet.GoogleMutant.js"
          ];
          let lastErr = null;
          for (const u of cdns) {
            try {
              await _loadScriptOnceV108(u);
              if (window.L && window.L.gridLayer && typeof window.L.gridLayer.googleMutant === "function") return;
            } catch (e) { lastErr = e; }
          }
          throw lastErr || new Error("GoogleMutant plugin failed to load");
        })();
      }
      await _gmapsMutantPromise;
    }
  }

  window.openCeosvgGmapsKeyModalV108 = function(desiredLayer) {
    _pendingGmapsLayerKey = desiredLayer || "";
    let modal = document.getElementById("ceosvgGmapsKeyModalV108");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "ceosvgGmapsKeyModalV108";
      modal.style.cssText = "position:fixed;inset:0;z-index:100250;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:14px;";
      document.body.appendChild(modal);
    }
    const curKey = _getGmapsApiKeyV108();
    const isCloud = !!(_cloudGmapsMetaV110 && _cloudGmapsMetaV110.apiKey);
    const updatedTxt = (_cloudGmapsMetaV110 && _cloudGmapsMetaV110.updatedAt)
      ? ` (${String(_cloudGmapsMetaV110.updatedAt).slice(0, 10)})` : "";
    const statusBadge = isCloud
      ? `<span style="background:#dcfce7;color:#166534;border:1px solid #4ade80;padding:2px 9px;border-radius:999px;font-size:0.72rem;font-weight:900;">☁️ ${_t("Cloudflare D1-இல் நிரந்தரமாகச் சேமிக்கப்பட்டுள்ளது", "Synced in Cloudflare D1 Cloud")}${_esc(updatedTxt)}</span>`
      : (curKey
        ? `<span style="background:#dbeafe;color:#1e40af;border:1px solid #93c5fd;padding:2px 9px;border-radius:999px;font-size:0.72rem;font-weight:900;">💻 ${_t("இந்த உலாவியில் மட்டும் உள்ளது — Cloud-இல் சேமிக்கவும்", "Local Browser Only — Click Save to Sync Cloud")}</span>`
        : `<span style="background:#fef3c7;color:#92400e;border:1px solid #fcd34d;padding:2px 9px;border-radius:999px;font-size:0.72rem;font-weight:900;">⚪ ${_t("இன்னும் இணைக்கப்படவில்லை", "Not Connected Yet")}</span>`);
    modal.innerHTML = `
      <div style="width:100%;max-width:520px;background:#ffffff;border-radius:14px;border:1.5px solid #cbd5e1;box-shadow:0 24px 60px rgba(0,0,0,0.45);overflow:hidden;font-family:system-ui,-apple-system,sans-serif;">
        <div style="background:linear-gradient(135deg,#0f172a,#1d4ed8);color:#fff;padding:12px 16px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div style="font-weight:900;font-size:0.92rem;">☁️ ${_t("Google Maps API — Cloudflare D1 நிரந்தர இணைப்பு", "Google Maps API — Cloudflare D1 Cloud Sync")}</div>
          <button type="button" onclick="document.getElementById('ceosvgGmapsKeyModalV108').style.display='none'" style="cursor:pointer;border:none;background:rgba(255,255,255,0.18);color:#fff;border-radius:6px;padding:3px 9px;font-weight:900;">✕</button>
        </div>
        <div style="padding:14px 16px;display:flex;flex-direction:column;gap:10px;color:#0f172a;font-size:0.8rem;">
          <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:6px;">
            <span style="font-weight:800;">${_t("தற்போதைய நிலை:", "Current Status:")}</span>
            ${statusBadge}
          </div>
          <div>
            <label style="display:block;font-weight:900;margin-bottom:4px;">${_t("Google Maps JavaScript API Key (AIza...)", "Google Maps JavaScript API Key (AIza...)")}</label>
            <input type="text" id="ceosvgGmapsKeyInputV108" value="${_esc(curKey)}" placeholder="AIzaSy..." style="width:100%;box-sizing:border-box;padding:8px 10px;border:1.5px solid #94a3b8;border-radius:8px;font-family:monospace;font-size:0.82rem;font-weight:700;">
          </div>
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:9px 11px;font-size:0.74rem;line-height:1.48;color:#14532d;">
            <div style="font-weight:900;color:#166534;margin-bottom:3px;">☁️ ${_t("Cloudflare D1 நிரந்தரப் பாதுகாப்பு முறை:", "Cloudflare D1 Permanent Cloud Sync:")}</div>
            <div>• ${_t("இங்கே ஒருமுறை சேமித்தால், உங்கள் Key <b>Cloudflare D1 (ceosvg-portal-db)</b>-இல் சேமிக்கப்பட்டுப் போர்டலைத் திறக்கும் அனைத்துக் கணினிகளிலும்/மொபைல்களிலும் தானாக இயங்கும்.", "Saving once stores your key in <b>Cloudflare D1 (ceosvg-portal-db)</b> so it loads automatically across all computers & mobiles.")}</div>
            <div>• ${_t("Public GitHub கோப்பில் உங்கள் API Key எங்கும் வெளிப்படாது.", "Your API Key is never exposed in Public GitHub source files.")}</div>
            <div>• ${_t("Google Cloud Console-இல் <b>Website restriction:</b>", "Ensure Google Cloud Console has <b>Website restriction:</b>")} <code style="background:#dcfce7;padding:1px 4px;border-radius:4px;">https://portal.ceosvg.in/*</code></div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:4px;">
            ${curKey ? `<button type="button" id="ceosvgGmapsClearBtnV110" onclick="window.clearCeosvgGmapsKeyV108()" style="cursor:pointer;border:1px solid #fca5a5;background:#fef2f2;color:#b91c1c;border-radius:8px;padding:7px 12px;font-weight:900;font-size:0.76rem;">🗑️ ${_t("Cloud & Local நீக்கு", "Clear Cloud & Local")}</button>` : ""}
            <button type="button" onclick="document.getElementById('ceosvgGmapsKeyModalV108').style.display='none'" style="cursor:pointer;border:1px solid #cbd5e1;background:#f1f5f9;color:#334155;border-radius:8px;padding:7px 12px;font-weight:800;font-size:0.76rem;">${_t("ரத்து", "Cancel")}</button>
            <button type="button" id="ceosvgGmapsSaveBtnV110" onclick="window.saveCeosvgGmapsKeyV108()" style="cursor:pointer;border:none;background:#15803d;color:#fff;border-radius:8px;padding:7px 14px;font-weight:900;font-size:0.78rem;">☁️ ${_t("Cloud-இல் சேமித்து Google Maps திற", "Save to Cloud D1 & Activate")}</button>
          </div>
        </div>
      </div>`;
    modal.style.display = "flex";
  };

  window.saveCeosvgGmapsKeyV108 = async function() {
    const inp = document.getElementById("ceosvgGmapsKeyInputV108");
    const saveBtn = document.getElementById("ceosvgGmapsSaveBtnV110");
    const val = String(inp ? inp.value : "").trim();
    if (!val || val.length < 20) {
      if (typeof showToast === "function") showToast(_t("⚠️ சரியான Google Maps API Key-ஐ (AIza...) உள்ளிடவும்.", "⚠️ Please enter a valid Google Maps API Key (AIza...)."), "#d97706");
      return;
    }
    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = _t("⏳ Cloud D1-இல் சேமிக்கப்படுகிறது...", "⏳ Saving to Cloud D1...");
    }
    try { localStorage.setItem(CEOSVG_GMAPS_STORAGE_KEY, val); } catch (_e) {}
    _cloudGmapsApiKeyV110 = val;
    _gmapsSdkPromise = null;
    _gmapsLoadedKey = "";
    let d1Ok = false;
    try {
      d1Ok = await _saveGmapsKeyToD1V110(val, false);
    } catch (_d1Err) {
      d1Ok = false;
    }
    const modal = document.getElementById("ceosvgGmapsKeyModalV108");
    if (modal) modal.style.display = "none";
    _updateGmapsKeyBtnBadgeV108();
    if (typeof showToast === "function") {
      if (d1Ok) {
        showToast(_t("☁️ API Key Cloudflare D1-இல் நிரந்தரமாகச் சேமிக்கப்பட்டது! இனி அனைத்துக் கணினிகளிலும் தானாக இயங்கும்.", "☁️ API Key permanently saved to Cloudflare D1! Auto-synced for all devices."), "#15803d");
      } else {
        showToast(_t("⚠️ இந்த உலாவியில் சேமிக்கப்பட்டது; ஆனால் Cloud D1 இணைப்பு தோல்வி. மீண்டும் முயற்சிக்கவும்.", "⚠️ Saved locally, but Cloud D1 sync failed. Please retry."), "#d97706");
      }
    }
    const targetLayer = _pendingGmapsLayerKey || "G_HYBRID";
    _pendingGmapsLayerKey = "";
    const sel = document.getElementById("gisBasemapSelV100");
    if (sel) sel.value = targetLayer;
    window.setCeosvgGisBasemapV100(targetLayer);
  };

  window.clearCeosvgGmapsKeyV108 = async function() {
    const clrBtn = document.getElementById("ceosvgGmapsClearBtnV110");
    if (clrBtn) {
      clrBtn.disabled = true;
      clrBtn.textContent = _t("⏳ நீக்கப்படுகிறது...", "⏳ Clearing...");
    }
    try { localStorage.removeItem(CEOSVG_GMAPS_STORAGE_KEY); } catch (_e) {}
    _cloudGmapsApiKeyV110 = "";
    _cloudGmapsMetaV110 = null;
    _gmapsSdkPromise = null;
    _gmapsLoadedKey = "";
    try { await _saveGmapsKeyToD1V110("", true); } catch (_e) {}
    const modal = document.getElementById("ceosvgGmapsKeyModalV108");
    if (modal) modal.style.display = "none";
    _updateGmapsKeyBtnBadgeV108();
    const sel = document.getElementById("gisBasemapSelV100");
    if (sel && String(sel.value).startsWith("G_")) {
      sel.value = "OSM";
      window.setCeosvgGisBasemapV100("OSM");
    }
    if (typeof showToast === "function") showToast(_t("✅ Google Maps API Key Cloud D1 மற்றும் உலாவியிலிருந்து நீக்கப்பட்டது.", "✅ Google Maps API Key cleared from Cloud D1 & browser."), "#0f766e");
  };

  window.setCeosvgGisBasemapV100 = async function(key) {
    if (!key) return;
    const isGoogle = String(key).startsWith("G_");
    if (isGoogle) {
      let apiKey = _getGmapsApiKeyV108();
      if (!apiKey) {
        apiKey = await _syncGmapsKeyFromD1V110(false);
      }
      if (!apiKey) {
        const sel = document.getElementById("gisBasemapSelV100");
        if (sel) sel.value = _activeTileKey || "OSM";
        window.openCeosvgGmapsKeyModalV108(key);
        return;
      }
      if (_viewKind !== "LEAFLET" && typeof window.setCeosvgGisViewKindV105 === "function") {
        window.setCeosvgGisViewKindV105("LEAFLET");
      }
      if (!_map || !_tileLayers) return;
      try {
        if (typeof showToast === "function") showToast(_t("⏳ Google Maps ஏற்றப்படுகிறது...", "⏳ Loading Google Maps..."), "#1d4ed8");
        await _ensureGoogleMapsAndMutantV108(apiKey);
        const gTypeMap = { G_ROAD: "roadmap", G_HYBRID: "hybrid", G_SAT: "satellite", G_TERRAIN: "terrain" };
        const gType = gTypeMap[key] || "roadmap";
        if (!_tileLayers[key]) {
          _tileLayers[key] = window.L.gridLayer.googleMutant({ type: gType, maxZoom: 20 });
        }
        Object.values(_tileLayers).forEach(tl => { if (tl && _map.hasLayer(tl)) _map.removeLayer(tl); });
        _activeTileKey = key;
        _tileLayers[key].addTo(_map);
        setTimeout(() => { try { _map.invalidateSize(); } catch (_e) {} }, 150);
        if (typeof showToast === "function") showToast(_t("✅ Google Maps நேரடியாக இணைக்கப்பட்டது!", "✅ Google Maps activated!"), "#15803d");
      } catch (err) {
        const msg = err && err.message ? err.message : String(err);
        if (typeof showToast === "function") showToast("⚠️ Google Maps பிழை: " + msg, "#dc2626");
        const sel = document.getElementById("gisBasemapSelV100");
        if (sel) sel.value = "OSM";
        if (_tileLayers && _tileLayers.OSM) {
          Object.values(_tileLayers).forEach(tl => { if (tl && _map.hasLayer(tl)) _map.removeLayer(tl); });
          _activeTileKey = "OSM";
          _tileLayers.OSM.addTo(_map);
        }
      }
      return;
    }
    if (!_map || !_tileLayers || !_tileLayers[key]) return;
    Object.values(_tileLayers).forEach(tl => { if (tl && _map.hasLayer(tl)) _map.removeLayer(tl); });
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
    if (_viewKind === "VECTOR") {
      window.openCeosvgVectorSchoolCardV105(uNo);
      return;
    }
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
    if (_viewKind === "VECTOR") {
      const svgEl = document.getElementById("ceosvgVectorSvgV105");
      if (!svgEl) return;
      if (typeof showToast === "function") showToast("📸 சிவகங்கை 12-ஒன்றிய வரைபடம் (HD) உருவாக்கப்படுகிறது...", "#0f766e");
      try {
        const xml = new XMLSerializer().serializeToString(svgEl);
        const svgBlob = new Blob([xml], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(svgBlob);
        const img = new Image();
        await new Promise((res, rej) => { img.onload = res; img.onerror = rej; img.src = url; });
        const W = 2200, H = 1600, hdrH = 110, ftrH = 74, pad = 28;
        const out = document.createElement("canvas");
        out.width = W; out.height = H;
        const ctx = out.getContext("2d");
        const grad = ctx.createLinearGradient(0, hdrH, 0, H - ftrH);
        grad.addColorStop(0, "#fff7ed");
        grad.addColorStop(0.5, "#ffffff");
        grad.addColorStop(1, "#ecfeff");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, W, H);

        // Header
        ctx.fillStyle = "#0f294a";
        ctx.fillRect(0, 0, W, hdrH);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 38px 'Segoe UI', Arial, sans-serif";
        ctx.fillText(_t("முதன்மைக் கல்வி அலுவலகம், சிவகங்கை — கல்வி நிர்வாக GIS வரைபடம்", "Chief Educational Office, Sivagangai — Educational Administrative GIS Map"), pad, 50);
        ctx.fillStyle = "#99f6e4";
        ctx.font = "bold 22px 'Segoe UI', Arial, sans-serif";
        const sub = svgEl.getAttribute("data-subtitle") || "சிவகங்கை மாவட்டம் — 12 ஒன்றியங்கள்";
        const hsC = svgEl.getAttribute("data-hs") || "0";
        const hssC = svgEl.getAttribute("data-hss") || "0";
        const totC = svgEl.getAttribute("data-total") || "0";
        ctx.fillText(`${sub}   |   ● HS: ${hsC}   ◆ HSS: ${hssC}   மொத்தம்: ${totC}`, pad, 88);

        // Fit SVG centered cleanly in body
        const availW = W - pad * 2;
        const availH = H - hdrH - ftrH - pad * 2;
        const vb = svgEl.viewBox.baseVal;
        const aspect = (vb && vb.width && vb.height) ? (vb.width / vb.height) : 1;
        let dw = availW, dh = availW / aspect;
        if (dh > availH) { dh = availH; dw = availH * aspect; }
        const dx = Math.round((W - dw) / 2);
        const dy = Math.round(hdrH + pad + (availH - dh) / 2);
        ctx.drawImage(img, dx, dy, dw, dh);
        URL.revokeObjectURL(url);

        // Footer with HS/HSS symbol legend + timestamp
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, H - ftrH, W, ftrH);
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(0, H - ftrH); ctx.lineTo(W, H - ftrH); ctx.stroke();
        ctx.fillStyle = "#0f294a";
        ctx.font = "bold 20px 'Segoe UI', Arial, sans-serif";
        ctx.fillText(_t("குறியீடுகள்:  ● உயர்நிலை (HS)  |  ◆ மேல்நிலை (HSS)  |  1G: பச்சை  2A: நீலம்  3P: ஊதா  10th/12th பொது & செய்முறை", "Symbols:  ● High School (HS)  |  ◆ Hr. Sec (HSS)  |  1G: Green  2A: Blue  3P: Purple  10th/12th Public & Practical"), pad, H - 40);
        ctx.fillStyle = "#475569";
        ctx.font = "bold 17px 'Segoe UI', Arial, sans-serif";
        ctx.fillText(`portal.ceosvg.in  •  உருவாக்கப்பட்ட நேரம்: ${new Date().toLocaleString("en-IN")}`, pad, H - 14);

        const dataUrl = out.toDataURL("image/png");
        if (fmt === "PDF") {
          const win = window.open("", "_blank");
          if (!win) {
            if (typeof showToast === "function") showToast("⚠️ Pop-up தடுக்கப்பட்டுள்ளது — அனுமதித்து மீண்டும் அழுத்தவும்.", "#d97706");
            return;
          }
          win.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Sivagangai 12-Block Map — portal.ceosvg.in</title><style>@page{size:A4 landscape;margin:6mm;}body{margin:0;display:flex;align-items:center;justify-content:center;background:#fff;}img{max-width:100%;max-height:98vh;object-fit:contain;}</style></head><body><img src="${dataUrl}" onload="setTimeout(function(){window.print();},250)"></body></html>`);
          win.document.close();
        } else {
          const a = document.createElement("a");
          a.href = dataUrl;
          a.download = `CEOSVG_Sivagangai_BlockMap_${new Date().toISOString().slice(0, 10)}.png`;
          document.body.appendChild(a);
          a.click();
          setTimeout(() => { if (a.parentNode) a.parentNode.removeChild(a); }, 300);
          if (typeof showToast === "function") showToast("✅ சிவகங்கை 12-ஒன்றிய வரைபடம் (HD PNG) பதிவிறக்கம் செய்யப்பட்டது!", "#15803d");
        }
      } catch (e) {
        if (typeof showToast === "function") showToast("⚠️ வரைபடம் Download பிழை: " + (e && e.message ? e.message : e), "#dc2626");
      }
      return;
    }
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
      const modeLbl = _activeMode === "PRACTICAL" ? "செய்முறைத் தேர்வு மையங்கள்" : (_activeMode === "CENTRES" ? "பொதுத்தேர்வு மையங்கள்" : "நிர்வாக வகை");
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
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-top:10px;padding-top:8px;border-top:1px solid #e2e8f0;">
        <button type="button" id="gisSyncAllGpsD1BtnV110" onclick="window.syncAllLocalGpsToD1V110()" style="cursor:pointer;border:none;background:#15803d;color:#fff;border-radius:7px;padding:6px 12px;font-size:0.75rem;font-weight:900;">☁️ ${_t("அனைத்து GPS-ஐயும் D1-இல் சேமி", "Sync All GPS to Cloudflare D1")}</button>
        <button type="button" onclick="window.exportCeosvgGisAuditCsvV100()" style="cursor:pointer;border:1px solid #d97706;background:#fffbeb;color:#b45309;border-radius:7px;padding:6px 12px;font-size:0.75rem;font-weight:900;">📥 ${_t("பிழை அறிக்கை CSV", "Audit CSV")}</button>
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

  window.saveCeosvgGisQuickFixV104 = async function(uNo) {
    const lat = parseFloat((document.getElementById("gisQuickLatV104")?.value || "").trim());
    const lng = parseFloat((document.getElementById("gisQuickLngV104")?.value || "").trim());
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < BOUNDS_CHECK.minLat || lat > BOUNDS_CHECK.maxLat || lng < BOUNDS_CHECK.minLng || lng > BOUNDS_CHECK.maxLng) {
      if (typeof showToast === "function") showToast("⚠️ சிவகங்கை மாவட்ட எல்லைக்குள் உள்ள சரியான Latitude (9.50–10.45) & Longitude (78.00–79.15) உள்ளிடவும்.", "#dc2626");
      return;
    }
    const latStr = lat.toFixed(6);
    const lngStr = lng.toFixed(6);
    const uKey = String(uNo).trim();
    if (typeof propagateSchoolAndHmDetailsEverywhere === "function") {
      propagateSchoolAndHmDetailsEverywhere(uKey, { latitude: latStr, longitude: lngStr, adminEditedV1: true, editedBy: "ADMIN_GIS", updatedAt: Date.now() });
    }
    if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools)) {
      const s = masterSchools.find(m => m && String(m.uNo).trim() === uKey);
      if (s) { s.latitude = latStr; s.longitude = lngStr; }
    }
    if (typeof safeSetStorage === "function" && typeof masterSchools !== "undefined") {
      window._activeSyncTargetUNo = uKey;
      safeSetStorage("CEOSVG_MASTER_SCHOOLS", masterSchools);
    }
    if (typeof saveSchoolExtra === "function" && typeof getSchoolExtra === "function") {
      const ex = getSchoolExtra(uKey);
      if (ex) {
        ex.latitude = latStr;
        ex.longitude = lngStr;
        if (ex.ebs2026 && ex.ebs2026.f1) {
          ex.ebs2026.f1.latitude = latStr;
          ex.ebs2026.f1.longitude = lngStr;
        }
        saveSchoolExtra(uKey, ex);
      }
    }
    const ov = document.getElementById("gisQuickFixOverlayV104");
    if (ov) ov.style.display = "none";
    _schoolPointsCache = _buildSchoolPoints();
    _renderMarkersAndList();
    setTimeout(() => window.focusCeosvgGisSchoolV100(uKey), 200);

    // Directly persist to Cloudflare D1 (CEOSVG_GIS_GPS_OVERRIDES_V1 + CEOSVG_MASTER_SCHOOLS)
    let d1Saved = false;
    try {
      const merged = Object.assign({}, _cloudGpsOverridesV110 || {});
      merged[uKey] = { lat: latStr, lng: lngStr, updatedAt: new Date().toISOString() };
      const r1 = await fetch(_getD1StoreUrlV110(CEOSVG_GPS_D1_STORE_PATH), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(merged)
      });
      if (r1 && r1.ok) {
        _cloudGpsOverridesV110 = merged;
        d1Saved = true;
      }
      if (typeof masterSchools !== "undefined" && Array.isArray(masterSchools) && masterSchools.length > 0) {
        await fetch(_getD1StoreUrlV110("ceosvg_live/stores/CEOSVG_MASTER_SCHOOLS"), {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(masterSchools)
        }).catch(() => {});
      }
    } catch (_d1Err) {}

    if (typeof showToast === "function") {
      if (d1Saved) {
        showToast(`☁️ U.No ${uKey} பள்ளியின் GPS (${latStr}, ${lngStr}) Cloudflare D1-இல் நிரந்தரமாகச் சேமிக்கப்பட்டது!`, "#15803d", true);
      } else {
        showToast(`⚠️ U.No ${uKey} GPS உலாவியில் சேமிக்கப்பட்டது; ஆனால் D1 இணைப்பு தோல்வி — '⚠️ GPS பிழை ➔ D1-இல் சேமி' அழுத்தவும்.`, "#d97706", true);
      }
    }
  };


  window.setCeosvgGisViewKindV105 = function(kind) {
    _viewKind = (kind === "LEAFLET") ? "LEAFLET" : "VECTOR";
    const vDiv = document.getElementById("ceosvgVectorMapCanvasV105");
    const lDiv = document.getElementById("ceosvgGisMapCanvasV100");
    if (vDiv) vDiv.style.display = (_viewKind === "VECTOR") ? "flex" : "none";
    if (lDiv) lDiv.style.display = (_viewKind === "LEAFLET") ? "block" : "none";
    ["VECTOR", "LEAFLET"].forEach(k => {
      const b = document.getElementById("gisViewBtn_" + k);
      if (b) {
        b.style.background = (k === _viewKind) ? "#f59e0b" : "transparent";
        b.style.color = (k === _viewKind) ? "#0f172a" : "#e2e8f0";
      }
    });
    if (_viewKind === "LEAFLET" && _map) {
      setTimeout(() => { try { _map.invalidateSize(); } catch (_e) {} _renderMarkersAndList(); }, 100);
    } else {
      _renderMarkersAndList();
    }
  };

  window.selectCeosvgVectorBlockV105 = function(code) {
    const blkSel = document.getElementById("gisBlockSelV100");
    if (!blkSel) return;
    _vecZoom = 1; _vecPanX = 0; _vecPanY = 0;
    if (!code) {
      blkSel.value = "";
      _renderMarkersAndList();
      return;
    }
    const opts = Array.from(blkSel.options);
    const match = opts.find(o => {
      const bd = _matchBlockDefV105(o.value);
      return bd && bd.code === code;
    });
    if (match) {
      blkSel.value = (blkSel.value === match.value) ? "" : match.value;
      _renderMarkersAndList();
    }
  };

  window.toggleCeosvgVectorOptionV105 = function(opt, checked) {
    if (opt === "pins") _showPinsOnVector = Boolean(checked);
    else if (opt === "ctrLbl") _showCentreLabels = Boolean(checked);
    _renderMarkersAndList();
  };

  window.zoomCeosvgVectorV106 = function(factor) {
    _vecZoom = Math.max(1, Math.min(6, _vecZoom * (Number(factor) || 1)));
    if (_vecZoom <= 1.02) { _vecZoom = 1; _vecPanX = 0; _vecPanY = 0; }
    _applyVectorViewBoxV106();
  };

  window.resetCeosvgVectorZoomV106 = function() {
    _vecZoom = 1; _vecPanX = 0; _vecPanY = 0;
    _applyVectorViewBoxV106();
  };

  window._gisVecWasDragV106 = function() {
    return Boolean(_vecDidDrag);
  };

  window.openCeosvgVectorSchoolCardV105 = function(uNo) {
    const pt = _schoolPointsCache.find(p => p.uNo === String(uNo));
    const ov = document.getElementById("gisQuickFixOverlayV104");
    const card = document.getElementById("gisQuickFixCardV104");
    if (!pt || !ov || !card) return;
    card.innerHTML = `
      <div style="display:flex;justify-content:flex-end;margin-bottom:4px;">
        <button type="button" onclick="document.getElementById('gisQuickFixOverlayV104').style.display='none'" style="cursor:pointer;border:none;background:#f1f5f9;color:#334155;border-radius:7px;padding:3px 9px;font-weight:900;">✕</button>
      </div>
      ${_buildPopupHtml(pt)}
    `;
    ov.style.display = "flex";
  };


  window.setCeosvgVectorLabelStyleV107 = function(style) {
    _vecLabelStyle = (style === "CALLOUT" || style === "OFF") ? style : "PILL";
    _vecZoom = 1; _vecPanX = 0; _vecPanY = 0;
    _renderMarkersAndList();
  };

  window.toggleCeosvgGisLangV107 = function() {
    _gisLang = (_gisLang === "TA") ? "EN" : "TA";
    const btn = document.getElementById("gisLangBtnV107");
    if (btn) btn.textContent = _gisLang === "TA" ? "🌐 EN" : "🌐 தமிழ்";
    const setTxt = (id, ta, en) => { const el = document.getElementById(id); if (el) el.textContent = _t(ta, en); };
    setTxt("gisMainTitleV107", "சிவகங்கை மாவட்டம் — கல்வி நிர்வாக GIS வரைபடம்", "Sivagangai District — Educational Administrative GIS Map");
    setTxt("gisViewBtn_VECTOR", "🧩 12-ஒன்றிய வரைபடம்", "🧩 12-Block Map");
    setTxt("gisViewBtn_LEAFLET", "🌍 நேரலை GIS", "🌍 Live GIS");
    setTxt("gisModeBtn_MGMT", "🏫 நிர்வாகம்", "🏫 Management");
    setTxt("gisModeBtn_CENTRES", "🏛️ பொதுத்தேர்வு", "🏛️ Public Exam");
    setTxt("gisModeBtn_PRACTICAL", "🔬 செய்முறை மையம்", "🔬 Practical");
    const inp = document.getElementById("gisSearchInpV100");
    if (inp) inp.placeholder = _t("🔍 U.No / பள்ளி / UDISE / HM தேடு...", "🔍 Search U.No / School / UDISE / HM...");
    const brd = document.getElementById("gisBoardSelV104");
    if (brd && brd.options.length >= 3) {
      brd.options[0].text = _t("🎓 அனைத்துப் பாடத்திட்டம் (All Boards)", "🎓 All Syllabus Boards");
      brd.options[1].text = _t("🏛️ மாநில அரசுப் பாடத்திட்டம் மட்டும் (1G + 2A + 3P)", "🏛️ TN State Board Only (1G + 2A + 3P)");
      brd.options[2].text = _t("📘 மத்திய / பிற பாடத்திட்டம் (CBSE / ICSE / KV)", "📘 Central / Other Boards (CBSE / ICSE / KV)");
    }
    const mg = document.getElementById("gisMgmtSelV100");
    if (mg && mg.options.length >= 4) {
      mg.options[0].text = _t("அனைத்து நிர்வாகம்", "All Management");
      mg.options[1].text = _t("1G அரசு", "1G Govt");
      mg.options[2].text = _t("2A உதவிபெறும்", "2A Aided");
      mg.options[3].text = _t("3P தனியார்", "3P Private");
    }
    const lv = document.getElementById("gisLvlSelV100");
    if (lv && lv.options.length >= 3) {
      lv.options[0].text = "HS & HSS";
      lv.options[1].text = _t("HS மட்டும்", "HS Only");
      lv.options[2].text = _t("HSS மட்டும்", "HSS Only");
    }
    const ct = document.getElementById("gisCentreSelV100");
    if (ct && ct.options.length >= 9) {
      ct.options[0].text = _t("அனைத்துப் பள்ளிகள்", "All Schools");
      ct.options[1].text = _t("🏛️ 10th பொதுத்தேர்வு மையம்", "🏛️ 10th Public Centre");
      ct.options[2].text = _t("🎓 12th பொதுத்தேர்வு மையம்", "🎓 12th Public Centre");
      ct.options[3].text = _t("⭐ 10 & 12 இரு பொது மையம்", "⭐ 10th & 12th Both Public");
      ct.options[4].text = _t("🔬 10th செய்முறை மையம்", "🔬 10th Practical Centre");
      ct.options[5].text = _t("🧪 12th செய்முறை மையம்", "🧪 12th Practical Centre");
      ct.options[6].text = _t("🧬 10 & 12 இரு செய்முறை", "🧬 10th & 12th Both Practical");
      ct.options[7].text = _t("🔬 அனைத்து செய்முறை மையம்", "🔬 All Practical Centres");
      ct.options[8].text = _t("🏫 அனைத்துத் தேர்வு மையம்", "🏫 All Exam Centres");
    }
    _renderMarkersAndList();
  };

  window.exportCeosvgGisKmlV107 = function() {
    const pts = _getFilteredPoints().filter(p => p.inDistrict);
    const escXml = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const placemarks = pts.map(p => {
      const nm = `${p.uNo} - ${p.nameEn || p.nameTa} (${p.level})`;
      const desc = [
        `Tamil Name: ${p.nameTa}`,
        `UDISE: ${p.udise}`,
        `Block: ${p.block}`,
        `Management: ${p.mgmt} | Level: ${p.level}`,
        `HM: ${p.hmName} (${p.mobile})`,
        p.c10 ? `10th Public Centre: ${p.c10}` : "",
        p.c12 ? `12th Public Centre: ${p.c12}` : "",
        p.pr10 ? `10th Practical Centre: ${p.pr10}` : "",
        p.pr12 ? `12th Practical Centre: ${p.pr12}` : ""
      ].filter(Boolean).join("\n");
      return `    <Placemark><name>${escXml(nm)}</name><description>${escXml(desc)}</description><Point><coordinates>${p.lng},${p.lat},0</coordinates></Point></Placemark>`;
    }).join("\n");
    const kml = `<?xml version="1.0" encoding="UTF-8"?>\n<kml xmlns="http://www.opengis.net/kml/2.2">\n  <Document>\n    <name>CEOSVG Sivagangai Schools (${pts.length})</name>\n${placemarks}\n  </Document>\n</kml>`;
    const blob = new Blob([kml], { type: "application/vnd.google-earth.kml+xml;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CEOSVG_Sivagangai_GoogleMaps_${pts.length}Schools_${new Date().toISOString().slice(0, 10)}.kml`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 400);
    if (typeof showToast === "function") showToast(_t(`✅ ${pts.length} பள்ளிகளுக்கான Google Maps KML கோப்பு பதிவிறக்கம் செய்யப்பட்டது!`, `✅ Google Maps KML exported for ${pts.length} schools!`), "#15803d");
  };


  // ==========================================================================
  // CEOSVG v1.11 PHASE 1: STATE BOARD EXAM ROAD NETWORK & D1 DISTANCE MATRIX
  // Rules:
  //   1. Strictly TN State Board Schools ONLY (1G Govt + 2A Aided + 3P Private)
  //      Non-State Board (4CG KV, 5IC ICSE, 6CB CBSE) strictly excluded.
  //   2. Teaching Staff Duty Ready (Non-teaching school staff excluded in Phase 2).
  //   3. Own-school self-pairing excluded (Working School !== Exam Centre).
  //   4. Uses zero-cost OSRM (router.project-osrm.org) + Cloudflare D1 permanent cache.
  // ==========================================================================
  function _isStateBoardSchoolV111(pt) {
    return !!(pt && pt.inDistrict && ["1G", "2A", "3P"].includes(String(pt.mgmt || "").toUpperCase()));
  }

  function _getEligibleCentresV111(examType) {
    return _schoolPointsCache.filter(p => {
      if (!_isStateBoardSchoolV111(p)) return false;
      return examType === "12" ? !!p.c12 : !!p.c10;
    });
  }

  function _getEligibleSchoolsV111() {
    return _schoolPointsCache.filter(p => _isStateBoardSchoolV111(p));
  }

  async function _loadRoadMatrixFromD1V111(forceRefresh) {
    if (!forceRefresh && _roadMatrixSyncStartedV111) return _roadMatrixCacheV111;
    _roadMatrixSyncStartedV111 = true;
    try {
      const localRaw = localStorage.getItem("CEOSVG_ROAD_MATRIX_V1");
      if (localRaw && !_roadMatrixCacheV111) {
        const parsed = JSON.parse(localRaw);
        if (parsed && parsed.exams) _roadMatrixCacheV111 = parsed;
      }
    } catch (_e) {}
    try {
      const resp = await fetch(_getD1StoreUrlV110(CEOSVG_ROAD_MATRIX_D1_PATH), { cache: "no-store" });
      if (resp && resp.ok) {
        const data = await resp.json();
        if (data && data.exams) {
          _roadMatrixCacheV111 = data;
          try { localStorage.setItem("CEOSVG_ROAD_MATRIX_V1", JSON.stringify(data)); } catch (_e) {}
        }
      }
    } catch (_e) {}
    return _roadMatrixCacheV111;
  }

  function _ensureRoadNetPanelDomV111() {
    let panel = document.getElementById("gisRoadNetPanelV111");
    if (panel) return panel;
    const host = document.getElementById("admGisMapModalV1242");
    if (!host) return null;
    panel = document.createElement("div");
    panel.id = "gisRoadNetPanelV111";
    panel.style.cssText = "position:fixed;top:64px;right:14px;width:420px;max-width:94vw;max-height:calc(100vh - 82px);z-index:100180;background:#ffffff;border:2px solid #0f766e;border-radius:14px;box-shadow:0 20px 50px rgba(15,23,42,0.38);display:none;flex-direction:column;overflow:hidden;font-family:system-ui,-apple-system,sans-serif;";
    host.appendChild(panel);
    return panel;
  }

  function _roadColorByKmV111(km) {
    if (km <= 5) return "#16a34a";   // <= 5 km: Green (Female / PwD priority zone)
    if (km <= 10) return "#2563eb";  // 5-10 km: Blue (Optimal zone)
    if (km <= 15) return "#d97706";  // 10-15 km: Amber (Moderate zone)
    return "#dc2626";                // > 15 km: Red (Remote alert)
  }

  window.toggleCeosvgRoadNetPanelV111 = function(forceOpen) {
    const panel = _ensureRoadNetPanelDomV111();
    if (!panel) return;
    const isOpen = panel.style.display === "flex";
    if (!forceOpen && isOpen) {
      panel.style.display = "none";
      return;
    }
    if (_viewKind !== "LEAFLET" && typeof window.setCeosvgGisViewKindV105 === "function") {
      window.setCeosvgGisViewKindV105("LEAFLET");
    }
    panel.style.display = "flex";
    _renderRoadNetPanelV111();
  };

  window.openCeosvgRoadNetForSchoolV111 = function(uNo) {
    _roadNetSelectedUNoV111 = String(uNo || "").trim();
    window.toggleCeosvgRoadNetPanelV111(true);
    window.showCeosvgSchoolRoadLinksV111(_roadNetSelectedUNoV111);
  };

  window.setCeosvgRoadNetExamTypeV111 = function(examType) {
    _roadNetExamTypeV111 = (examType === "12") ? "12" : "10";
    if (_roadNetLayerV111) _roadNetLayerV111.clearLayers();
    _roadNetSpiderOnV111 = false;
    _renderRoadNetPanelV111();
    if (_roadNetSelectedUNoV111) {
      window.showCeosvgSchoolRoadLinksV111(_roadNetSelectedUNoV111);
    }
  };

  function _renderRoadNetPanelV111() {
    const panel = _ensureRoadNetPanelDomV111();
    if (!panel) return;
    const schools = _getEligibleSchoolsV111();
    const centres = _getEligibleCentresV111(_roadNetExamTypeV111);
    const exData = (_roadMatrixCacheV111 && _roadMatrixCacheV111.exams && _roadMatrixCacheV111.exams[_roadNetExamTypeV111]) || null;
    const savedCount = exData && exData.schools ? Object.keys(exData.schools).length : 0;
    const savedAt = exData && exData.updatedAt ? String(exData.updatedAt).slice(0, 10) : "";

    const opts = schools
      .slice()
      .sort((a, b) => (parseInt(a.uNo, 10) || 9999) - (parseInt(b.uNo, 10) || 9999))
      .map(s => `<option value="${_esc(s.uNo)}" ${String(s.uNo) === _roadNetSelectedUNoV111 ? "selected" : ""}>${_esc(s.uNo)} • ${_esc(_gisLang === "EN" ? (s.nameEn || s.nameTa) : s.nameTa)} (${_esc(s.mgmt)})</option>`)
      .join("");

    panel.innerHTML = `
      <div style="background:linear-gradient(135deg,#0f3d3e,#0f766e);color:#fff;padding:10px 13px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div>
          <div style="font-size:0.86rem;font-weight:900;">🛣️ ${_t("கட்டம் 1: மாநிலப் பாடத்திட்ட சாலை வலைப்பின்னல்", "Phase 1: State Board Exam Road Network")}</div>
          <div style="font-size:0.68rem;color:#99f6e4;font-weight:700;">${_t("1G + 2A + 3P பள்ளிகள் மட்டும் • CBSE/ICSE/KV & பள்ளிப்பணியாளர் நீக்கப்பட்டது", "State Board (1G+2A+3P) Only • Teaching Duty Ready")}</div>
        </div>
        <button type="button" onclick="window.closeCeosvgRoadNetPanelV111()" style="cursor:pointer;border:none;background:rgba(255,255,255,0.2);color:#fff;border-radius:6px;padding:3px 9px;font-weight:900;">✕</button>
      </div>
      <div style="padding:10px 12px;overflow-y:auto;display:flex;flex-direction:column;gap:9px;font-size:0.76rem;color:#0f172a;">
        <div style="display:flex;gap:6px;align-items:center;justify-content:space-between;background:#f0fdfa;border:1px solid #99f6e4;border-radius:8px;padding:6px 8px;">
          <div style="display:flex;gap:4px;">
            <button type="button" onclick="window.setCeosvgRoadNetExamTypeV111('10')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:900;background:${_roadNetExamTypeV111 === "10" ? "#0f766e" : "#e2e8f0"};color:${_roadNetExamTypeV111 === "10" ? "#fff" : "#334155"};">🏛️ 10th (${_getEligibleCentresV111("10").length})</button>
            <button type="button" onclick="window.setCeosvgRoadNetExamTypeV111('12')" style="cursor:pointer;border:none;border-radius:6px;padding:4px 9px;font-size:0.73rem;font-weight:900;background:${_roadNetExamTypeV111 === "12" ? "#0f766e" : "#e2e8f0"};color:${_roadNetExamTypeV111 === "12" ? "#fff" : "#334155"};">🎓 12th (${_getEligibleCentresV111("12").length})</button>
          </div>
          <div style="font-size:0.71rem;font-weight:800;color:#115e59;">🏫 ${schools.length} ${_t("தகுதிப் பள்ளிகள்", "Eligible")}</div>
        </div>

        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:9px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-weight:900;color:#0f294a;">☁️ ${_t("மாவட்ட சாலைத் தூர அட்டவணை (D1)", "District Road Matrix (D1)")}</span>
            <span style="font-size:0.69rem;font-weight:800;color:${savedCount ? "#15803d" : "#b45309"};">${savedCount ? `✅ ${savedCount} ${_t("பள்ளிகள்", "schools")} (${savedAt})` : _t("⚪ இன்னும் உருவாக்கப்படவில்லை", "⚪ Not Built Yet")}</span>
          </div>
          <div id="gisRoadMatrixProgressV111" style="display:none;font-size:0.72rem;font-weight:800;color:#1d4ed8;background:#eff6ff;padding:5px 8px;border-radius:6px;"></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" id="gisBuildRoadMatrixBtnV111" onclick="window.buildAndSaveCeosvgRoadMatrixV111()" style="cursor:pointer;border:none;background:#1d4ed8;color:#fff;border-radius:7px;padding:6px 10px;font-size:0.73rem;font-weight:900;flex:1;">🚀 ${_t("D1 சாலை அட்டவணை உருவாக்கு", "Build & Save D1 Matrix")}</button>
            <button type="button" onclick="window.toggleCeosvgDistrictSpiderWebV111()" style="cursor:pointer;border:1px solid #0f766e;background:${_roadNetSpiderOnV111 ? "#0f766e" : "#ffffff"};color:${_roadNetSpiderOnV111 ? "#ffffff" : "#0f766e"};border-radius:7px;padding:6px 10px;font-size:0.73rem;font-weight:900;">🕸️ ${_roadNetSpiderOnV111 ? _t("வலைப்பின்னல் மறை", "Hide Web") : _t("மாவட்ட வலைப்பின்னல்", "District Web")}</button>
            <button type="button" onclick="window.exportCeosvgRoadMatrixCsvV111()" style="cursor:pointer;border:1px solid #15803d;background:#f0fdf4;color:#15803d;border-radius:7px;padding:6px 9px;font-size:0.73rem;font-weight:900;">📥 CSV</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;font-size:0.67rem;font-weight:800;color:#475569;">
            <span><b style="color:#16a34a;">●</b> ≤5 km (${_t("பெண்/மாற்றுத்திறனாளி முன்னுரிமை", "Priority")})</span>
            <span><b style="color:#2563eb;">●</b> 5–10 km</span>
            <span><b style="color:#d97706;">●</b> 10–15 km</span>
            <span><b style="color:#dc2626;">●</b> &gt;15 km</span>
          </div>
        </div>

        <div style="background:#fff;border:1px solid #cbd5e1;border-radius:9px;padding:8px 10px;display:flex;flex-direction:column;gap:6px;">
          <label style="font-weight:900;color:#0f294a;">🏫 ${_t("பணிபுரியும் பள்ளி ➔ அருகாமை 5 தேர்வு மையங்கள் (சாலை வழி):", "Working School ➔ Top 5 Nearest Exam Centres (Road):")}</label>
          <select id="gisRoadSchoolSelV111" onchange="window.showCeosvgSchoolRoadLinksV111(this.value)" style="width:100%;box-sizing:border-box;padding:6px 8px;border:1.5px solid #0f766e;border-radius:7px;font-size:0.74rem;font-weight:800;background:#fff;">
            <option value="">-- ${_t("மாநிலப் பாடத்திட்டப் பள்ளியைத் தேர்ந்தெடுக்கவும்", "Select a State Board School")} --</option>
            ${opts}
          </select>
          <div id="gisRoadSingleResultsV111" style="font-size:0.73rem;color:#475569;padding:4px 0;">
            ${_t("மேலே ஒரு பள்ளியைத் தேர்ந்தெடுத்தால், சொந்தப் பள்ளியைத் தவிர்த்து மிக அருகிலுள்ள 5 தேர்வு மையங்களுக்கான உண்மையான சாலைப் பாதை, தூரம் (km) மற்றும் பயண நேரம் வரைபடத்தில் காட்டப்படும்.", "Select a working school above to plot real road routes, km, and drive times to the 5 nearest eligible exam centres (excluding own school).")}
          </div>
        </div>
      </div>
    `;
  }

  window.closeCeosvgRoadNetPanelV111 = function() {
    const panel = document.getElementById("gisRoadNetPanelV111");
    if (panel) panel.style.display = "none";
    if (_roadNetLayerV111) _roadNetLayerV111.clearLayers();
    _roadNetSpiderOnV111 = false;
  };

  window.showCeosvgSchoolRoadLinksV111 = async function(uNo) {
    _roadNetSelectedUNoV111 = String(uNo || "").trim();
    const resEl = document.getElementById("gisRoadSingleResultsV111");
    if (!_roadNetSelectedUNoV111 || !resEl) return;
    const src = _getEligibleSchoolsV111().find(p => String(p.uNo).trim() === _roadNetSelectedUNoV111);
    if (!src) {
      resEl.innerHTML = `<div style="color:#b91c1c;font-weight:800;">⚠️ ${_t("இது மாநிலப் பாடத்திட்டப் பள்ளி அல்ல அல்லது GPS இல்லை.", "Not an eligible State Board school with valid GPS.")}</div>`;
      return;
    }
    if (_roadNetLayerV111) _roadNetLayerV111.clearLayers();
    _roadNetSpiderOnV111 = false;
    resEl.innerHTML = `<div style="color:#1d4ed8;font-weight:800;">⏳ ${_t("OSRM சாலை வழித் தூரம் கணக்கிடப்படுகிறது...", "Calculating real road routes via OSRM...")}</div>`;

    // Candidate 8 nearest by straight-line (strictly excluding own school!)
    const centres = _getEligibleCentresV111(_roadNetExamTypeV111)
      .filter(c => String(c.uNo).trim() !== String(src.uNo).trim())
      .map(c => ({ centre: c, airKm: _haversineKm(src.lat, src.lng, c.lat, c.lng) }))
      .sort((a, b) => a.airKm - b.airKm)
      .slice(0, 6);

    const results = [];
    for (let i = 0; i < centres.length; i++) {
      const item = centres[i];
      const c = item.centre;
      let roadKm = +(item.airKm * 1.32).toFixed(2);
      let mins = Math.max(2, Math.round((roadKm / 35) * 60));
      let coords = [[src.lat, src.lng], [c.lat, c.lng]];
      let isExactRoad = false;
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${src.lng},${src.lat};${c.lng},${c.lat}?overview=simplified&geometries=geojson`;
        const resp = await fetch(url);
        if (resp && resp.ok) {
          const j = await resp.json();
          if (j && j.routes && j.routes[0]) {
            roadKm = +(j.routes[0].distance / 1000).toFixed(2);
            mins = Math.max(1, Math.round(j.routes[0].duration / 60));
            if (j.routes[0].geometry && Array.isArray(j.routes[0].geometry.coordinates)) {
              coords = j.routes[0].geometry.coordinates.map(pt => [pt[1], pt[0]]);
              isExactRoad = true;
            }
          }
        }
      } catch (_e) {}
      results.push({
        uNo: c.uNo,
        nameTa: c.nameTa,
        nameEn: c.nameEn,
        block: c.block,
        centreNo: _roadNetExamTypeV111 === "12" ? c.c12 : c.c10,
        lat: c.lat,
        lng: c.lng,
        airKm: +item.airKm.toFixed(2),
        roadKm,
        mins,
        coords,
        isExactRoad
      });
    }

    results.sort((a, b) => a.roadKm - b.roadKm);
    const top5 = results.slice(0, 5);

    if (_map && _roadNetLayerV111 && window.L) {
      const boundsPts = [[src.lat, src.lng]];
      // Highlight working school with pulsing amber ring
      window.L.circleMarker([src.lat, src.lng], {
        radius: 11, color: "#0f172a", weight: 3, fillColor: "#f59e0b", fillOpacity: 0.95
      }).bindTooltip(`🏫 ${_t("பணிபுரியும் பள்ளி", "Working School")}: ${src.uNo} ${src.nameTa}`, { permanent: false }).addTo(_roadNetLayerV111);

      top5.forEach((r, idx) => {
        const col = _roadColorByKmV111(r.roadKm);
        const poly = window.L.polyline(r.coords, {
          color: col,
          weight: idx === 0 ? 5 : 3.2,
          opacity: idx === 0 ? 0.95 : 0.78,
          dashArray: r.isExactRoad ? null : "6,6"
        }).addTo(_roadNetLayerV111);
        poly.bindTooltip(`#${idx + 1} ${r.nameTa} • ${r.roadKm} km (${r.mins} ${_t("நிமி", "min")})`);
        const midPt = r.coords[Math.floor(r.coords.length / 2)] || [r.lat, r.lng];
        window.L.marker(midPt, {
          interactive: false,
          icon: window.L.divIcon({
            className: "ceosvg-road-pill-v111",
            html: `<div style="background:${col};color:#fff;font-size:10px;font-weight:900;padding:1px 6px;border-radius:999px;border:1.5px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.3);white-space:nowrap;">#${idx + 1} • ${r.roadKm} km</div>`,
            iconSize: [74, 18],
            iconAnchor: [37, 9]
          })
        }).addTo(_roadNetLayerV111);
        boundsPts.push([r.lat, r.lng]);
      });
      try { _map.fitBounds(boundsPts, { padding: [50, 50], maxZoom: 13 }); } catch (_e) {}
    }

    resEl.innerHTML = `
      <div style="font-size:0.71rem;font-weight:800;color:#0f766e;margin-bottom:5px;">
        ✅ ${_t("சொந்தப் பள்ளி தவிர்த்து மிக அருகிலுள்ள 5 தேர்வு மையங்கள்:", "Top 5 Nearest Eligible Exam Centres (Own School Excluded):")}
      </div>
      <div style="display:flex;flex-direction:column;gap:5px;">
        ${top5.map((r, idx) => {
          const col = _roadColorByKmV111(r.roadKm);
          const gDir = `https://www.google.com/maps/dir/?api=1&origin=${src.lat},${src.lng}&destination=${r.lat},${r.lng}&travelmode=driving`;
          return `
            <div style="border:1px solid #e2e8f0;border-left:4px solid ${col};border-radius:7px;padding:6px 8px;background:#f8fafc;">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                <span style="font-weight:900;color:#0f172a;">#${idx + 1} • ${_esc(_gisLang === "EN" ? (r.nameEn || r.nameTa) : r.nameTa)}</span>
                <span style="background:${col};color:#fff;padding:1px 6px;border-radius:999px;font-size:0.69rem;font-weight:900;white-space:nowrap;">${r.roadKm} km • ${r.mins} ${_t("நிமி", "m")}</span>
              </div>
              <div style="display:flex;justify-content:space-between;align-items:center;margin-top:3px;font-size:0.68rem;color:#64748b;font-weight:700;">
                <span>U.No ${_esc(r.uNo)} • ${_t("மையம்", "Centre")}: ${_esc(r.centreNo)} • ${_t("நேர்கோடு", "Air")}: ${r.airKm} km</span>
                <a href="${gDir}" target="_blank" rel="noopener" style="color:#1d4ed8;font-weight:900;text-decoration:none;">🗺️ ${_t("வழி", "Route")} ↗</a>
              </div>
            </div>`;
        }).join("")}
      </div>`;
  };

  window.buildAndSaveCeosvgRoadMatrixV111 = async function() {
    const btn = document.getElementById("gisBuildRoadMatrixBtnV111");
    const prog = document.getElementById("gisRoadMatrixProgressV111");
    const schools = _getEligibleSchoolsV111();
    const centres = _getEligibleCentresV111(_roadNetExamTypeV111);
    if (!schools.length || !centres.length) {
      if (typeof showToast === "function") showToast("⚠️ தகுதியான மாநிலப் பாடத்திட்டப் பள்ளிகள் / தேர்வு மையங்கள் இல்லை.", "#dc2626");
      return;
    }
    if (btn) btn.disabled = true;
    if (prog) { prog.style.display = "block"; prog.textContent = _t("⏳ சாலைத் தூர அட்டவணை கணக்கிடப்படுகிறது (0%)...", "⏳ Building Road Matrix (0%)..."); }

    const matrixSchools = {};
    const BATCH = 12;
    for (let start = 0; start < schools.length; start += BATCH) {
      const slice = schools.slice(start, start + BATCH);
      const pct = Math.min(99, Math.round(((start + slice.length) / schools.length) * 100));
      if (prog) prog.textContent = _t(`⏳ OSRM சாலைத் தூரம்: ${start + slice.length}/${schools.length} பள்ளிகள் (${pct}%)...`, `⏳ OSRM Road Matrix: ${start + slice.length}/${schools.length} schools (${pct}%)...`);

      // For each school in batch, pick top 5 nearest air-distance eligible centres (excluding self)
      const destMap = new Map();
      const perSchoolCand = slice.map(s => {
        const cands = centres
          .filter(c => String(c.uNo).trim() !== String(s.uNo).trim())
          .map(c => ({ c, airKm: _haversineKm(s.lat, s.lng, c.lat, c.lng) }))
          .sort((a, b) => a.airKm - b.airKm)
          .slice(0, 5);
        cands.forEach(x => { if (!destMap.has(x.c.uNo)) destMap.set(x.c.uNo, x.c); });
        return { s, cands };
      });
      const destList = Array.from(destMap.values());
      let osrmDist = null;
      let osrmDur = null;
      try {
        const allCoords = slice.map(s => `${s.lng},${s.lat}`).concat(destList.map(c => `${c.lng},${c.lat}`)).join(";");
        const srcIdx = slice.map((_, i) => i).join(";");
        const dstIdx = destList.map((_, i) => slice.length + i).join(";");
        const tUrl = `https://router.project-osrm.org/table/v1/driving/${allCoords}?sources=${srcIdx}&destinations=${dstIdx}&annotations=distance,duration`;
        const resp = await fetch(tUrl);
        if (resp && resp.ok) {
          const j = await resp.json();
          if (j && Array.isArray(j.distances) && Array.isArray(j.durations)) {
            osrmDist = j.distances;
            osrmDur = j.durations;
          }
        }
      } catch (_e) {}

      const destIndexMap = new Map(destList.map((c, idx) => [c.uNo, idx]));
      perSchoolCand.forEach((entry, sIdx) => {
        const ranked = entry.cands.map(x => {
          const dIdx = destIndexMap.get(x.c.uNo);
          let roadKm = +(x.airKm * 1.32).toFixed(2);
          let mins = Math.max(2, Math.round((roadKm / 35) * 60));
          if (osrmDist && osrmDist[sIdx] && typeof osrmDist[sIdx][dIdx] === "number" && osrmDist[sIdx][dIdx] > 0) {
            roadKm = +(osrmDist[sIdx][dIdx] / 1000).toFixed(2);
            mins = Math.max(1, Math.round((osrmDur[sIdx][dIdx] || 0) / 60));
          }
          return {
            uNo: String(x.c.uNo).trim(),
            cNo: String(_roadNetExamTypeV111 === "12" ? x.c.c12 : x.c.c10),
            km: roadKm,
            min: mins
          };
        }).sort((a, b) => a.km - b.km).slice(0, 5);
        matrixSchools[String(entry.s.uNo).trim()] = ranked;
      });
      await new Promise(r => setTimeout(r, 120));
    }

    const fullStore = Object.assign({ version: "v1.11", stateBoardOnly: true, exams: {} }, _roadMatrixCacheV111 || {});
    fullStore.exams = Object.assign({}, fullStore.exams || {});
    fullStore.exams[_roadNetExamTypeV111] = {
      updatedAt: new Date().toISOString(),
      schoolCount: Object.keys(matrixSchools).length,
      centreCount: centres.length,
      schools: matrixSchools
    };

    if (prog) prog.textContent = _t("☁️ Cloudflare D1-இல் சேமிக்கப்படுகிறது...", "☁️ Saving Road Matrix to Cloudflare D1...");
    try {
      const putResp = await fetch(_getD1StoreUrlV110(CEOSVG_ROAD_MATRIX_D1_PATH), {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fullStore)
      });
      if (!putResp || !putResp.ok) throw new Error("D1 HTTP " + (putResp ? putResp.status : "ERR"));
      _roadMatrixCacheV111 = fullStore;
      try { localStorage.setItem("CEOSVG_ROAD_MATRIX_V1", JSON.stringify(fullStore)); } catch (_e) {}
      if (typeof showToast === "function") {
        showToast(_t(`☁️ ${_roadNetExamTypeV111}th மாநிலப் பாடத்திட்ட சாலை அட்டவணை (${Object.keys(matrixSchools).length} பள்ளிகள்) Cloudflare D1-இல் சேமிக்கப்பட்டது!`, `☁️ ${_roadNetExamTypeV111}th State Board Road Matrix (${Object.keys(matrixSchools).length} schools) saved to Cloudflare D1!`), "#15803d", true);
      }
      _renderRoadNetPanelV111();
      window.toggleCeosvgDistrictSpiderWebV111(true);
    } catch (err) {
      if (typeof showToast === "function") showToast("⚠️ D1 சேமிப்புப் பிழை: " + (err && err.message ? err.message : err), "#dc2626");
      if (btn) btn.disabled = false;
      if (prog) prog.style.display = "none";
    }
  };

  window.toggleCeosvgDistrictSpiderWebV111 = function(forceOn) {
    if (!_map || !_roadNetLayerV111 || !window.L) return;
    if (!forceOn && _roadNetSpiderOnV111) {
      _roadNetLayerV111.clearLayers();
      _roadNetSpiderOnV111 = false;
      _renderRoadNetPanelV111();
      return;
    }
    const exData = (_roadMatrixCacheV111 && _roadMatrixCacheV111.exams && _roadMatrixCacheV111.exams[_roadNetExamTypeV111]) || null;
    const schools = _getEligibleSchoolsV111();
    const centres = _getEligibleCentresV111(_roadNetExamTypeV111);
    const byUNo = new Map(_schoolPointsCache.map(p => [String(p.uNo).trim(), p]));

    _roadNetLayerV111.clearLayers();
    let countLines = 0;
    schools.forEach(s => {
      let target = null;
      let km = 0;
      let mins = 0;
      const savedList = exData && exData.schools && exData.schools[String(s.uNo).trim()];
      if (Array.isArray(savedList) && savedList.length) {
        target = byUNo.get(String(savedList[0].uNo).trim());
        km = savedList[0].km;
        mins = savedList[0].min;
      } else {
        const nearest = centres
          .filter(c => String(c.uNo).trim() !== String(s.uNo).trim())
          .map(c => ({ c, airKm: _haversineKm(s.lat, s.lng, c.lat, c.lng) }))
          .sort((a, b) => a.airKm - b.airKm)[0];
        if (nearest) {
          target = nearest.c;
          km = +(nearest.airKm * 1.32).toFixed(1);
          mins = Math.max(2, Math.round((km / 35) * 60));
        }
      }
      if (!target) return;
      const col = _roadColorByKmV111(km);
      window.L.polyline([[s.lat, s.lng], [target.lat, target.lng]], {
        color: col, weight: 2.0, opacity: 0.72
      }).bindTooltip(`${s.uNo} ${s.nameTa} ➔ ${target.uNo} ${target.nameTa} (${km} km • ${mins} ${_t("நிமி", "min")})`).addTo(_roadNetLayerV111);
      countLines++;
    });
    _roadNetSpiderOnV111 = true;
    _renderRoadNetPanelV111();
    if (typeof showToast === "function") {
      showToast(_t(`🕸️ ${countLines} மாநிலப் பாடத்திட்டப் பள்ளிகளின் அருகாமைத் தேர்வு மைய வலைப்பின்னல் காட்டப்படுகிறது.`, `🕸️ Showing nearest exam-centre network for ${countLines} State Board schools.`), "#0f766e");
    }
  };

  window.exportCeosvgRoadMatrixCsvV111 = function() {
    const exData = (_roadMatrixCacheV111 && _roadMatrixCacheV111.exams && _roadMatrixCacheV111.exams[_roadNetExamTypeV111]) || null;
    const schools = _getEligibleSchoolsV111();
    const centres = _getEligibleCentresV111(_roadNetExamTypeV111);
    const byUNo = new Map(_schoolPointsCache.map(p => [String(p.uNo).trim(), p]));
    const q = s => `"${String(s == null ? "" : s).replace(/"/g, '""')}"`;
    const rows = [
      ["U.No", "Working School (Tamil)", "Working School (English)", "Block", "Mgmt (State Board)", "Level", "Nearest Centre #1", "Road km #1", "Time #1 (min)", "Nearest Centre #2", "Road km #2", "Nearest Centre #3", "Road km #3"].map(q).join(",")
    ];
    schools.forEach(s => {
      let list = exData && exData.schools && exData.schools[String(s.uNo).trim()];
      if (!Array.isArray(list) || !list.length) {
        list = centres
          .filter(c => String(c.uNo).trim() !== String(s.uNo).trim())
          .map(c => {
            const km = +(_haversineKm(s.lat, s.lng, c.lat, c.lng) * 1.32).toFixed(2);
            return { uNo: c.uNo, cNo: _roadNetExamTypeV111 === "12" ? c.c12 : c.c10, km, min: Math.max(2, Math.round((km / 35) * 60)) };
          })
          .sort((a, b) => a.km - b.km)
          .slice(0, 3);
      }
      const fmtC = idx => {
        const it = list[idx];
        if (!it) return ["", "", ""];
        const pt = byUNo.get(String(it.uNo).trim());
        const lbl = pt ? `${it.uNo} - ${pt.nameEn || pt.nameTa} (${it.cNo})` : `${it.uNo} (${it.cNo})`;
        return [lbl, it.km, it.min];
      };
      const c1 = fmtC(0), c2 = fmtC(1), c3 = fmtC(2);
      rows.push([s.uNo, s.nameTa, s.nameEn, s.block, s.mgmt, s.level, c1[0], c1[1], c1[2], c2[0], c2[1], c3[0], c3[1]].map(q).join(","));
    });
    const blob = new Blob(["\uFEFF" + rows.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CEOSVG_${_roadNetExamTypeV111}th_StateBoard_RoadMatrix_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); if (a.parentNode) a.parentNode.removeChild(a); }, 400);
    if (typeof showToast === "function") showToast(_t(`📥 ${schools.length} மாநிலப் பாடத்திட்டப் பள்ளிகளின் சாலைத் தூர CSV பதிவிறக்கம் செய்யப்பட்டது!`, `📥 Exported State Board Road Matrix CSV (${schools.length} schools)!`), "#15803d");
  };

})();