(() => {
  "use strict";

  const BUILD = window.SAFOD_BUILD_ID || String(Date.now());

  const els = {
    search: document.getElementById("searchInput"),
    depthMin: document.getElementById("depthMin"),
    depthMax: document.getElementById("depthMax"),
    depthMinLabel: document.getElementById("depthMinLabel"),
    depthMaxLabel: document.getElementById("depthMaxLabel"),
    magMin: document.getElementById("magMin"),
    magMax: document.getElementById("magMax"),
    magMinLabel: document.getElementById("magMinLabel"),
    magMaxLabel: document.getElementById("magMaxLabel"),
    distanceMin: document.getElementById("distanceMin"),
    distanceMax: document.getElementById("distanceMax"),
    distanceMinLabel: document.getElementById("distanceMinLabel"),
    distanceMaxLabel: document.getElementById("distanceMaxLabel"),
    dateFrom: document.getElementById("dateFrom"),
    dateTo: document.getElementById("dateTo"),
    geometry: document.getElementById("geometryFilter"),
    recording: document.getElementById("recordingFilter"),
    onlyWithPlots: document.getElementById("onlyWithPlots"),
    reset: document.getElementById("resetFilters"),
    visibleCount: document.getElementById("visibleCount"),
    filterSummary: document.getElementById("filterSummary"),
    statusSummary: document.getElementById("statusSummary"),
    coverageText: document.getElementById("coverageText"),
    updatedText: document.getElementById("updatedText"),
    plotCountText: document.getElementById("plotCountText"),
    focalCountText: document.getElementById("focalCountText"),
    geophoneCountText: document.getElementById("geophoneCountText"),
    mapNotice: document.getElementById("mapNotice"),
    dialog: document.getElementById("eventDialog"),
    closeDialog: document.getElementById("closeDialog"),
    dialogTitle: document.getElementById("dialogTitle"),
    dialogSubtitle: document.getElementById("dialogSubtitle"),
    dialogMetadata: document.getElementById("dialogMetadata"),
    plotSelectorWrap: document.getElementById("plotSelectorWrap"),
    plotSelector: document.getElementById("plotSelector"),
    plotUnavailable: document.getElementById("plotUnavailable"),
    plotLink: document.getElementById("plotLink"),
    dialogPlot: document.getElementById("dialogPlot"),
    officialEventLink: document.getElementById("officialEventLink"),
    fullImageLink: document.getElementById("fullImageLink"),
    arrivalsToggle: document.getElementById("arrivalsToggle"),
    dasViewSwitch: document.getElementById("dasViewSwitch"),
    dasViewProcessed: document.getElementById("dasViewProcessed"),
    dasViewOriginal: document.getElementById("dasViewOriginal"),
    plotOverlay: document.getElementById("plotOverlay"),
    plotOverlayLegend: document.getElementById("plotOverlayLegend"),
    geophoneToggle: document.getElementById("geophoneToggle"),
    geophonePanel: document.getElementById("geophonePanel"),
    geophoneUnavailable: document.getElementById("geophoneUnavailable"),
    geophoneSelectorWrap: document.getElementById("geophoneSelectorWrap"),
    geophoneSelector: document.getElementById("geophoneSelector"),
    geophoneDetails: document.getElementById("geophoneDetails"),
    geophoneWarning: document.getElementById("geophoneWarning"),
    geophoneImageLink: document.getElementById("geophoneImageLink"),
    geophoneImage: document.getElementById("geophoneImage"),
    measureDistance: document.getElementById("measureDistance"),
    clearMeasurement: document.getElementById("clearMeasurement"),
    measureStatus: document.getElementById("measureStatus"),
    toggleFocalMechanisms: document.getElementById("toggleFocalMechanisms"),
    colorModeSelect: document.getElementById("colorModeSelect"),
    legendColor: document.getElementById("legendColor"),
    legendMagnitude: document.getElementById("legendMagnitude"),
    sidebarToggle: document.getElementById("sidebarToggle"),
    sidebarClose: document.getElementById("sidebarClose"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    mapShell: document.getElementById("mapShell"),
    dialogBody: document.getElementById("dialogBody"),
    prevEvent: document.getElementById("prevEvent"),
    nextEvent: document.getElementById("nextEvent"),
    eventPosition: document.getElementById("eventPosition"),
    timeline: document.getElementById("timeline"),
    timelinePlay: document.getElementById("timelinePlay"),
    timelineDate: document.getElementById("timelineDate"),
    timelineCount: document.getElementById("timelineCount"),
    timelineWindow: document.getElementById("timelineWindow"),
    timelineSpeed: document.getElementById("timelineSpeed"),
    timelineReset: document.getElementById("timelineReset"),
    timelineChart: document.getElementById("timelineChart"),
    timelineHistogram: document.getElementById("timelineHistogram"),
    timelineSlider: document.getElementById("timelineSlider"),
    timelineTooltip: document.getElementById("timelineTooltip"),
    timelineAxis: document.getElementById("timelineAxis"),
    timelineGrip: document.getElementById("timelineGrip"),
    onlyStarred: document.getElementById("onlyStarred"),
    starList: document.getElementById("starList"),
    starCount: document.getElementById("starCount"),
    starExport: document.getElementById("starExport"),
    starImport: document.getElementById("starImport"),
    starImportFile: document.getElementById("starImportFile"),
    starEvent: document.getElementById("starEvent"),
    starNoteRow: document.getElementById("starNoteRow"),
    starNote: document.getElementById("starNote"),
    copyEventLink: document.getElementById("copyEventLink"),
    toggleSection: document.getElementById("toggleSection"),
    sectionPanel: document.getElementById("sectionPanel"),
    sectionChart: document.getElementById("sectionChart"),
    sectionSvg: document.getElementById("sectionSvg"),
    sectionTooltip: document.getElementById("sectionTooltip"),
    sectionInfo: document.getElementById("sectionInfo"),
    sectionAlong: document.getElementById("sectionAlong"),
    sectionAcross: document.getElementById("sectionAcross"),
    sectionClose: document.getElementById("sectionClose"),
  };

  const state = {
    events: [],
    byId: new Map(),
    markers: new Map(),
    map: null,
    eventLayer: null,
    config: null,
    status: null,
    currentEvent: null,
    currentPlotIndex: 0,
    showArrivals: false,
    dasView: null,
    guides: new Map(),
    overlayToken: 0,
    measureLayer: null,
    measureActive: false,
    measureStart: null,
    focalMechanisms: {},
    focalMarkers: new Map(),
    focalLayer: null,
    showFocalMechanisms: false,
    beachballCache: new Map(),
    colorMode: "depth",
    colorScales: {},
    baseLayers: {},
    eventsByTime: [],
    highlightLayer: null,
    fullscreenButton: null,
    timeline: null,
    stars: {},
    starLayer: null,
    sectionOpen: false,
    sectionView: "along",
    sectionFrame: 0,
  };

  function fetchJson(url) {
    const joiner = url.includes("?") ? "&" : "?";
    return fetch(`${url}${joiner}v=${encodeURIComponent(BUILD)}`, {
      cache: "no-cache",
    }).then((response) => {
      if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}: ${url}`);
      }
      return response.json();
    });
  }

  function versionedAssetUrl(url) {
    const raw = String(url || "").trim();
    if (!raw) return raw;
    const joiner = raw.includes("?") ? "&" : "?";
    return `${raw}${joiner}v=${encodeURIComponent(BUILD)}`;
  }

  async function fetchJsonOptional(url) {
    try {
      return await fetchJson(url);
    } catch (error) {
      if (String(error?.message || "").startsWith("404 ")) return null;
      throw error;
    }
  }

  function finite(value) {
    return typeof value === "number" && Number.isFinite(value);
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function fmtNumber(value, digits = 2, suffix = "") {
    return finite(value) ? `${value.toFixed(digits)}${suffix}` : "—";
  }

  function fmtMagnitude(event) {
    if (!finite(event.magnitude)) return "M —";
    const type = event.magnitude_type ? ` ${event.magnitude_type}` : "";
    return `M ${event.magnitude.toFixed(2)}${type}`;
  }

  function fmtTime(iso) {
    if (!iso) return "—";
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return iso;
    return new Intl.DateTimeFormat("en-CA", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZone: "UTC",
      timeZoneName: "short",
    }).format(date);
  }

  function dateToken(iso) {
    return iso ? String(iso).slice(0, 10) : "";
  }

  // ---- Colour scales ------------------------------------------------------
  // Depth keeps the original yellow -> purple ramp. Time and distance use
  // viridis (perceptually uniform, colour-blind safe), so the three modes
  // stay visually distinct from each other.
  const MISSING_COLOR = "#777777";
  const DEPTH_STOPS = [
    [247, 217, 76],
    [242, 158, 46],
    [223, 78, 53],
    [139, 63, 143],
    [50, 36, 110],
  ];
  const VIRIDIS_STOPS = [
    [68, 1, 84],
    [70, 50, 127],
    [54, 92, 141],
    [39, 127, 142],
    [31, 161, 135],
    [74, 194, 109],
    [159, 218, 58],
    [253, 231, 37],
  ];
  // Order matters: later classes are drawn on top.
  const GEOMETRY_CLASSES = [
    { key: "poor", color: "#9aa3ad", fillOpacity: 0.5 },
    { key: "borderline", color: "#f0a202", fillOpacity: 0.95 },
    { key: "good", color: "#16a34a", fillOpacity: 0.98 },
  ];
  const COLOR_MODES = [
    { key: "depth", label: "Catalog depth" },
    { key: "time", label: "Origin time" },
    { key: "distance", label: "Hypocenter–cable distance" },
    { key: "geometry", label: "2-D geometry class" },
  ];
  const DEFAULT_COLOR_MODE = "depth";
  const MS_PER_DAY = 86400000;

  function rampColor(stops, t) {
    const u = Math.max(0, Math.min(1, t));
    const x = u * (stops.length - 1);
    const i = Math.min(stops.length - 2, Math.floor(x));
    const f = x - i;
    const rgb = stops[i].map((v, k) =>
      Math.round(v + f * (stops[i + 1][k] - v))
    );
    return `rgb(${rgb.join(",")})`;
  }

  function rampGradientCss(stops) {
    const parts = stops.map((_, i) => {
      const t = i / (stops.length - 1);
      return `${rampColor(stops, t)} ${(100 * t).toFixed(1)}%`;
    });
    return `linear-gradient(90deg, ${parts.join(", ")})`;
  }

  function eventTimeMs(event) {
    const ms = Date.parse(event.origin_time_utc);
    return Number.isFinite(ms) ? ms : NaN;
  }

  function buildColorScales() {
    const depths = state.events.map((e) => e.depth_km).filter(finite);
    const times = state.events.map(eventTimeMs).filter(Number.isFinite);
    const distances = state.events
      .map((e) => e.min_3d_distance_to_cable_km)
      .filter((d) => finite(d) && d > 0);

    const maxDepth = Math.max(1, ...depths);
    const tMin = times.length ? Math.min(...times) : 0;
    const tMax = times.length ? Math.max(...times) : 1;
    const dMin = distances.length ? Math.min(...distances) : 0.1;
    const dMax = distances.length ? Math.max(...distances) : 10;

    state.colorScales = {
      depth: {
        maxDepth,
        t: (e) => (finite(e.depth_km) ? e.depth_km / maxDepth : NaN),
      },
      time: {
        tMin,
        tMax,
        t: (e) => {
          const ms = eventTimeMs(e);
          return Number.isFinite(ms) ? (ms - tMin) / Math.max(tMax - tMin, 1) : NaN;
        },
      },
      // Log scale: most events sit at 5–30 km, the interesting ones are
      // within a few km. Near the cable = bright yellow.
      distance: {
        dMin,
        dMax,
        t: (e) => {
          const d = e.min_3d_distance_to_cable_km;
          if (!finite(d) || d <= 0) return NaN;
          return 1 - Math.log(d / dMin) / Math.log(Math.max(dMax / dMin, 1.0001));
        },
      },
    };
  }

  function geometryClassInfo(event) {
    return GEOMETRY_CLASSES.find((c) => c.key === event.geometry_2d_class) || null;
  }

  function markerFill(event) {
    const mode = state.colorMode;
    if (mode === "geometry") {
      const info = geometryClassInfo(event);
      return info
        ? { fillColor: info.color, fillOpacity: info.fillOpacity }
        : { fillColor: MISSING_COLOR, fillOpacity: 0.5 };
    }
    const scale = state.colorScales[mode] || state.colorScales.depth;
    const t = scale.t(event);
    if (!Number.isFinite(t)) return { fillColor: MISSING_COLOR, fillOpacity: 0.88 };
    const stops = mode === "depth" ? DEPTH_STOPS : VIRIDIS_STOPS;
    return { fillColor: rampColor(stops, t), fillOpacity: 0.88 };
  }

  // Full marker style. ageClass is set by the timeline: "recent" events
  // (younger than a few animation days) get a dark ring and full opacity,
  // "old" ones fade, so the seismicity front is visible while playing.
  function markerStyle(event, ageClass = "normal") {
    const base = {
      radius: markerRadius(event.magnitude),
      color: "#ffffff",
      weight: 1.2,
      opacity: 1,
      ...markerFill(event),
    };
    if (ageClass === "recent") {
      return { ...base, radius: base.radius + 2, color: "#0f172a", weight: 2, fillOpacity: 1 };
    }
    if (ageClass === "old") {
      return { ...base, weight: 0.6, opacity: 0.5, fillOpacity: base.fillOpacity * 0.4 };
    }
    return base;
  }

  function niceDepthTicks(maxDepth) {
    const step = maxDepth > 12 ? 5 : maxDepth > 5 ? 2 : 1;
    const ticks = [];
    for (let d = 0; d <= maxDepth + 1e-9; d += step) ticks.push(d);
    return ticks.map((d) => ({
      t: d / maxDepth,
      label: d === 0 ? "≤0" : String(d),
    }));
  }

  function monthTicks(tMin, tMax) {
    const start = new Date(tMin);
    let cursor = Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1);
    const months = [];
    while (cursor <= tMax) {
      months.push(cursor);
      const d = new Date(cursor);
      cursor = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1);
    }
    const stride = Math.max(1, Math.ceil(months.length / 5));
    const crossesYear = new Date(tMin).getUTCFullYear() !== new Date(tMax).getUTCFullYear();
    return months
      .filter((_, i) => i % stride === 0)
      .map((ms) => {
        const d = new Date(ms);
        const month = d.toLocaleString("en-US", { month: "short", timeZone: "UTC" });
        return {
          t: (ms - tMin) / Math.max(tMax - tMin, 1),
          label: crossesYear ? `${month} ’${String(d.getUTCFullYear()).slice(2)}` : month,
        };
      });
  }

  function distanceTicks(dMin, dMax) {
    const span = Math.log(Math.max(dMax / dMin, 1.0001));
    return [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200]
      .filter((d) => d >= dMin && d <= dMax)
      .map((d) => ({ t: 1 - Math.log(d / dMin) / span, label: String(d) }));
  }

  function markerRadius(mag) {
    if (!finite(mag)) return 5;
    return Math.max(4, Math.min(16, 5 + 2.4 * (mag + 0.2)));
  }

  function focalMechanismFor(event) {
    return state.focalMechanisms?.[event?.event_id] || null;
  }

  function fmtNodalPlane(plane) {
    if (!plane) return "—";
    const values = [plane.strike, plane.dip, plane.rake];
    if (!values.every(finite)) return "—";
    return `${plane.strike.toFixed(0)}° / ${plane.dip.toFixed(0)}° / ${plane.rake.toFixed(0)}°`;
  }

  function sdrMomentTensorNed(plane) {
    const toRad = Math.PI / 180;
    const strike = Number(plane.strike) * toRad;
    const dip = Number(plane.dip) * toRad;
    const rake = Number(plane.rake) * toRad;

    const ss = Math.sin(strike);
    const cs = Math.cos(strike);
    const sd = Math.sin(dip);
    const cd = Math.cos(dip);
    const sr = Math.sin(rake);
    const cr = Math.cos(rake);
    const s2s = Math.sin(2 * strike);
    const c2s = Math.cos(2 * strike);
    const s2d = Math.sin(2 * dip);
    const c2d = Math.cos(2 * dip);

    // Standard double-couple moment tensor in North-East-Down coordinates.
    const mnn = -(sd * cr * s2s + s2d * sr * ss * ss);
    const mee = sd * cr * s2s - s2d * sr * cs * cs;
    const mdd = s2d * sr;
    const mne = sd * cr * c2s + 0.5 * s2d * sr * s2s;
    const mnd = -(cd * cr * cs + c2d * sr * ss);
    const med = -(cd * cr * ss - c2d * sr * cs);

    return [
      [mnn, mne, mnd],
      [mne, mee, med],
      [mnd, med, mdd],
    ];
  }

  function beachballDataUrl(mechanism, size = 96) {
    const plane = mechanism?.np1;
    if (!plane || ![plane.strike, plane.dip, plane.rake].every(finite)) {
      return null;
    }

    const key = `${plane.strike}|${plane.dip}|${plane.rake}|${size}`;
    if (state.beachballCache.has(key)) return state.beachballCache.get(key);

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    const image = ctx.createImageData(size, size);
    const M = sdrMomentTensorNed(plane);
    const center = (size - 1) / 2;
    const radius = center - 2;

    for (let py = 0; py < size; py += 1) {
      for (let px = 0; px < size; px += 1) {
        const x = (px - center) / radius; // east
        const y = (center - py) / radius; // north
        const rho = Math.hypot(x, y);
        if (rho > 1) continue;

        // Equal-area lower-hemisphere projection.  Center is vertically down;
        // the unit-circle edge is horizontal.
        const takeoff = 2 * Math.asin(Math.min(1, rho) / Math.SQRT2);
        const azimuth = rho > 1e-12 ? Math.atan2(x, y) : 0;
        const st = Math.sin(takeoff);
        const n = [
          st * Math.cos(azimuth), // north
          st * Math.sin(azimuth), // east
          Math.cos(takeoff),      // down
        ];

        let amplitude = 0;
        for (let i = 0; i < 3; i += 1) {
          for (let j = 0; j < 3; j += 1) {
            amplitude += n[i] * M[i][j] * n[j];
          }
        }

        const value = amplitude >= 0 ? 17 : 255;
        const index = 4 * (py * size + px);
        image.data[index] = value;
        image.data[index + 1] = value;
        image.data[index + 2] = value;
        image.data[index + 3] = 255;
      }
    }

    ctx.putImageData(image, 0, 0);
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, 2 * Math.PI);
    ctx.lineWidth = Math.max(2, size / 30);
    ctx.strokeStyle = "#111827";
    ctx.stroke();

    const url = canvas.toDataURL("image/png");
    state.beachballCache.set(key, url);
    return url;
  }

  function focalMechanismIcon(mechanism) {
    const iconUrl = beachballDataUrl(mechanism);
    if (!iconUrl) return null;
    return L.icon({
      iconUrl,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -17],
      tooltipAnchor: [0, -17],
      className: "focal-mechanism-icon",
    });
  }

  function addSelectOptions(select, values) {
    values
      .filter((x) => x !== null && x !== undefined && String(x).trim() !== "")
      .map((x) => String(x))
      .filter((x, i, a) => a.indexOf(x) === i)
      .sort()
      .forEach((value) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        select.appendChild(option);
      });
  }

  function initControls() {
    const depths = state.events.map((e) => e.depth_km).filter(finite);
    const mags = state.events.map((e) => e.magnitude).filter(finite);
    const distances = state.events
      .map((e) => e.min_3d_distance_to_cable_km)
      .filter(finite);
    const dates = state.events.map((e) => dateToken(e.origin_time_utc)).filter(Boolean);

    const depthMin = Math.floor(Math.min(...depths, 0) * 10) / 10;
    const depthMax = Math.ceil(Math.max(...depths, 1) * 10) / 10;
    const magMin = mags.length ? Math.floor(Math.min(...mags) * 10) / 10 : -1;
    const magMax = mags.length ? Math.ceil(Math.max(...mags) * 10) / 10 : 4;
    const distanceMin = 0;
    const distanceMax = distances.length
      ? Math.ceil(Math.max(...distances) * 10) / 10
      : 50;

    [
      [els.depthMin, depthMin, depthMax, depthMin],
      [els.depthMax, depthMin, depthMax, depthMax],
      [els.magMin, magMin, magMax, magMin],
      [els.magMax, magMin, magMax, magMax],
      [els.distanceMin, distanceMin, distanceMax, distanceMin],
      [els.distanceMax, distanceMin, distanceMax, distanceMax],
    ].forEach(([input, min, max, value]) => {
      input.min = String(min);
      input.max = String(max);
      input.value = String(value);
    });

    if (dates.length) {
      const first = dates.reduce((a, b) => (a < b ? a : b));
      const last = dates.reduce((a, b) => (a > b ? a : b));
      els.dateFrom.min = first;
      els.dateFrom.max = last;
      els.dateTo.min = first;
      els.dateTo.max = last;
    }

    addSelectOptions(
      els.geometry,
      state.events.map((e) => e.geometry_2d_class)
    );
    addSelectOptions(
      els.recording,
      state.events.map((e) => e.recording_label)
    );

    updateRangeLabels();
  }

  function updateRangeLabels() {
    if (Number(els.depthMin.value) > Number(els.depthMax.value)) {
      els.depthMax.value = els.depthMin.value;
    }
    if (Number(els.magMin.value) > Number(els.magMax.value)) {
      els.magMax.value = els.magMin.value;
    }
    if (Number(els.distanceMin.value) > Number(els.distanceMax.value)) {
      els.distanceMax.value = els.distanceMin.value;
    }

    [
      [els.depthMin, els.depthMax],
      [els.magMin, els.magMax],
      [els.distanceMin, els.distanceMax],
    ].forEach(([lo, hi]) => paintDualRange(lo, hi));

    els.depthMinLabel.textContent = `${Number(els.depthMin.value).toFixed(1)} km`;
    els.depthMaxLabel.textContent = `${Number(els.depthMax.value).toFixed(1)} km`;
    els.magMinLabel.textContent = `M ${Number(els.magMin.value).toFixed(1)}`;
    els.magMaxLabel.textContent = `M ${Number(els.magMax.value).toFixed(1)}`;
    els.distanceMinLabel.textContent = `${Number(els.distanceMin.value).toFixed(1)} km`;
    els.distanceMaxLabel.textContent = `${Number(els.distanceMax.value).toFixed(1)} km`;
  }

  // Two stacked range inputs drawn as one slider: the parent paints the
  // selected span from the CSS variables --lo/--hi (fractions of the track).
  function paintDualRange(lo, hi) {
    const track = lo.parentElement;
    if (!track?.style?.setProperty) return;
    const min = Number(lo.min);
    const span = Math.max(Number(lo.max) - min, 1e-9);
    const fLo = (Number(lo.value) - min) / span;
    const fHi = (Number(hi.value) - min) / span;
    track.style.setProperty("--lo", fLo.toFixed(4));
    track.style.setProperty("--hi", fHi.toFixed(4));
    // When both thumbs sit at the top end, the lower one must stay draggable.
    if (lo.style) lo.style.zIndex = fLo > 0.5 ? "3" : "1";
  }

  function eventMatches(event) {
    return baseMatches(event) && timelineMatches(event);
  }

  function baseMatches(event) {
    const query = els.search.value.trim().toLowerCase();
    const searchable = [
      event.event_id,
      event.location_name,
      event.recording_label,
      event.geometry_2d_class,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (query && !searchable.includes(query)) return false;

    if (
      finite(event.depth_km) &&
      (
        event.depth_km < Number(els.depthMin.value) ||
        event.depth_km > Number(els.depthMax.value)
      )
    ) return false;

    if (
      finite(event.magnitude) &&
      (
        event.magnitude < Number(els.magMin.value) ||
        event.magnitude > Number(els.magMax.value)
      )
    ) return false;

    if (
      finite(event.min_3d_distance_to_cable_km) &&
      (
        event.min_3d_distance_to_cable_km < Number(els.distanceMin.value) ||
        event.min_3d_distance_to_cable_km > Number(els.distanceMax.value)
      )
    ) return false;

    const date = dateToken(event.origin_time_utc);
    if (els.dateFrom.value && date < els.dateFrom.value) return false;
    if (els.dateTo.value && date > els.dateTo.value) return false;

    if (
      els.geometry.value &&
      event.geometry_2d_class !== els.geometry.value
    ) return false;

    if (
      els.recording.value &&
      event.recording_label !== els.recording.value
    ) return false;

    if (els.onlyWithPlots.checked && !event.plot_available) return false;
    if (els.onlyStarred.checked && !isStarred(event.event_id)) return false;

    return true;
  }

  function popupHtml(event) {
    const mechanism = focalMechanismFor(event);
    const mechanismRows = mechanism
      ? `
        <span class="key">Focal NP1</span><span>${escapeHtml(fmtNodalPlane(mechanism.np1))}</span>
        <span class="key">Focal NP2</span><span>${escapeHtml(fmtNodalPlane(mechanism.np2))}</span>
      `
      : "";

    const viewButton = event.plot_available
      ? `<button class="primary js-view-das" data-event-id="${escapeHtml(event.event_id)}">View DAS</button>`
      : `<button disabled>DAS plot unavailable</button>`;

    return `
      <div class="popup-title">
        <span>${escapeHtml(fmtMagnitude(event))} · ${escapeHtml(event.event_id)}</span>
        <button type="button" class="popup-star js-star" data-event-id="${escapeHtml(event.event_id)}" aria-pressed="false" aria-label="Star this event" title="Star this event">${ICON_STAR}</button>
      </div>
      <div class="popup-location">${escapeHtml(event.location_name || "SAFOD / Parkfield region")}</div>
      <div class="popup-grid">
        <span class="key">Time</span><span>${escapeHtml(fmtTime(event.origin_time_utc))}</span>
        <span class="key">Location</span><span>${event.latitude.toFixed(5)}°, ${event.longitude.toFixed(5)}°</span>
        <span class="key">Catalog depth</span><span>${fmtNumber(event.depth_km, 2, " km")}</span>
        <span class="key">Hypocenter–cable</span><span>${fmtNumber(event.min_3d_distance_to_cable_km, 2, " km")}</span>
        <span class="key">Crossline</span><span>${finite(event.source_crossline_m) ? (event.source_crossline_m / 1000).toFixed(2) + " km" : "—"}</span>
        <span class="key">2-D class</span><span>${escapeHtml(event.geometry_2d_class || "unknown")}</span>
        ${mechanismRows}
      </div>
      <div class="popup-actions">
        ${viewButton}
        <a href="${escapeHtml(event.event_url)}" target="_blank" rel="noopener">Event page</a>
      </div>
    `;
  }

  // ---- Basemaps -------------------------------------------------------------
  // Three bases only: OpenStreetMap (default), Esri satellite with place
  // labels, and USGS topo; the layer button (top left) switches between them.
  // ArcGIS tile URLs are {z}/{y}/{x} (row before column), unlike the OSM
  // {z}/{x}/{y} convention.
  //
  // Coverage was checked tile by tile at SAFOD, the Big Sur coast and three
  // open-Pacific points out to 126.5 W (2026-12-09):
  //   OSM             full coverage to z19, land and sea;
  //   Esri Imagery    z19 on land, open sea only to z13;
  //   USGS Topo       z16 on land; 404 offshore from z10-z13 on.
  // ArcGIS servers normally fill gaps with an opaque grey/blue "Map data not
  // yet available" tile; blankTile=false makes them return 404 instead. A
  // missing tile is then drawn transparent over a map background in that
  // basemap's own water colour (sampled from its tiles), so open ocean stays
  // seamless instead of showing placeholders or grey holes.
  // Removed on 2026-12-11 to keep the choice short: muted OSM, Esri light
  // gray, Esri ocean, Esri shaded relief (all events are on land). A saved
  // choice of a removed base falls back to the default.
  const BASEMAP_STORAGE_KEY = "safod-explorer-basemap-v2";
  const DEFAULT_BASEMAP = "Streets (OSM)";
  const COLOR_MODE_STORAGE_KEY = "safod-explorer-color-mode";

  function readPreference(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function writePreference(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (_) {
      // Private browsing or storage disabled: the choice just isn't remembered.
    }
  }

  // 1x1 transparent GIF for tiles a server does not have.
  const EMPTY_TILE =
    "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

  function initBasemaps() {
    const tnm = (service) =>
      `https://basemap.nationalmap.gov/arcgis/rest/services/${service}/MapServer/tile/{z}/{y}/{x}`;
    const esri = (service) =>
      `https://server.arcgisonline.com/ArcGIS/rest/services/${service}/MapServer/tile/{z}/{y}/{x}` +
      "?blankTile=false";
    const common = { maxZoom: 19, keepBuffer: 4, errorTileUrl: EMPTY_TILE };
    const retina = L.Browser.retina;

    const osm = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      ...common,
      maxNativeZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    });

    // On high-DPI screens request one zoom level deeper at half the tile size,
    // so the imagery is drawn at full screen resolution. Leaflet adds 1 to the
    // requested zoom and subtracts 1 from maxZoom in that mode, hence the
    // adjusted limits: either way the deepest tile requested is z19.
    const makeImagery = () => L.tileLayer(esri("World_Imagery"), {
      keepBuffer: 4,
      errorTileUrl: EMPTY_TILE,
      detectRetina: true,
      maxNativeZoom: retina ? 18 : 19,
      maxZoom: 20,
      attribution:
        "Imagery &copy; Esri &mdash; Source: Esri, Vantor, Earthstar Geographics, " +
        "and the GIS User Community",
    });
    const imageryLabels = L.tileLayer(esri("Reference/World_Boundaries_and_Places"), {
      ...common,
      maxNativeZoom: 19,
      attribution: "Labels &copy; Esri, HERE, Garmin, OpenStreetMap contributors",
    });

    const usgsTopo = L.tileLayer(tnm("USGSTopo"), {
      ...common,
      maxNativeZoom: 16,
      attribution:
        'Basemap: <a href="https://www.usgs.gov/programs/national-geospatial-program/national-map" ' +
        'target="_blank" rel="noopener">USGS The National Map</a>',
    });

    // tiles[0] is the layer whose health is monitored; background is the
    // basemap's water colour, shown where a tile is missing.
    const basemaps = {
      "Streets (OSM)": { tiles: [osm], background: "#aad3df" },
      "Satellite (Esri)": { tiles: [makeImagery(), imageryLabels], background: "#0b1d2b" },
      "Topo (USGS)": { tiles: [usgsTopo], background: "#bce6ff" },
    };
    const layers = {};
    Object.entries(basemaps).forEach(([name, b]) => {
      layers[name] = b.tiles.length === 1 ? b.tiles[0] : L.layerGroup(b.tiles);
    });
    state.baseLayers = layers;

    const container = state.map.getContainer();
    let active = null;

    function activate(name) {
      active = { name, loads: 0, errors: 0, probed: false };
      container.style.background = basemaps[name].background;
    }

    // A down tile server should not leave a silent map, but 404s over the
    // open ocean are expected. When the monitored layer has produced only
    // errors since it was selected, load one known-good tile (SAFOD, z10):
    // if that fails too, the server is down and the user is told.
    function probeServer(name) {
      const layer = basemaps[name].tiles[0];
      const z = 10;
      const p = L.CRS.EPSG3857.latLngToPoint(L.latLng(state.config.map_center), z)
        .divideBy(256)
        .floor();
      const img = new Image();
      img.onerror = () => {
        if (active && active.name === name) {
          showNotice(`${name} tiles are not loading. Try another basemap (layer button, top left).`);
        }
      };
      img.src = L.Util.template(layer._url, { z, x: p.x, y: p.y, s: "a", r: "" });
    }

    Object.entries(basemaps).forEach(([name, b]) => {
      const monitored = b.tiles[0];
      monitored.on("tileload", (e) => {
        // Leaflet also fires tileload when the EMPTY_TILE substitute loads.
        if (e.tile.getAttribute("src") === EMPTY_TILE) return;
        if (active && active.name === name) active.loads += 1;
      });
      monitored.on("tileerror", () => {
        if (!active || active.name !== name || active.probed) return;
        active.errors += 1;
        if (active.loads === 0 && active.errors >= 6) {
          active.probed = true;
          probeServer(name);
        }
      });
    });

    const saved = readPreference(BASEMAP_STORAGE_KEY);
    const initialName = layers[saved] ? saved : DEFAULT_BASEMAP;
    activate(initialName);
    layers[initialName].addTo(state.map);

    L.control.layers(layers, null, { position: "topleft", collapsed: true }).addTo(state.map);
    state.map.on("baselayerchange", (e) => {
      activate(e.name);
      writePreference(BASEMAP_STORAGE_KEY, e.name);
    });
  }

  // ---- Starred events (personal bookmarks) -------------------------------------
  // Kept in this browser only (localStorage), as {event_id: {note, added}}.
  // Export/import moves them between browsers as a small JSON file.
  const STAR_STORAGE_KEY = "safod-explorer-starred-v1";

  function loadStars() {
    try {
      const raw = JSON.parse(readPreference(STAR_STORAGE_KEY) || "{}");
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
      const out = {};
      Object.entries(raw).forEach(([id, value]) => {
        out[String(id)] = {
          note: typeof value?.note === "string" ? value.note.slice(0, 280) : "",
          added: typeof value?.added === "string" ? value.added : "",
        };
      });
      return out;
    } catch (_) {
      return {};
    }
  }

  function saveStars() {
    writePreference(STAR_STORAGE_KEY, JSON.stringify(state.stars));
  }

  function isStarred(id) {
    return Object.prototype.hasOwnProperty.call(state.stars, id);
  }

  function toggleStar(id) {
    if (!state.byId.has(id)) return;
    if (isStarred(id)) delete state.stars[id];
    else state.stars[id] = { note: "", added: new Date().toISOString() };
    saveStars();
    renderStarList();
    updateDialogStar();
    if (els.onlyStarred.checked) applyFilters();
    else {
      drawStarRings();
      scheduleSection();
    }
  }

  function starredEvents() {
    return state.eventsByTime.filter((event) => isStarred(event.event_id));
  }

  function renderStarList() {
    const list = starredEvents();
    els.starCount.textContent = list.length ? String(list.length) : "";
    els.starExport.classList.toggle("hidden", list.length === 0);
    if (!list.length) {
      els.starList.innerHTML =
        '<p class="star-empty">Press <kbd>S</kbd> or ☆ in an event window to keep the event here.</p>';
      return;
    }
    els.starList.innerHTML = list.map((event) => {
      const note = state.stars[event.event_id]?.note || "";
      return `
        <button type="button" class="star-item" data-event-id="${escapeHtml(event.event_id)}">
          <span class="star-item-main">
            <span class="star-item-mag">${escapeHtml(finite(event.magnitude) ? `M${event.magnitude.toFixed(1)}` : "M—")}</span>
            <span class="star-item-date">${escapeHtml(dateToken(event.origin_time_utc))}</span>
            <span class="star-item-id">${escapeHtml(event.event_id)}</span>
          </span>
          ${note ? `<span class="star-item-note">${escapeHtml(note)}</span>` : ""}
        </button>`;
    }).join("");
  }

  function updateDialogStar() {
    const id = state.currentEvent?.event_id;
    const on = Boolean(id && isStarred(id));
    els.starEvent.classList.toggle("is-starred", on);
    els.starEvent.setAttribute("aria-pressed", on ? "true" : "false");
    els.starEvent.title = on ? "Remove star (S)" : "Star this event (S)";
    els.starNoteRow.classList.toggle("hidden", !on);
    if (on && els.starNote.value !== state.stars[id].note) els.starNote.value = state.stars[id].note;
    if (!on) els.starNote.value = "";
  }

  function drawStarRings() {
    if (!state.starLayer) return;
    state.starLayer.clearLayers();
    for (const id of Object.keys(state.stars)) {
      const event = state.byId.get(id);
      const marker = state.markers.get(id);
      if (!event || !marker || !state.eventLayer.hasLayer(marker)) continue;
      L.circleMarker([event.latitude, event.longitude], {
        radius: markerRadius(event.magnitude) + 3.5,
        color: "#b45309",
        weight: 2,
        opacity: 0.95,
        fill: false,
        interactive: false,
      }).addTo(state.starLayer);
    }
  }

  function openStarredEvent(id) {
    const event = state.byId.get(id);
    if (!event) return;
    setSidebarOpen(false);
    const marker = state.markers.get(id);
    if (marker && !state.eventLayer.hasLayer(marker)) resetFilters();
    state.map.setView([event.latitude, event.longitude], Math.max(state.map.getZoom(), 12), { animate: false });
    openEventDialog(id);
  }

  function exportStars() {
    const payload = {
      format: "safod-explorer-starred",
      version: 1,
      exported_utc: new Date().toISOString(),
      events: state.stars,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "safod-starred-events.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  async function importStars() {
    const file = els.starImportFile.files?.[0];
    els.starImportFile.value = "";
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const events = data?.events && typeof data.events === "object" ? data.events : data;
      let added = 0;
      Object.entries(events || {}).forEach(([id, value]) => {
        if (!state.byId.has(id)) return;
        const note = typeof value?.note === "string" ? value.note.slice(0, 280) : "";
        if (!isStarred(id)) added += 1;
        state.stars[id] = { note: note || state.stars[id]?.note || "", added: value?.added || new Date().toISOString() };
      });
      saveStars();
      renderStarList();
      applyFilters();
      showNotice(`Imported ${added} new starred event${added === 1 ? "" : "s"}.`);
    } catch (error) {
      showNotice(`Could not read the starred-events file: ${error.message}`);
    }
  }

  async function copyEventLink() {
    const event = state.currentEvent;
    if (!event) return;
    const url = `${location.origin}${location.pathname}#event=${encodeURIComponent(event.event_id)}`;
    try {
      await navigator.clipboard.writeText(url);
      els.copyEventLink.textContent = "Link copied";
    } catch (_) {
      els.copyEventLink.textContent = "Copy failed";
    }
    setTimeout(() => { els.copyEventLink.textContent = "Copy link"; }, 1600);
  }

  // ---- Depth section ---------------------------------------------------------------
  // Uses the catalogue's SAFOD 2-D profile (CATALOG_NOTES.md, prepare_event):
  // origin at the wellhead, local east/north = R*dlon*cos(lat0), R*dlat with
  // R = 6371 km; along unit (E,N) = (0.61337375, 0.78979278) [N37.8°E, towards
  // the deepest down-leg], crossline unit = (-0.78979278, 0.61337375) [N52.2°W,
  // checked against the stored event values]. Events use their stored
  // source_section_x_m / source_crossline_m. "Along fault" plots crossline with
  // NW on the left; "Across fault" plots the profile coordinate, SW on the left.
  // Depth is catalogue depth below sea level. The section covers the current
  // map view and the events visible on the map.
  const PROFILE = {
    lat0: 35.9742039,
    lon0: -120.5521414,
    radius_m: 6371000,
    along: [0.61337375, 0.78979278],
    cross: [-0.78979278, 0.61337375],
  };
  // SAFOD: wellhead elevation 660.5 m (docs/safod/geometry_correction.md);
  // turnaround TVD 2549.54 m below the wellhead (safod_geometry.geojson).
  const SAFOD_WELLHEAD = { lat: 35.9741971, lon: -120.5521278, depth_km: -0.6605 };
  const SAFOD_TURN = { lat: 35.98207864, lon: -120.54450664, depth_km: (2549.5434912 - 660.5) / 1000 };

  function profileCoords(lat, lon) {
    const rad = Math.PI / 180;
    const east = (lon - PROFILE.lon0) * rad * PROFILE.radius_m * Math.cos(PROFILE.lat0 * rad);
    const north = (lat - PROFILE.lat0) * rad * PROFILE.radius_m;
    return {
      along: east * PROFILE.along[0] + north * PROFILE.along[1],
      cross: east * PROFILE.cross[0] + north * PROFILE.cross[1],
    };
  }

  // Section abscissa in km for the active view.
  function sectionX(coords) {
    return state.sectionView === "along" ? -coords.cross / 1000 : coords.along / 1000;
  }

  function eventSectionX(event) {
    const c = finite(event.source_section_x_m) && finite(event.source_crossline_m)
      ? { along: event.source_section_x_m, cross: event.source_crossline_m }
      : profileCoords(event.latitude, event.longitude);
    return sectionX(c);
  }

  function niceStep(span, target) {
    const raw = span / Math.max(target, 1);
    const pow = 10 ** Math.floor(Math.log10(raw));
    return [1, 2, 5, 10].map((m) => m * pow).find((v) => v >= raw) || 10 * pow;
  }

  function setSectionOpen(open) {
    state.sectionOpen = Boolean(open);
    els.sectionPanel.classList.toggle("hidden", !state.sectionOpen);
    els.toggleSection.classList.toggle("active", state.sectionOpen);
    els.toggleSection.setAttribute("aria-pressed", state.sectionOpen ? "true" : "false");
    setTimeout(() => {
      state.map.invalidateSize();
      renderSection();
    }, 0);
  }

  function setSectionView(view) {
    state.sectionView = view === "across" ? "across" : "along";
    els.sectionAlong.classList.toggle("active", state.sectionView === "along");
    els.sectionAcross.classList.toggle("active", state.sectionView === "across");
    els.sectionAlong.setAttribute("aria-pressed", String(state.sectionView === "along"));
    els.sectionAcross.setAttribute("aria-pressed", String(state.sectionView === "across"));
    renderSection();
  }

  function scheduleSection() {
    if (!state.sectionOpen || state.sectionFrame) return;
    const raf = window.requestAnimationFrame || ((cb) => setTimeout(cb, 16));
    state.sectionFrame = raf(() => {
      state.sectionFrame = 0;
      renderSection();
    });
  }

  function renderSection() {
    if (!state.sectionOpen || !state.map?.getBounds) return;
    const W = Math.max(240, els.sectionChart.clientWidth || 800);
    const H = Math.max(120, els.sectionChart.clientHeight || 190);
    const m = { left: 46, right: 14, top: 10, bottom: 24 };
    const pw = W - m.left - m.right;
    const ph = H - m.top - m.bottom;

    const b = state.map.getBounds();
    const corners = [b.getNorthWest(), b.getNorthEast(), b.getSouthWest(), b.getSouthEast()]
      .map((p) => sectionX(profileCoords(p.lat, p.lng)));
    const x0 = Math.min(...corners);
    const x1 = Math.max(...corners);
    if (!Number.isFinite(x0) || !(x1 > x0)) return;

    const depths = state.events.map((e) => e.depth_km).filter(finite);
    const zMin = -1;
    const zMax = Math.max(4, Math.ceil(Math.max(...depths, 0)));
    const sx = (x) => m.left + (pw * (x - x0)) / (x1 - x0);
    const sz = (z) => m.top + (ph * (z - zMin)) / (zMax - zMin);
    const exaggeration = (ph / (zMax - zMin)) / (pw / (x1 - x0));

    const parts = [];
    const xStep = niceStep(x1 - x0, Math.max(4, Math.floor(pw / 70)));
    for (let x = Math.ceil(x0 / xStep) * xStep; x <= x1 + 1e-9; x += xStep) {
      const px = sx(x).toFixed(1);
      parts.push(`<line class="grid" x1="${px}" x2="${px}" y1="${m.top}" y2="${m.top + ph}"></line>`);
      parts.push(`<text class="tick" x="${px}" y="${H - 7}" text-anchor="middle">${Number(x.toFixed(6))}</text>`);
    }
    const zStep = niceStep(zMax - zMin, 4);
    for (let z = 0; z <= zMax + 1e-9; z += zStep) {
      const py = sz(z).toFixed(1);
      parts.push(`<line class="grid" x1="${m.left}" x2="${m.left + pw}" y1="${py}" y2="${py}"></line>`);
      parts.push(`<text class="tick" x="${m.left - 6}" y="${(Number(py) + 3.5).toFixed(1)}" text-anchor="end">${Number(z.toFixed(6))}</text>`);
    }
    parts.push(`<line class="sea" x1="${m.left}" x2="${m.left + pw}" y1="${sz(0).toFixed(1)}" y2="${sz(0).toFixed(1)}"></line>`);
    parts.push(`<text class="axis-label" x="12" y="${(m.top + ph / 2).toFixed(1)}" transform="rotate(-90 12 ${(m.top + ph / 2).toFixed(1)})" text-anchor="middle">Depth b.s.l. [km]</text>`);

    // SAFOD wellhead -> turnaround, schematic straight line (only the end
    // depths are known on the site).
    const wx = sectionX(profileCoords(SAFOD_WELLHEAD.lat, SAFOD_WELLHEAD.lon));
    const tx = sectionX(profileCoords(SAFOD_TURN.lat, SAFOD_TURN.lon));
    if (wx >= x0 && wx <= x1) {
      parts.push(`<line class="safod" x1="${sx(wx).toFixed(1)}" y1="${sz(SAFOD_WELLHEAD.depth_km).toFixed(1)}" x2="${sx(tx).toFixed(1)}" y2="${sz(SAFOD_TURN.depth_km).toFixed(1)}"><title>SAFOD wellhead → turnaround (schematic)</title></line>`);
      parts.push(`<path class="safod-head" d="M${sx(wx).toFixed(1)},${(sz(SAFOD_WELLHEAD.depth_km) - 1).toFixed(1)} l-5,-8 h10 z"><title>SAFOD wellhead</title></path>`);
    }

    // Events visible on the map and inside its view.
    const engaged = timelineEngaged();
    const shown = [];
    for (const event of state.eventsByTime) {
      const marker = state.markers.get(event.event_id);
      if (!marker || !state.eventLayer.hasLayer(marker) || !finite(event.depth_km)) continue;
      if (!b.contains([event.latitude, event.longitude])) continue;
      shown.push(event);
    }
    const cls = (event) => (engaged ? timelineAgeClass(event) : "normal");
    shown.sort((a, c) => (cls(a) === "recent") - (cls(c) === "recent"));
    for (const event of shown) {
      const x = eventSectionX(event);
      const style = markerStyle(event, cls(event));
      const r = Math.max(2.5, style.radius * 0.72);
      const ring = isStarred(event.event_id)
        ? `<circle class="star-ring" cx="${sx(x).toFixed(1)}" cy="${sz(event.depth_km).toFixed(1)}" r="${(r + 3).toFixed(1)}"></circle>`
        : "";
      parts.push(ring +
        `<circle class="ev" data-event-id="${escapeHtml(event.event_id)}" cx="${sx(x).toFixed(1)}" cy="${sz(event.depth_km).toFixed(1)}" r="${r.toFixed(1)}" ` +
        `fill="${style.fillColor}" fill-opacity="${style.fillOpacity}" stroke="${style.color}" stroke-opacity="${style.opacity}" stroke-width="${Math.min(style.weight, 1.6)}"></circle>`);
    }

    els.sectionSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    els.sectionSvg.setAttribute("width", String(W));
    els.sectionSvg.setAttribute("height", String(H));
    els.sectionSvg.innerHTML =
      `<rect class="plot-bg" x="${m.left}" y="${m.top}" width="${pw}" height="${ph}"></rect>` + parts.join("");

    const ends = state.sectionView === "along" ? ["NW", "SE"] : ["SW", "NE"];
    const axis = state.sectionView === "along" ? "N52°W crossline" : "N38°E SAFOD profile";
    els.sectionInfo.innerHTML =
      `<span>${ends[0]} ← km along ${escapeHtml(axis)} from the wellhead → ${ends[1]}</span>` +
      `<span>${shown.length} event${shown.length === 1 ? "" : "s"} in view · vertical exaggeration ×${exaggeration.toFixed(exaggeration < 10 ? 1 : 0)}</span>`;
  }

  function sectionHover(e) {
    const id = e.target?.dataset?.eventId;
    if (!id) {
      sectionLeave();
      return;
    }
    const event = state.byId.get(id);
    const rect = els.sectionChart.getBoundingClientRect?.();
    if (!event || !rect) return;
    els.sectionTooltip.innerHTML =
      `<strong>${escapeHtml(fmtMagnitude(event))}</strong> · ${escapeHtml(fmtNumber(event.depth_km, 1, " km"))}` +
      `<span>${escapeHtml(event.event_id)} · ${escapeHtml(dateToken(event.origin_time_utc))}</span>`;
    els.sectionTooltip.style.left = `${Math.max(70, Math.min(rect.width - 70, e.clientX - rect.left))}px`;
    els.sectionTooltip.style.top = `${e.clientY - rect.top}px`;
    els.sectionTooltip.classList.remove("hidden");
    setHighlight(event);
  }

  function sectionLeave() {
    els.sectionTooltip.classList.add("hidden");
    setHighlight(state.currentEvent && els.dialog.open ? state.currentEvent : null);
  }

  // ---- Extra map buttons: back to SAFOD, fullscreen ---------------------------
  const ICON_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/></svg>';
  const ICON_HOME = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4"/></svg>';
  const ICON_EXPAND = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  const ICON_COLLAPSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';

  function initMapButtons() {
    const Buttons = L.Control.extend({
      options: { position: "topleft" },
      onAdd() {
        const bar = L.DomUtil.create("div", "leaflet-bar map-extra-buttons");
        const make = (title, icon, onClick) => {
          const a = L.DomUtil.create("a", "map-extra-button", bar);
          a.href = "#";
          a.title = title;
          a.setAttribute("role", "button");
          a.setAttribute("aria-label", title);
          a.innerHTML = icon;
          L.DomEvent.on(a, "click", (e) => {
            L.DomEvent.preventDefault(e);
            onClick();
          });
          return a;
        };
        make("Back to SAFOD", ICON_HOME, goHome);
        state.fullscreenButton = make("Fullscreen map", ICON_EXPAND, toggleFullscreen);
        L.DomEvent.disableClickPropagation(bar);
        return bar;
      },
    });
    new Buttons().addTo(state.map);
    document.addEventListener?.("fullscreenchange", onFullscreenChange);
    document.addEventListener?.("webkitfullscreenchange", onFullscreenChange);
  }

  function goHome() {
    state.map.flyTo(state.config.map_center, state.config.map_default_zoom, { duration: 0.8 });
  }

  function nativeFullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || null;
  }

  // Native fullscreen of the map + timeline; iPhone Safari has no element
  // fullscreen, so there a fixed-position "pseudo" fullscreen is used.
  function toggleFullscreen() {
    const body = document.body;
    if (nativeFullscreenElement()) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return;
    }
    if (body.classList.contains("pseudo-fullscreen")) {
      body.classList.remove("pseudo-fullscreen");
      onFullscreenChange();
      return;
    }
    const shell = els.mapShell;
    const request = shell.requestFullscreen || shell.webkitRequestFullscreen;
    const pseudo = () => {
      body.classList.add("pseudo-fullscreen");
      onFullscreenChange();
    };
    if (!request) {
      pseudo();
      return;
    }
    try {
      Promise.resolve(request.call(shell)).catch(pseudo);
    } catch (_) {
      pseudo();
    }
  }

  function onFullscreenChange() {
    const on = Boolean(nativeFullscreenElement()) ||
      document.body.classList.contains("pseudo-fullscreen");
    const button = state.fullscreenButton;
    if (button) {
      button.innerHTML = on ? ICON_COLLAPSE : ICON_EXPAND;
      button.title = on ? "Exit fullscreen" : "Fullscreen map";
      button.setAttribute("aria-label", button.title);
    }
    setTimeout(() => {
      state.map.invalidateSize();
      renderTimeline();
    }, 150);
  }

  // ---- Timeline ---------------------------------------------------------------
  // A playhead t over the catalogue span. Cumulative mode shows events with
  // origin time <= t; window mode shows (t - window, t]. With the playhead at
  // the end in cumulative mode and playback stopped the timeline is inert, so
  // the map shows exactly what the other filters select. The histogram counts
  // events passing the other filters, binned by UTC week (by UTC day for spans
  // under 120 days); the slider and the bars share one x-scale.
  const TIMELINE_STEP_MS = 60000;
  const TIMELINE_PAD_PX = 6; // = half the slider thumb width in style.css
  const TIMELINE_HEIGHT_PX = 26;

  function initTimeline() {
    const times = state.eventsByTime.map(eventTimeMs);
    if (!times.length) {
      els.timeline.classList.add("hidden");
      return;
    }
    const tMin = times[0];
    const tMax = times[times.length - 1];
    const first = new Date(tMin);
    const binStart = Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), first.getUTCDate());
    const binMs = tMax - tMin > 120 * MS_PER_DAY ? 7 * MS_PER_DAY : MS_PER_DAY;
    const nBins = Math.max(1, Math.floor((tMax - binStart) / binMs) + 1);
    state.timeline = {
      tMin,
      tMax,
      t: tMax,
      windowDays: 0,
      speedDays: Number(els.timelineSpeed.value) || 7,
      playing: false,
      raf: 0,
      lastTs: 0,
      binStart,
      binMs,
      nBins,
      counts: new Array(nBins).fill(0),
    };
    const steps = Math.max(1, Math.ceil((tMax - tMin) / TIMELINE_STEP_MS));
    els.timelineSlider.min = "0";
    els.timelineSlider.max = String(steps);
    els.timelineSlider.value = String(steps);
    els.timelineHistogram.setAttribute(
      "aria-label",
      `Number of visible events per ${binMs > MS_PER_DAY ? "week" : "day"}`
    );
    els.timelineAxis.innerHTML = monthTicks(tMin, tMax)
      .map(({ t, label }) =>
        `<span style="left:calc(${TIMELINE_PAD_PX}px + (100% - ${2 * TIMELINE_PAD_PX}px) * ${t.toFixed(4)})">${escapeHtml(label)}</span>`
      )
      .join("");
  }

  function timelineEngaged() {
    const tl = state.timeline;
    return Boolean(tl && (tl.playing || tl.t < tl.tMax - TIMELINE_STEP_MS || tl.windowDays > 0));
  }

  function timelineMatches(event) {
    if (!timelineEngaged()) return true;
    const tl = state.timeline;
    const ms = eventTimeMs(event);
    if (!Number.isFinite(ms) || ms > tl.t) return false;
    return !(tl.windowDays > 0 && ms <= tl.t - tl.windowDays * MS_PER_DAY);
  }

  function timelineAgeClass(event) {
    const tl = state.timeline;
    const age = tl.t - eventTimeMs(event);
    const recentMs = Math.max(2, tl.speedDays / 2) * MS_PER_DAY;
    return age < recentMs ? "recent" : "old";
  }

  function timelineBin(ms) {
    const tl = state.timeline;
    if (!tl || !Number.isFinite(ms)) return -1;
    const i = Math.floor((ms - tl.binStart) / tl.binMs);
    return i >= 0 && i < tl.nBins ? i : -1;
  }

  function fmtDay(ms) {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
    }).format(new Date(ms));
  }

  function timelineX(ms, width) {
    const tl = state.timeline;
    const f = (ms - tl.tMin) / Math.max(tl.tMax - tl.tMin, 1);
    return TIMELINE_PAD_PX + (width - 2 * TIMELINE_PAD_PX) * Math.max(0, Math.min(1, f));
  }

  function renderTimeline() {
    const tl = state.timeline;
    if (!tl) return;
    const engaged = timelineEngaged();
    const width = Math.max(120, els.timelineChart.clientWidth || 600);
    const H = TIMELINE_HEIGHT_PX;
    const base = H - 1;
    const maxCount = Math.max(1, ...tl.counts);
    const lo = tl.windowDays > 0 ? tl.t - tl.windowDays * MS_PER_DAY : -Infinity;

    const bars = [];
    for (let i = 0; i < tl.nBins; i += 1) {
      const n = tl.counts[i];
      if (!n) continue;
      const start = tl.binStart + i * tl.binMs;
      const end = start + tl.binMs;
      const x0 = timelineX(Math.max(start, tl.tMin), width);
      const x1 = timelineX(Math.min(end, tl.tMax), width);
      const slot = Math.max(1, x1 - x0);
      const w = Math.max(1, Math.min(24, slot - 2));
      const x = x0 + (slot - w) / 2;
      const h = Math.max(2, (H - 3) * (n / maxCount));
      const top = base - h;
      const r = Math.min(3, w / 2, h);
      const active = !engaged || (start <= tl.t && end > lo);
      bars.push(
        `<path class="${active ? "bar active" : "bar"}" d="M${x.toFixed(1)},${base} ` +
        `V${(top + r).toFixed(1)} Q${x.toFixed(1)},${top.toFixed(1)} ${(x + r).toFixed(1)},${top.toFixed(1)} ` +
        `H${(x + w - r).toFixed(1)} Q${(x + w).toFixed(1)},${top.toFixed(1)} ${(x + w).toFixed(1)},${(top + r).toFixed(1)} ` +
        `V${base} Z"></path>`
      );
    }
    let overlay = "";
    if (engaged) {
      const xt = timelineX(tl.t, width);
      if (tl.windowDays > 0) {
        const xl = timelineX(Math.max(lo, tl.tMin), width);
        overlay += `<rect class="window" x="${xl.toFixed(1)}" y="0" width="${Math.max(0, xt - xl).toFixed(1)}" height="${H}"></rect>`;
      }
      overlay += `<line class="playhead" x1="${xt.toFixed(1)}" x2="${xt.toFixed(1)}" y1="0" y2="${H}"></line>`;
    }
    els.timelineHistogram.setAttribute("viewBox", `0 0 ${width} ${H}`);
    els.timelineHistogram.setAttribute("width", String(width));
    els.timelineHistogram.setAttribute("height", String(H));
    els.timelineHistogram.innerHTML =
      `<line class="baseline" x1="0" x2="${width}" y1="${base + 0.5}" y2="${base + 0.5}"></line>` +
      overlay + bars.join("");

    // Readout
    const visible = state.visibleCount ?? 0;
    if (!engaged) {
      els.timelineDate.textContent = "All dates";
      els.timelineCount.textContent =
        `${visible} event${visible === 1 ? "" : "s"} · ${fmtDay(tl.tMin)} – ${fmtDay(tl.tMax)}`;
    } else {
      els.timelineDate.textContent = fmtDay(tl.t);
      els.timelineCount.textContent = tl.windowDays > 0
        ? `${visible} event${visible === 1 ? "" : "s"} in the previous ${tl.windowDays} days`
        : `${visible} event${visible === 1 ? "" : "s"} up to this date`;
    }
    els.timelineReset.classList.toggle("hidden", !engaged || tl.playing);
    els.timeline.classList.toggle("playing", tl.playing);
    els.timelinePlay.setAttribute("aria-label", tl.playing ? "Pause timeline" : "Play timeline");
  }

  function showTimelineTooltip(e) {
    const tl = state.timeline;
    if (!tl || typeof els.timelineChart.getBoundingClientRect !== "function") return;
    const rect = els.timelineChart.getBoundingClientRect();
    const width = rect.width || 600;
    const x = e.clientX - rect.left;
    const f = (x - TIMELINE_PAD_PX) / Math.max(width - 2 * TIMELINE_PAD_PX, 1);
    if (f < 0 || f > 1) {
      els.timelineTooltip.classList.add("hidden");
      return;
    }
    const ms = tl.tMin + f * (tl.tMax - tl.tMin);
    const bin = timelineBin(ms);
    if (bin < 0) return;
    const start = tl.binStart + bin * tl.binMs;
    const n = tl.counts[bin];
    const period = tl.binMs > MS_PER_DAY ? `Week of ${fmtDay(start)}` : fmtDay(start);
    els.timelineTooltip.innerHTML =
      `<strong>${n}</strong> event${n === 1 ? "" : "s"}<span>${escapeHtml(period)}</span>`;
    const clamped = Math.max(60, Math.min(width - 60, x));
    els.timelineTooltip.style.left = `${clamped}px`;
    els.timelineTooltip.classList.remove("hidden");
  }

  function syncTimeline() {
    const tl = state.timeline;
    if (!tl) return;
    const steps = Number(els.timelineSlider.max);
    els.timelineSlider.value = String(
      tl.t >= tl.tMax ? steps : Math.round((tl.t - tl.tMin) / TIMELINE_STEP_MS)
    );
    applyFilters();
  }

  function toggleTimelinePlay() {
    const tl = state.timeline;
    if (!tl) return;
    if (tl.playing) {
      pauseTimeline();
      syncTimeline();
      return;
    }
    if (tl.t >= tl.tMax - TIMELINE_STEP_MS) tl.t = tl.tMin;
    tl.playing = true;
    tl.lastTs = 0;
    syncTimeline();
    tl.raf = window.requestAnimationFrame(timelineFrame);
  }

  function pauseTimeline() {
    const tl = state.timeline;
    if (!tl || !tl.playing) return;
    tl.playing = false;
    if (tl.raf) window.cancelAnimationFrame?.(tl.raf);
    tl.raf = 0;
  }

  function timelineFrame(ts) {
    const tl = state.timeline;
    if (!tl || !tl.playing) return;
    // Cap the step so a background tab does not jump months on return.
    const dt = tl.lastTs ? Math.min(0.1, (ts - tl.lastTs) / 1000) : 0;
    tl.lastTs = ts;
    tl.t = Math.min(tl.tMax, tl.t + dt * tl.speedDays * MS_PER_DAY);
    if (tl.t >= tl.tMax) {
      pauseTimeline();
      syncTimeline();
      return;
    }
    syncTimeline();
    tl.raf = window.requestAnimationFrame(timelineFrame);
  }

  // The strip folds to a thin edge (grip on its top border). Folding resets
  // the timeline to "all dates", so a hidden control never hides events.
  const TIMELINE_COLLAPSED_KEY = "safod-explorer-timeline-collapsed";

  function setTimelineCollapsed(collapsed, remember = true) {
    els.timeline.classList.toggle("collapsed", collapsed);
    const label = collapsed ? "Show timeline" : "Hide timeline";
    els.timelineGrip.setAttribute("aria-expanded", collapsed ? "false" : "true");
    els.timelineGrip.setAttribute("aria-label", label);
    els.timelineGrip.title = label;
    if (collapsed && timelineEngaged()) resetTimeline(true);
    if (remember) writePreference(TIMELINE_COLLAPSED_KEY, collapsed ? "1" : "0");
    setTimeout(() => {
      state.map?.invalidateSize?.();
      renderTimeline();
    }, 0);
  }

  function resetTimeline(apply) {
    const tl = state.timeline;
    if (!tl) return;
    pauseTimeline();
    tl.t = tl.tMax;
    tl.windowDays = 0;
    els.timelineWindow.value = "0";
    if (apply) syncTimeline();
    else els.timelineSlider.value = els.timelineSlider.max;
  }

  function initCursorReadout() {
    const Readout = L.Control.extend({
      options: { position: "bottomright" },
      onAdd() {
        const div = L.DomUtil.create("div", "cursor-readout hidden");
        div.setAttribute("aria-hidden", "true");
        return div;
      },
    });
    const control = new Readout().addTo(state.map);
    const div = control.getContainer();
    state.map.on("mousemove", (e) => {
      div.textContent = `${e.latlng.lat.toFixed(5)}°, ${e.latlng.lng.toFixed(5)}°`;
      div.classList.remove("hidden");
    });
    state.map.on("mouseout", () => div.classList.add("hidden"));
  }

  // ---- Legend ---------------------------------------------------------------
  // Built from the same functions that colour the markers, so the legend
  // cannot drift from the map.
  function initLegend() {
    const select = els.colorModeSelect;
    COLOR_MODES.forEach((mode) => {
      const option = document.createElement("option");
      option.value = mode.key;
      option.textContent = mode.label;
      select.appendChild(option);
    });

    const saved = readPreference(COLOR_MODE_STORAGE_KEY);
    state.colorMode = COLOR_MODES.some((m) => m.key === saved) ? saved : DEFAULT_COLOR_MODE;
    select.value = state.colorMode;
    select.addEventListener("change", () => setColorMode(select.value));

    state.legendColorEl = els.legendColor;
    state.legendMagnitudeEl = els.legendMagnitude;
    renderColorLegend();
    renderMagnitudeLegend();
  }

  function rampLegendHtml(title, unit, stops, ticks, reversed) {
    const shownStops = reversed ? [...stops].reverse() : stops;
    const tickHtml = ticks
      .map(({ t, label }) => {
        const pos = 100 * (reversed ? 1 - t : t);
        return `<span class="legend-tick" style="left:${pos.toFixed(1)}%">${escapeHtml(label)}</span>`;
      })
      .join("");
    return `
      <div class="legend-title">${escapeHtml(title)}${unit ? ` <span class="legend-unit">(${escapeHtml(unit)})</span>` : ""}</div>
      <div class="legend-ramp" style="background:${rampGradientCss(shownStops)}"></div>
      <div class="legend-ticks">${tickHtml}</div>
    `;
  }

  function renderColorLegend() {
    const el = state.legendColorEl;
    if (!el) return;
    const mode = state.colorMode;
    const scales = state.colorScales;
    el.title = "";

    if (mode === "geometry") {
      const counts = new Map();
      state.events.forEach((e) => {
        const key = geometryClassInfo(e)?.key || "other";
        counts.set(key, (counts.get(key) || 0) + 1);
      });
      const rows = [...GEOMETRY_CLASSES].reverse().map((c) => `
        <span class="legend-swatch" style="background:${c.color};opacity:${c.fillOpacity}"></span>
        <span>${escapeHtml(c.key)}</span>
        <span class="legend-count">${counts.get(c.key) || 0}</span>
      `);
      if (counts.get("other")) {
        rows.push(`
          <span class="legend-swatch" style="background:${MISSING_COLOR}"></span>
          <span>unclassified</span>
          <span class="legend-count">${counts.get("other")}</span>
        `);
      }
      el.innerHTML = `
        <div class="legend-title">2-D geometry class</div>
        <div class="legend-categories">${rows.join("")}</div>
        <div class="legend-note">good and borderline are drawn on top</div>
      `;
      return;
    }

    if (mode === "time") {
      const { tMin, tMax } = scales.time;
      el.innerHTML = rampLegendHtml(
        "Origin time", "UTC", VIRIDIS_STOPS, monthTicks(tMin, tMax), false
      ) + `<div class="legend-note">${dateToken(new Date(tMin).toISOString())} — ${dateToken(new Date(tMax).toISOString())}</div>`;
      return;
    }

    if (mode === "distance") {
      const { dMin, dMax } = scales.distance;
      el.innerHTML = rampLegendHtml(
        "Hypocenter–cable distance", "km, log scale", VIRIDIS_STOPS,
        distanceTicks(dMin, dMax), true
      ) + `<div class="legend-note">range ${dMin.toFixed(2)}–${dMax.toFixed(1)} km</div>`;
      return;
    }

    const { maxDepth } = scales.depth;
    el.innerHTML = rampLegendHtml(
      "Catalog depth", "km b.s.l.", DEPTH_STOPS, niceDepthTicks(maxDepth), false
    );
    el.title = "Events above sea level share the ≤0 colour.";
  }

  function renderMagnitudeLegend() {
    const el = state.legendMagnitudeEl;
    if (!el) return;
    const mags = state.events.map((e) => e.magnitude).filter(finite);
    if (!mags.length) {
      el.innerHTML = "";
      return;
    }
    const lo = Math.floor(Math.min(...mags));
    const hi = Math.floor(Math.max(...mags));
    const steps = [];
    for (let m = lo; m <= hi; m += 1) steps.push(m);
    if (steps.length === 1) steps.push(lo + 1);

    // Same radius function and same 1.2 px outline as the markers, at 1:1 px.
    const pad = 2;
    const radii = steps.map(markerRadius);
    const height = 2 * Math.max(...radii) + 2 * pad;
    let x = pad;
    const circles = steps.map((m, i) => {
      const r = radii[i];
      const cx = x + r;
      x += 2 * r + 16;
      return `
        <circle cx="${cx}" cy="${height / 2}" r="${r}" fill="#64748b" stroke="#fff" stroke-width="1.2"></circle>
        <text x="${cx}" y="${height + 12}" text-anchor="middle">M${m}</text>
      `;
    }).join("");

    const types = new Map();
    state.events.forEach((e) => {
      if (e.magnitude_type) types.set(e.magnitude_type, (types.get(e.magnitude_type) || 0) + 1);
    });
    const typeText = [...types.entries()]
      .sort((a, b) => b[1] - a[1])
      .map(([t, n]) => `${t} ${n}`)
      .join(" · ");

    el.innerHTML = `
      <div class="legend-title">Magnitude</div>
      <svg class="legend-mag-svg" width="${x - 16 + pad}" height="${height + 16}" role="img"
           aria-label="Marker size for magnitudes ${steps.join(", ")}">${circles}</svg>
    `;
    el.title = typeText ? `Catalog magnitude types: ${typeText}` : "";
  }

  function setColorMode(mode) {
    if (!COLOR_MODES.some((m) => m.key === mode)) return;
    state.colorMode = mode;
    writePreference(COLOR_MODE_STORAGE_KEY, mode);
    for (const event of state.events) {
      const marker = state.markers.get(event.event_id);
      marker?.setStyle(markerStyle(event, marker._ageClass || "normal"));
    }
    renderColorLegend();
    raisePriorityMarkers();
  }

  // In geometry mode the 4 good / 17 borderline events must not hide under
  // the ~400 poor ones. Canvas draws in insertion order, so re-raise them
  // whenever the filter re-adds markers.
  function raisePriorityMarkers() {
    if (state.colorMode !== "geometry") return;
    for (const cls of ["borderline", "good"]) {
      for (const event of state.events) {
        if (event.geometry_2d_class !== cls) continue;
        const marker = state.markers.get(event.event_id);
        if (marker && state.eventLayer.hasLayer(marker)) marker.bringToFront();
      }
    }
  }

  // The map legend starts folded on narrow screens, where it would cover
  // much of the map; it is a <details> element, so no further code is needed.
  function initMapLegend() {
    const legend = document.getElementById("mapLegend");
    if (!legend || typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(max-width: 900px)").matches) legend.open = false;
  }

  function initMap() {
    state.map = L.map("map", {
      preferCanvas: true,
      zoomControl: true,
    }).setView(
      state.config.map_center,
      state.config.map_default_zoom
    );

    // No "Leaflet" prefix (with its flag) in the attribution line; the
    // basemap and data credits that the tile providers require stay.
    state.map.attributionControl.setPrefix(false);
    initBasemaps();
    initMapLegend();
    initMapButtons();
    // Bottom right: the legend card occupies the bottom-left corner.
    L.control.scale({ imperial: false, maxWidth: 140, position: "bottomright" }).addTo(state.map);
    initCursorReadout();

    state.eventLayer = L.layerGroup().addTo(state.map);
    state.focalLayer = L.layerGroup().addTo(state.map);
    state.measureLayer = L.layerGroup().addTo(state.map);
    state.starLayer = L.layerGroup().addTo(state.map);
    state.highlightLayer = L.layerGroup().addTo(state.map);
    state.map.on("moveend", scheduleSection);
    state.map.on("click", handleMeasureMapClick);
    state.map.on("click", () => {
      if (!state.measureActive && !els.dialog.open) setHighlight(null);
    });

    state.map.on("popupopen", (popupEvent) => {
      const root = popupEvent.popup.getElement();
      if (!root) return;
      root.querySelectorAll(".js-view-das").forEach((button) => {
        button.addEventListener("click", () => {
          openEventDialog(button.dataset.eventId);
        });
      });
      root.querySelectorAll(".js-star").forEach((button) => {
        const id = button.dataset.eventId;
        const paint = () => {
          const on = isStarred(id);
          button.classList.toggle("is-starred", on);
          button.setAttribute("aria-pressed", on ? "true" : "false");
          button.title = on ? "Remove star" : "Star this event";
          button.setAttribute("aria-label", button.title);
        };
        paint();
        button.addEventListener("click", () => {
          toggleStar(id);
          paint();
        });
      });
    });
  }

  function formatMapDistance(metres) {
    if (!Number.isFinite(metres)) return "—";
    if (metres < 1000) return `${metres.toFixed(0)} m`;
    return `${(metres / 1000).toFixed(metres < 10000 ? 2 : 1)} km`;
  }

  function clearMeasurement() {
    state.measureLayer?.clearLayers();
    state.measureStart = null;
    els.clearMeasurement.classList.add("hidden");
    els.measureStatus.classList.add("hidden");
    els.measureStatus.textContent = "";
  }

  function eventMarkerTooltipHtml(event) {
    return `${escapeHtml(event.event_id)} · ${escapeHtml(fmtMagnitude(event))} · ${fmtNumber(event.depth_km, 1, " km")}<br>` +
      escapeHtml(fmtTime(event.origin_time_utc));
  }

  function bindEventMarkerInfo(marker, event) {
    if (!marker.getTooltip()) {
      marker.bindTooltip(eventMarkerTooltipHtml(event), {
        direction: "top",
        opacity: 0.92,
      });
    }
    if (!marker.getPopup()) {
      marker.bindPopup(popupHtml(event));
    }
  }

  function focalMarkerTooltipHtml(event, mechanism) {
    return `${escapeHtml(event.event_id)} · ${escapeHtml(fmtMagnitude(event))}<br>` +
      `${escapeHtml(fmtTime(event.origin_time_utc))}<br>` +
      `NP1 ${escapeHtml(fmtNodalPlane(mechanism.np1))}`;
  }

  function bindFocalMarkerInfo(marker, event, mechanism) {
    if (!marker.getTooltip()) {
      marker.bindTooltip(focalMarkerTooltipHtml(event, mechanism), {
        direction: "top",
        opacity: 0.94,
      });
    }
    if (!marker.getPopup()) marker.bindPopup(popupHtml(event));
  }

  function setEventMarkerInfoEnabled(enabled) {
    for (const [eventId, marker] of state.markers.entries()) {
      const event = state.byId.get(eventId);
      if (!event) continue;
      if (enabled) {
        bindEventMarkerInfo(marker, event);
      } else {
        marker.closeTooltip();
        marker.closePopup();
        marker.unbindTooltip();
        marker.unbindPopup();
      }
    }
  }

  function setFocalMarkerInfoEnabled(enabled) {
    for (const [eventId, marker] of state.focalMarkers.entries()) {
      const event = state.byId.get(eventId);
      const mechanism = state.focalMechanisms[eventId];
      if (!event || !mechanism) continue;
      if (enabled) {
        bindFocalMarkerInfo(marker, event, mechanism);
      } else {
        marker.closeTooltip();
        marker.closePopup();
        marker.unbindTooltip();
        marker.unbindPopup();
      }
    }
  }

  function setMeasureMode(active) {
    state.measureActive = Boolean(active);
    els.measureDistance.classList.toggle("active", state.measureActive);
    els.measureDistance.textContent = state.measureActive
      ? "Cancel"
      : "Measure";

    if (state.measureActive) {
      clearMeasurement();
      state.map.closePopup();
      setEventMarkerInfoEnabled(false);
      setFocalMarkerInfoEnabled(false);
      els.measureStatus.textContent = "Click the first map point";
      els.measureStatus.classList.remove("hidden");
      state.map.getContainer().classList.add("measure-mode");
    } else {
      setEventMarkerInfoEnabled(true);
      setFocalMarkerInfoEnabled(true);
      state.map.getContainer().classList.remove("measure-mode");
      if (!state.measureStart && state.measureLayer?.getLayers().length === 0) {
        els.measureStatus.classList.add("hidden");
      }
    }
  }

  function handleMeasureMapClick(mapEvent) {
    if (!state.measureActive) return;

    const point = mapEvent.latlng;
    if (!state.measureStart) {
      state.measureStart = point;
      L.circleMarker(point, {
        radius: 5,
        weight: 2,
        color: "#111827",
        fillColor: "#ffffff",
        fillOpacity: 1,
        interactive: false,
      }).addTo(state.measureLayer);
      els.measureStatus.textContent = "Click the second map point";
      return;
    }

    const start = state.measureStart;
    const metres = start.distanceTo(point);
    L.circleMarker(point, {
      radius: 5,
      weight: 2,
      color: "#111827",
      fillColor: "#ffffff",
      fillOpacity: 1,
    }).addTo(state.measureLayer);

    L.polyline([start, point], {
      color: "#111827",
      weight: 2.5,
      dashArray: "6 5",
      interactive: false,
    })
      .bindTooltip(`Surface distance: ${formatMapDistance(metres)}`, {
        permanent: true,
        direction: "center",
        className: "measure-tooltip",
      })
      .addTo(state.measureLayer);

    state.measureStart = null;
    setMeasureMode(false);
    els.measureStatus.textContent = `Surface distance: ${formatMapDistance(metres)}`;
    els.measureStatus.classList.remove("hidden");
    els.clearMeasurement.classList.remove("hidden");
  }

  function drawEvents() {
    for (const event of state.events) {
      const marker = L.circleMarker([event.latitude, event.longitude], markerStyle(event));
      marker._ageClass = "normal";

      bindEventMarkerInfo(marker, event);
      state.markers.set(event.event_id, marker);
    }

    applyFilters();
  }

  function drawFocalMechanisms() {
    state.focalMarkers.clear();
    state.focalLayer.clearLayers();

    for (const event of state.events) {
      const mechanism = focalMechanismFor(event);
      if (!mechanism) continue;
      const icon = focalMechanismIcon(mechanism);
      if (!icon) continue;

      const marker = L.marker([event.latitude, event.longitude], {
        icon,
        keyboard: false,
        riseOnHover: true,
        zIndexOffset: 500,
      });
      bindFocalMarkerInfo(marker, event, mechanism);
      state.focalMarkers.set(event.event_id, marker);
    }

    const count = state.focalMarkers.size;
    els.toggleFocalMechanisms.classList.toggle("hidden", count === 0);
    els.toggleFocalMechanisms.innerHTML = `Focal mechanisms <span class="tool-count">${count}</span>`;
    els.toggleFocalMechanisms.setAttribute("aria-pressed", "false");
    applyFilters();
  }

  function setFocalMechanismsVisible(visible) {
    state.showFocalMechanisms = Boolean(visible);
    const count = state.focalMarkers.size;
    els.toggleFocalMechanisms.classList.toggle("active", state.showFocalMechanisms);
    els.toggleFocalMechanisms.setAttribute(
      "aria-pressed",
      state.showFocalMechanisms ? "true" : "false"
    );
    els.toggleFocalMechanisms.innerHTML = `Focal mechanisms <span class="tool-count">${count}</span>`;
    els.toggleFocalMechanisms.title = state.showFocalMechanisms
      ? "Hide focal mechanisms" : "Show focal mechanisms";
    applyFilters();
  }

  async function drawSafodGeometry() {
    try {
      const geojson = await fetchJson("data/safod_geometry.geojson");
      L.geoJSON(geojson, {
        style: (feature) => {
          const section = feature?.properties?.section || "";
          if (section === "Surface Spool") {
            return { color: "#6b7280", weight: 2, opacity: 0.65, dashArray: "5 4" };
          }
          if (section === "Up-leg") {
            return { color: "#111827", weight: 3, opacity: 0.9 };
          }
          return { color: "#334155", weight: 3, opacity: 0.95 };
        },
        pointToLayer: (feature, latlng) => {
          const kind = feature?.properties?.kind;
          const radius = kind === "wellhead" ? 8 : 5;
          return L.circleMarker(latlng, {
            radius,
            color: "#111827",
            weight: 2,
            fillColor: kind === "wellhead" ? "#ffffff" : "#111827",
            fillOpacity: 1,
          });
        },
        onEachFeature: (feature, layer) => {
          const name = feature?.properties?.name;
          if (feature?.properties?.kind === "wellhead") {
            // Permanent label so the borehole is easy to find at any zoom.
            layer.bindTooltip("SAFOD", {
              permanent: true, direction: "right", offset: [8, 0], className: "safod-label",
            });
            if (name) layer.on("mouseover", () => layer.setTooltipContent(escapeHtml(name)));
            layer.on("mouseout", () => layer.setTooltipContent("SAFOD"));
          } else if (name) {
            layer.bindTooltip(escapeHtml(name));
          }
        },
      }).addTo(state.map);
    } catch (error) {
      showNotice(`SAFOD geometry could not be loaded: ${error.message}`);
    }
  }

  function filterSanAndreas(geojson) {
    return {
      type: "FeatureCollection",
      features: (geojson.features || []).filter((feature) => {
        const name = String(feature?.properties?.fault_name || "");
        return name.toLowerCase().includes("san andreas");
      }),
    };
  }

  function addFaultLayer(geojson) {
    const filtered = filterSanAndreas(geojson);
    if (!filtered.features.length) {
      throw new Error("No San Andreas Fault features found.");
    }

    L.geoJSON(filtered, {
      style: {
        color: "#c62828",
        weight: 2.5,
        opacity: 0.85,
      },
      onEachFeature: (feature, layer) => {
        const p = feature.properties || {};
        const label = [p.fault_name, p.section_name].filter(Boolean).join(" — ");
        if (label) layer.bindTooltip(escapeHtml(label), { sticky: true });
      },
    }).addTo(state.map);
  }

  async function drawFault() {
    try {
      const local = await fetchJson("data/san_andreas_fault.geojson");
      addFaultLayer(local);
      return;
    } catch (_) {
      // Expected for a fresh checkout before prepare_fault_geometry has run.
    }

    try {
      const response = await fetch(state.config.fault_remote_query_url);
      if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}`);
      }
      const remote = await response.json();
      addFaultLayer(remote);
      showNotice(
        "San Andreas Fault is being loaded live from the USGS. " +
        "Run prepare_fault_geometry.py to cache it locally."
      );
    } catch (error) {
      showNotice(`San Andreas Fault layer unavailable: ${error.message}`);
    }
  }

  function showNotice(message) {
    els.mapNotice.textContent = message;
    els.mapNotice.classList.remove("hidden");
  }

  function applyFilters() {
    updateRangeLabels();

    const tl = state.timeline;
    const engaged = timelineEngaged();
    if (tl) tl.counts.fill(0);

    let visible = 0;
    for (const event of state.events) {
      const marker = state.markers.get(event.event_id);
      if (!marker) continue;
      const passesBase = baseMatches(event);
      if (passesBase && tl) {
        const bin = timelineBin(eventTimeMs(event));
        if (bin >= 0) tl.counts[bin] += 1;
      }
      const show = passesBase && timelineMatches(event);
      const has = state.eventLayer.hasLayer(marker);
      if (show && !has) state.eventLayer.addLayer(marker);
      if (!show && has) state.eventLayer.removeLayer(marker);

      if (show) {
        const ageClass = engaged ? timelineAgeClass(event) : "normal";
        if (marker._ageClass !== ageClass) {
          marker._ageClass = ageClass;
          marker.setStyle(markerStyle(event, ageClass));
          if (ageClass === "recent") marker.bringToFront();
        }
      }

      const focalMarker = state.focalMarkers.get(event.event_id);
      if (focalMarker) {
        const showFocal = show && state.showFocalMechanisms;
        const focalHas = state.focalLayer.hasLayer(focalMarker);
        if (showFocal && !focalHas) state.focalLayer.addLayer(focalMarker);
        if (!showFocal && focalHas) state.focalLayer.removeLayer(focalMarker);
      }

      if (show) visible += 1;
    }

    raisePriorityMarkers();
    els.visibleCount.textContent = `${visible} / ${state.events.length}`;
    const active = activeFilterNames();
    els.filterSummary.textContent = active.length ? `Filtered by ${active.join(", ")}` : "All recorded earthquakes";
    state.visibleCount = visible;
    renderTimeline();
    drawStarRings();
    scheduleSection();
    if (state.currentEvent) updateEventNavigation();
  }

  // Short names of the filters that currently narrow the catalogue.
  function activeFilterNames() {
    const names = [];
    const moved = (lo, hi) => Number(lo.value) > Number(lo.min) || Number(hi.value) < Number(hi.max);
    if (els.search.value.trim()) names.push("search");
    if (moved(els.depthMin, els.depthMax)) names.push("depth");
    if (moved(els.magMin, els.magMax)) names.push("magnitude");
    if (moved(els.distanceMin, els.distanceMax)) names.push("distance");
    if (els.dateFrom.value || els.dateTo.value) names.push("date");
    if (els.geometry.value) names.push("geometry");
    if (els.recording.value) names.push("recording");
    if (els.onlyWithPlots.checked) names.push("DAS plots");
    if (els.onlyStarred.checked) names.push("stars");
    if (timelineEngaged()) names.push("timeline");
    return names;
  }

  function resetFilters() {
    els.search.value = "";
    els.depthMin.value = els.depthMin.min;
    els.depthMax.value = els.depthMax.max;
    els.magMin.value = els.magMin.min;
    els.magMax.value = els.magMax.max;
    els.distanceMin.value = els.distanceMin.min;
    els.distanceMax.value = els.distanceMax.max;
    els.dateFrom.value = "";
    els.dateTo.value = "";
    els.geometry.value = "";
    els.recording.value = "";
    els.onlyWithPlots.checked = false;
    els.onlyStarred.checked = false;
    resetTimeline(false);
    applyFilters();
  }

  function metadataItem(label, value, wide = false) {
    return `
      <div class="metadata-item${wide ? " wide" : ""}">
        <div class="label">${escapeHtml(label)}</div>
        <div class="value">${escapeHtml(value ?? "—")}</div>
      </div>
    `;
  }

  function currentPlot() {
    const event = state.currentEvent;
    if (!event || !event.plots?.length) return null;
    return event.plots[state.currentPlotIndex] || event.plots[0];
  }

  function resetGeophonePanel() {
    els.geophonePanel.classList.add("hidden");
    els.geophoneToggle.setAttribute("aria-expanded", "false");
    els.geophoneImage.removeAttribute("src");
    els.geophoneImageLink.removeAttribute("href");
    els.geophoneImageLink.classList.add("hidden");
    els.geophoneWarning.classList.add("hidden");
    els.geophoneUnavailable.textContent = "No prepared geophone/DAS comparison is available for this event.";
    els.geophoneUnavailable.classList.add("hidden");
    els.geophoneDetails.textContent = "";
    els.geophoneSelector.innerHTML = "";
  }

  function selectGeophoneComparison() {
    const rows = state.currentEvent?.geophone_comparisons || [];
    const row = rows[Number(els.geophoneSelector.value)] || rows[0];
    if (!row) return;
    const url = versionedAssetUrl(row.url);
    els.geophoneImage.src = url;
    els.geophoneImage.alt = `${state.currentEvent.event_id}: ${row.channel_label || `DAS channel ${row.channel}`} and ${row.seed_id}; axial strain rate and acceleration; causal, non-zero-phase`;
    els.geophoneImageLink.href = url;
    els.geophoneImageLink.classList.remove("hidden");
    els.geophoneUnavailable.classList.add("hidden");
    // Processing details live in the runbook; the panel shows only the plot.
    els.geophoneDetails.textContent = "";
    els.geophoneDetails.classList.add("hidden");
    const provisional = Boolean(row.metadata_fallback || row.metadata_seed_id !== row.seed_id);
    els.geophoneWarning.classList.toggle("hidden", !provisional);
    els.geophoneWarning.textContent = provisional
      ? `Provisional response metadata: waveform ${row.seed_id}, metadata ${row.metadata_seed_id}.`
      : "";
  }

  function toggleGeophonePanel() {
    const opening = els.geophonePanel.classList.contains("hidden");
    els.geophonePanel.classList.toggle("hidden", !opening);
    els.geophoneToggle.setAttribute("aria-expanded", String(opening));
    if (!opening) return;
    const rows = state.currentEvent?.geophone_comparisons || [];
    els.geophoneUnavailable.classList.toggle("hidden", rows.length > 0);
    els.geophoneSelectorWrap.classList.toggle("hidden", rows.length < 2);
    if (rows.length) selectGeophoneComparison();
    // The panel sits under the plot; bring it into view.
    els.geophonePanel.scrollIntoView?.({ block: "nearest" });
  }

  // DAS view: "processed" (default) or "original" (shown as "Band-pass": the
  // production band-pass only). The stored value stays "original".
  const DAS_VIEW_STORAGE_KEY = "safod-explorer-das-view-v1";

  function dasView() {
    if (!state.dasView) {
      state.dasView = readPreference(DAS_VIEW_STORAGE_KEY) === "original" ? "original" : "processed";
    }
    return state.dasView;
  }

  function displayedImage(plot) {
    const processed = plot.processed?.url ? plot.processed : null;
    if (processed && dasView() === "processed") {
      return { view: "processed", url: processed.url, overlay: processed.overlay || null };
    }
    return { view: "original", url: plot.url, overlay: plot.overlay || null };
  }

  function fmtHz(value) {
    return finite(value) ? String(Math.round(value * 10) / 10) : "?";
  }

  function processedSummary(processed) {
    const band = processed.band_hz || [];
    const parts = [
      `${fmtHz(band[0])}–${fmtHz(band[1])} Hz (${processed.band_choice || "band"})`,
      "common mode removed",
    ];
    if (finite(processed.half_width_m)) {
      parts.push(`mean over ±${Math.round(processed.half_width_m)} m weighted by 1/noise²`);
    }
    if (finite(processed.clip_nm_per_m_per_s)) {
      parts.push(`colour ±${processed.clip_nm_per_m_per_s.toPrecision(3)} nm/m/s (${processed.clip_label || "limit"})`);
    }
    return `Processed: ${parts.join("; ")}.`;
  }

  function bandPassSummary(plot) {
    const phase = plot.zero_phase === true ? "zero-phase" : plot.zero_phase === false ? "causal" : "";
    const band = `${fmtHz(plot.fmin_hz)}–${fmtHz(plot.fmax_hz)} Hz${phase ? ` ${phase}` : ""}`;
    return `Band-pass: ${band} filter, decimated for display; no spatial processing; colour limit from the whole window.`;
  }

  function clearOverlay() {
    state.overlayToken += 1;
    els.plotOverlay.innerHTML = "";
    els.plotOverlay.classList.add("hidden");
    els.plotOverlayLegend.textContent = "";
    els.plotOverlayLegend.classList.add("hidden");
  }

  // P/S curves in the image's own axes: overlay.axes_box_fraction gives the
  // axes edges as fractions of the image from the top-left corner, with
  // x_range_m (left, right) and time_range_s (top, bottom) at those edges.
  // The SVG viewBox is 0..1000 in both directions over the whole image.
  function overlayPath(xs, ts, overlay) {
    const box = overlay.axes_box_fraction;
    const [x0, x1] = overlay.x_range_m;
    const [t0, t1] = overlay.time_range_s;
    let path = "";
    let drawing = false;
    for (let i = 0; i < xs.length; i += 1) {
      const x = xs[i];
      const t = ts[i];
      if (!finite(x) || !finite(t)) {
        drawing = false;
        continue;
      }
      const px = 1000 * (box.left + ((x - x0) / (x1 - x0)) * (box.right - box.left));
      const py = 1000 * (box.top + ((t - t0) / (t1 - t0)) * (box.bottom - box.top));
      path += `${drawing ? "L" : "M"}${px.toFixed(2)} ${py.toFixed(2)} `;
      drawing = true;
    }
    return path.trim();
  }

  function overlayMarkup(guides, overlay) {
    const box = overlay.axes_box_fraction;
    const rect = [box.left, box.top, box.right - box.left, box.bottom - box.top].map((v) => (1000 * v).toFixed(2));
    const xs = guides.fibre_distance_m || [];
    return `<defs><clipPath id="plotOverlayClip"><rect x="${rect[0]}" y="${rect[1]}" width="${rect[2]}" height="${rect[3]}"/></clipPath></defs>` +
      `<g clip-path="url(#plotOverlayClip)">` +
      `<path class="ps-p" d="${overlayPath(xs, guides.p_time_s || [], overlay)}"/>` +
      `<path class="ps-s" d="${overlayPath(xs, guides.s_time_s || [], overlay)}"/></g>`;
  }

  async function drawArrivals(plot, overlay) {
    const token = state.overlayToken;
    let guides = state.guides.get(plot.guides_url);
    if (!guides) {
      try {
        guides = await fetchJson(plot.guides_url);
      } catch (error) {
        console.error(error);
        return;
      }
      state.guides.set(plot.guides_url, guides);
    }
    if (token !== state.overlayToken || !state.showArrivals || currentPlot() !== plot) return;
    els.plotOverlay.innerHTML = overlayMarkup(guides, overlay);
    els.plotOverlay.classList.remove("hidden");
    const model = guides.model_label ? ` · ${guides.model_label}` : "";
    els.plotOverlayLegend.textContent = `Predicted arrivals: P solid cyan, S dashed green${model}`;
    els.plotOverlayLegend.classList.remove("hidden");
  }

  function refreshDisplayedPlot() {
    const plot = currentPlot();
    if (!plot) return;

    const shown = displayedImage(plot);
    const overlayArrivals = Boolean(plot.guides_url && shown.overlay);
    // Older products carry the P/S curves in a companion image instead.
    const imageArrivals = !overlayArrivals && shown.view === "original" && Boolean(plot.arrivals_url);
    const canShowArrivals = overlayArrivals || imageArrivals;
    const useArrivals = Boolean(state.showArrivals && canShowArrivals);
    const rawUrl = useArrivals && imageArrivals ? plot.arrivals_url : shown.url;
    const plotUrl = versionedAssetUrl(rawUrl);

    if (els.dialogPlot.src !== plotUrl) els.plotLink.classList.add("loading");
    els.dialogPlot.src = plotUrl;
    els.dialogPlot.alt = shown.view === "processed" ? "Processed DAS event plot" : "Band-pass DAS event plot";
    els.plotLink.href = plotUrl;
    els.fullImageLink.href = plotUrl;
    els.plotLink.classList.remove("hidden");
    els.fullImageLink.classList.remove("hidden");
    els.plotUnavailable.classList.add("hidden");

    const hasProcessed = Boolean(plot.processed?.url);
    els.dasViewSwitch.classList.toggle("hidden", !hasProcessed);
    els.dasViewProcessed.setAttribute("aria-pressed", String(shown.view === "processed"));
    els.dasViewOriginal.setAttribute("aria-pressed", String(shown.view === "original"));
    els.dasViewProcessed.title = hasProcessed ? processedSummary(plot.processed) : "";
    els.dasViewOriginal.title = hasProcessed ? bandPassSummary(plot) : "";

    els.arrivalsToggle.classList.toggle("hidden", !canShowArrivals);
    els.arrivalsToggle.setAttribute("aria-pressed", useArrivals ? "true" : "false");
    els.arrivalsToggle.title = useArrivals ? "Hide predicted P/S arrivals" : "Show predicted P/S arrivals";

    clearOverlay();
    if (useArrivals && overlayArrivals) drawArrivals(plot, shown.overlay);
  }

  function setDasView(view) {
    const plot = currentPlot();
    if (!plot?.processed?.url) return;
    const next = view === "original" ? "original" : "processed";
    if (next === dasView()) return;
    state.dasView = next;
    writePreference(DAS_VIEW_STORAGE_KEY, next);
    refreshDisplayedPlot();
  }

  function selectPlot(index) {
    const event = state.currentEvent;
    if (!event || !event.plots?.length) return;
    state.currentPlotIndex = Number.isFinite(index) ? index : 0;
    state.showArrivals = false;
    refreshDisplayedPlot();
  }

  function toggleArrivals() {
    const plot = currentPlot();
    if (!plot?.arrivals_url && !plot?.guides_url) return;
    state.showArrivals = !state.showArrivals;
    refreshDisplayedPlot();
  }

  function openEventDialog(eventId) {
    const event = state.byId.get(eventId);
    if (!event) return;

    state.currentEvent = event;
    resetGeophonePanel();
    (event.geophone_comparisons || []).forEach((row, index) => {
      const option = document.createElement("option");
      option.value = String(index);
      option.textContent = `${row.seed_id} · ${row.fmin_hz}–${row.fmax_hz} Hz` +
        (row.variant ? ` · ${row.variant}` : "");
      els.geophoneSelector.appendChild(option);
    });
    els.geophoneSelector.value = "0";
    els.dialogTitle.textContent = `${fmtMagnitude(event)} · ${event.event_id}`;
    els.dialogSubtitle.textContent = event.location_name || "SAFOD / Parkfield region";

    els.dialogMetadata.innerHTML = [
      metadataItem("Origin (UTC)", fmtTime(event.origin_time_utc), true),
      metadataItem("Epicenter (lat, lon)", `${event.latitude.toFixed(5)}°, ${event.longitude.toFixed(5)}°`, true),
      metadataItem("Catalog depth", fmtNumber(event.depth_km, 2, " km")),
      metadataItem("Hypocenter–cable", fmtNumber(event.min_3d_distance_to_cable_km, 2, " km")),
      metadataItem(
        "Crossline",
        finite(event.source_crossline_m)
          ? `${(event.source_crossline_m / 1000).toFixed(2)} km`
          : "—"
      ),
      metadataItem("2-D geometry", event.geometry_2d_class || "unknown"),
      metadataItem("Recording", event.recording_label || "—"),
      ...(focalMechanismFor(event)
        ? [
            metadataItem("Focal NP1 (S/D/R)", fmtNodalPlane(focalMechanismFor(event).np1), true),
            metadataItem("Focal NP2 (S/D/R)", fmtNodalPlane(focalMechanismFor(event).np2), true),
          ]
        : []),
    ].join("");

    els.officialEventLink.href = event.event_url;

    els.plotSelector.innerHTML = "";
    if (event.plots?.length) {
      event.plots.forEach((plot, index) => {
        const option = document.createElement("option");
        option.value = String(index);
        option.textContent = plot.label || `DAS plot ${index + 1}`;
        els.plotSelector.appendChild(option);
      });
      els.plotSelectorWrap.classList.toggle("hidden", event.plots.length < 2);
      selectPlot(0);
    } else {
      els.plotSelectorWrap.classList.add("hidden");
      els.plotUnavailable.classList.remove("hidden");
      els.plotLink.classList.add("hidden");
      els.fullImageLink.classList.add("hidden");
      els.arrivalsToggle.classList.add("hidden");
      els.dasViewSwitch.classList.add("hidden");
      clearOverlay();
      els.dialogPlot.removeAttribute("src");
    }

    if (!els.dialog.open) els.dialog.showModal();
    fitPlotSize();
    history.replaceState(null, "", `#event=${encodeURIComponent(event.event_id)}`);
    setHighlight(event);
    updateEventNavigation();
    updateDialogStar();
    preloadNeighbourPlot(1);
  }

  // Shrink the DAS plot so that, with the dialog scrolled to the top, the whole
  // record fits between the toolbar and the footer. The space above the plot
  // depends on the event (one or two rows of facts), so it is measured.
  // The geophone panel, when open, pushes the plot down; that is accepted.
  // The DAS plot gets one size per window size, the same for every event: as
  // large as the window allows next to the facts column (below it on narrow
  // screens). All web plots share one aspect ratio (2200 x 1210 px), so the
  // box is set explicitly and nothing in the event (facts, note, toggles)
  // can change it. On wide screens the dialog is sized to hug plot + facts.
  const PLOT_ASPECT = 2200 / 1210;
  const WIDE_DIALOG = "(min-width: 1000px)";
  const DIALOG_MAX_W = 1500;

  function fitPlotSize() {
    try {
      const dialog = els.dialog;
      const body = els.dialogBody;
      if (!dialog?.open || !body || typeof window.getComputedStyle !== "function") return;
      const px = (value) => parseFloat(value) || 0;
      const style = window.getComputedStyle(body);
      const padX = px(style.paddingLeft) + px(style.paddingRight);
      const plotStyle = window.getComputedStyle(els.plotLink);
      const border = px(plotStyle.borderLeftWidth) + px(plotStyle.borderRightWidth);
      const wide = Boolean(window.matchMedia?.(WIDE_DIALOG).matches);
      let width;
      let dialogWidth = "";
      let dialogHeight = "";
      if (wide) {
        const main = dialog.querySelector(".dialog-main");
        const mainStyle = window.getComputedStyle(main);
        const side = px(mainStyle.getPropertyValue("--facts-w")) + px(mainStyle.columnGap);
        const header = dialog.querySelector(".dialog-header")?.offsetHeight || 0;
        const footer = dialog.querySelector(".dialog-footer")?.offsetHeight || 0;
        const toolbar = dialog.querySelector(".plot-toolbar")?.offsetHeight || 0;
        const mainTop = px(mainStyle.marginTop);
        const legend = px(mainStyle.getPropertyValue("--legend-h"));
        // dialog margins (40) + body padding + gap under the toolbar + plot
        // borders + the reserved P/S legend line
        const availH = window.innerHeight - 40 - header - footer - toolbar
          - px(style.paddingTop) - px(style.paddingBottom) - mainTop - border - legend;
        const maxDialogW = Math.min(DIALOG_MAX_W, window.innerWidth - 40);
        const availW = maxDialogW - padX - side - border;
        width = Math.floor(Math.min(availW, availH * PLOT_ASPECT));
        width = Math.max(420, width);
        dialogWidth = `${width + border + side + padX}px`;
        // Fixed height too (a tall facts column scrolls), so the dialog never
        // re-centres and the plot never moves between events.
        const used = window.innerHeight - 40 - availH;
        dialogHeight = `${Math.min(window.innerHeight - 40, Math.round(used + width / PLOT_ASPECT))}px`;
      } else {
        dialog.style.width = "";
        dialog.style.height = "";
        width = Math.floor(body.clientWidth - padX - border);
      }
      if (!finite(width) || width <= 0) return;
      dialog.style.width = dialogWidth;
      dialog.style.height = dialogHeight;
      dialog.style.setProperty("--plot-w", `${width}px`);
      dialog.style.setProperty("--plot-h", `${Math.round(width / PLOT_ASPECT)}px`);
    } catch (_) {
      // Layout measurement is a refinement only; the CSS fallback applies.
    }
  }

  // ---- Previous / next event -------------------------------------------------
  // Order is origin time. While the current event is visible, navigation runs
  // over the visible (filtered) events; an event opened from a link that the
  // filters hide falls back to the whole catalogue.
  function navigationList() {
    const visible = state.eventsByTime.filter((event) => {
      const marker = state.markers.get(event.event_id);
      return marker && state.eventLayer.hasLayer(marker);
    });
    if (state.currentEvent && visible.includes(state.currentEvent)) return visible;
    return state.eventsByTime;
  }

  function updateEventNavigation() {
    const list = navigationList();
    const index = list.indexOf(state.currentEvent);
    els.prevEvent.disabled = index <= 0;
    els.nextEvent.disabled = index < 0 || index >= list.length - 1;
    els.eventPosition.textContent = index >= 0 ? `${index + 1} / ${list.length}` : "";
    els.eventPosition.title = list === state.eventsByTime
      ? "Position among all events, by origin time"
      : "Position among visible events, by origin time";
  }

  function stepEvent(delta) {
    if (!state.currentEvent) return;
    const list = navigationList();
    const target = list[list.indexOf(state.currentEvent) + delta];
    if (!target) return;
    state.map.closePopup?.();
    openEventDialog(target.event_id);
    // Keep the map under the dialog on the event, so closing shows it.
    state.map.setView([target.latitude, target.longitude], state.map.getZoom(), { animate: false });
  }

  function preloadNeighbourPlot(delta) {
    if (typeof Image === "undefined" || !state.currentEvent) return;
    const list = navigationList();
    const next = list[list.indexOf(state.currentEvent) + delta];
    const plot = next?.plots?.[0];
    const url = plot ? displayedImage(plot).url : null;
    if (url) new Image().src = versionedAssetUrl(url);
  }

  function setHighlight(event) {
    if (!state.highlightLayer) return;
    state.highlightLayer.clearLayers();
    if (!event) return;
    L.circleMarker([event.latitude, event.longitude], {
      radius: markerRadius(event.magnitude) + 6,
      color: "#2563eb",
      weight: 3,
      opacity: 0.95,
      fill: false,
      interactive: false,
    }).addTo(state.highlightLayer);
  }

  function closeEventDialog() {
    resetGeophonePanel();
    if (els.dialog.open) els.dialog.close();
    state.currentEvent = null;
    state.currentPlotIndex = 0;
    state.showArrivals = false;
    els.arrivalsToggle.classList.add("hidden");
    els.arrivalsToggle.setAttribute("aria-pressed", "false");
    els.dasViewSwitch.classList.add("hidden");
    clearOverlay();
    els.dialogPlot.removeAttribute("src");
    if (location.hash.startsWith("#event=")) {
      history.replaceState(null, "", location.pathname + location.search);
    }
  }

  function bindControls() {
    [
      els.search,
      els.depthMin,
      els.depthMax,
      els.magMin,
      els.magMax,
      els.distanceMin,
      els.distanceMax,
      els.dateFrom,
      els.dateTo,
      els.geometry,
      els.recording,
      els.onlyWithPlots,
      els.onlyStarred,
    ].forEach((element) => {
      element.addEventListener("input", applyFilters);
      element.addEventListener("change", applyFilters);
    });

    els.reset.addEventListener("click", resetFilters);
    els.measureDistance.addEventListener("click", () => {
      setMeasureMode(!state.measureActive);
    });
    els.toggleFocalMechanisms.addEventListener("click", () => {
      setFocalMechanismsVisible(!state.showFocalMechanisms);
    });
    els.clearMeasurement.addEventListener("click", clearMeasurement);
    els.closeDialog.addEventListener("click", closeEventDialog);
    els.dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeEventDialog();
    });
    els.plotSelector.addEventListener("change", () => {
      selectPlot(Number(els.plotSelector.value));
    });
    els.arrivalsToggle.addEventListener("click", toggleArrivals);
    els.dasViewProcessed.addEventListener("click", () => setDasView("processed"));
    els.dasViewOriginal.addEventListener("click", () => setDasView("original"));
    els.geophoneToggle.addEventListener("click", toggleGeophonePanel);
    els.geophoneSelector.addEventListener("change", selectGeophoneComparison);
    els.geophoneImage.addEventListener("error", () => {
      if (!els.geophoneImage.src || els.geophonePanel.classList.contains("hidden")) return;
      els.geophoneImageLink.classList.add("hidden");
      els.geophoneUnavailable.textContent = "Comparison image could not be loaded. Close and reopen the comparison to retry.";
      els.geophoneUnavailable.classList.remove("hidden");
    });
    window.addEventListener("hashchange", openHashEvent);

    els.prevEvent.addEventListener("click", () => stepEvent(-1));
    els.nextEvent.addEventListener("click", () => stepEvent(1));
    els.dialogPlot.addEventListener("load", () => els.plotLink.classList.remove("loading"));
    els.dialogPlot.addEventListener("error", () => els.plotLink.classList.remove("loading"));
    window.addEventListener("keydown", handleKeydown);

    // Swipe left / right on the dialog body (phones, tablets).
    let touch = null;
    els.dialogBody.addEventListener("touchstart", (e) => {
      const p = e.touches?.[0];
      touch = p ? { x: p.clientX, y: p.clientY } : null;
    }, { passive: true });
    els.dialogBody.addEventListener("touchend", (e) => {
      const p = e.changedTouches?.[0];
      if (!touch || !p) return;
      const dx = p.clientX - touch.x;
      const dy = p.clientY - touch.y;
      touch = null;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 50) stepEvent(dx < 0 ? 1 : -1);
    }, { passive: true });

    els.starEvent.addEventListener("click", () => {
      if (state.currentEvent) toggleStar(state.currentEvent.event_id);
    });
    els.starNote.addEventListener("input", () => {
      const id = state.currentEvent?.event_id;
      if (!id || !isStarred(id)) return;
      state.stars[id].note = els.starNote.value.slice(0, 280);
      saveStars();
      renderStarList();
    });
    els.starList.addEventListener("click", (e) => {
      const item = e.target?.closest?.("[data-event-id]");
      if (item) openStarredEvent(item.dataset.eventId);
    });
    els.starExport.addEventListener("click", exportStars);
    els.starImport.addEventListener("click", () => els.starImportFile.click());
    els.starImportFile.addEventListener("change", importStars);
    els.copyEventLink.addEventListener("click", copyEventLink);

    els.toggleSection.addEventListener("click", () => setSectionOpen(!state.sectionOpen));
    els.sectionClose.addEventListener("click", () => setSectionOpen(false));
    els.sectionAlong.addEventListener("click", () => setSectionView("along"));
    els.sectionAcross.addEventListener("click", () => setSectionView("across"));
    els.sectionSvg.addEventListener("mousemove", sectionHover);
    els.sectionSvg.addEventListener("mouseleave", sectionLeave);
    els.sectionSvg.addEventListener("click", (e) => {
      const id = e.target?.dataset?.eventId;
      if (id) openEventDialog(id);
    });

    els.sidebarToggle.addEventListener("click", () => setSidebarOpen(true));
    els.sidebarClose.addEventListener("click", () => setSidebarOpen(false));
    els.sidebarBackdrop.addEventListener("click", () => setSidebarOpen(false));

    els.timelinePlay.addEventListener("click", toggleTimelinePlay);
    els.timelineGrip.addEventListener("click", () => setTimelineCollapsed(!els.timeline.classList.contains("collapsed")));
    els.timelineSlider.addEventListener("input", () => {
      const tl = state.timeline;
      if (!tl) return;
      pauseTimeline();
      const value = Number(els.timelineSlider.value);
      tl.t = value >= Number(els.timelineSlider.max) ? tl.tMax : tl.tMin + value * TIMELINE_STEP_MS;
      syncTimeline();
    });
    els.timelineWindow.addEventListener("change", () => {
      if (!state.timeline) return;
      state.timeline.windowDays = Number(els.timelineWindow.value) || 0;
      syncTimeline();
    });
    els.timelineSpeed.addEventListener("change", () => {
      if (state.timeline) state.timeline.speedDays = Number(els.timelineSpeed.value) || 7;
    });
    els.timelineReset.addEventListener("click", () => resetTimeline(true));
    els.timelineChart.addEventListener("mousemove", showTimelineTooltip);
    els.timelineChart.addEventListener("mouseleave", () => els.timelineTooltip.classList.add("hidden"));
    window.addEventListener("resize", () => {
      renderTimeline();
      scheduleSection();
      fitPlotSize();
    });
  }

  function handleKeydown(e) {
    const tag = String(e.target?.tagName || "").toUpperCase();
    const typing = tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA";
    if (els.dialog.open) {
      if (typing) return;
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepEvent(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        stepEvent(1);
      } else if ((e.key === "s" || e.key === "S") && !e.metaKey && !e.ctrlKey && state.currentEvent) {
        e.preventDefault();
        toggleStar(state.currentEvent.event_id);
      } else if ((e.key === "o" || e.key === "O") && !e.metaKey && !e.ctrlKey && currentPlot()?.processed?.url) {
        e.preventDefault();
        setDasView(dasView() === "processed" ? "original" : "processed");
      }
      return;
    }
    if (e.key === "Escape") {
      if (document.body?.classList.contains("sidebar-open")) setSidebarOpen(false);
      if (document.body?.classList.contains("pseudo-fullscreen")) toggleFullscreen();
    }
  }

  function setSidebarOpen(open) {
    document.body?.classList.toggle("sidebar-open", open);
    els.sidebarToggle.setAttribute("aria-expanded", String(open));
    els.sidebarBackdrop.hidden = !open;
  }

  function updateStatus() {
    const status = state.status;
    const geophoneCount = state.events.filter((event) => event.geophone_comparisons?.length).length;
    els.statusSummary.innerHTML = [
      [status.recorded_events, "events"],
      [status.plots_available, "DAS plots"],
    ].map(([n, label]) =>
      `<span class="chip"><strong>${escapeHtml(n)}</strong> ${escapeHtml(label)}</span>`
    ).join("");
    els.geophoneCountText.textContent = `Geophone comparisons: ${geophoneCount} / ${status.recorded_events}`;

    const first = status.event_time_start_utc
      ? dateToken(status.event_time_start_utc)
      : "—";
    const last = status.event_time_end_utc
      ? dateToken(status.event_time_end_utc)
      : "—";
    els.coverageText.textContent = `Event coverage: ${first} — ${last}`;
    els.updatedText.textContent = `Last built: ${fmtTime(status.generated_utc)}`;
    els.plotCountText.textContent =
      `DAS plots: ${status.plots_available} / ${status.recorded_events}`;
    const focalCount = Number.isFinite(status.focal_mechanisms_available)
      ? status.focal_mechanisms_available
      : Object.keys(state.focalMechanisms || {}).length;
    els.focalCountText.textContent =
      `Focal mechanisms: ${focalCount} / ${status.recorded_events}`;
  }

  function resolveEventId(value) {
    const raw = String(value || "").trim().toLowerCase();
    const candidates = [raw];

    if (/^nc\d+$/.test(raw)) {
      candidates.push(raw.slice(2));
    } else if (/^\d+$/.test(raw)) {
      candidates.push(`nc${raw}`);
    }

    for (const candidate of candidates) {
      if (state.byId.has(candidate)) return candidate;
    }
    return null;
  }

  function openHashEvent() {
    if (!location.hash.startsWith("#event=")) {
      if (state.currentEvent) closeEventDialog();
      return;
    }

    let requestedId;
    try {
      requestedId = decodeURIComponent(location.hash.slice("#event=".length));
    } catch (error) {
      if (error instanceof URIError) return;
      throw error;
    }
    const eventId = resolveEventId(requestedId);
    if (!eventId) return;

    const event = state.byId.get(eventId);
    const marker = state.markers.get(eventId);

    if (event && marker) {
      if (!eventMatches(event)) resetFilters();
      if (!state.eventLayer.hasLayer(marker)) state.eventLayer.addLayer(marker);
      state.map.setView(
        [event.latitude, event.longitude],
        Math.max(state.map.getZoom(), 13),
        { animate: false }
      );
      marker.openPopup();
    }

    openEventDialog(eventId);
  }

  async function boot() {
    if (!window.L) {
      throw new Error("Leaflet did not load.");
    }

    const [events, status, config, focalMechanisms] = await Promise.all([
      fetchJson("data/events.json"),
      fetchJson("data/site_status.json"),
      fetchJson("data/site_config.json"),
      fetchJsonOptional("data/focal_mechanisms.json"),
    ]);

    state.events = events;
    state.status = status;
    state.config = config;
    state.focalMechanisms = (
      focalMechanisms && typeof focalMechanisms === "object" && !Array.isArray(focalMechanisms)
    ) ? focalMechanisms : {};
    state.byId = new Map(events.map((event) => [event.event_id, event]));

    state.eventsByTime = events
      .filter((event) => Number.isFinite(eventTimeMs(event)))
      .sort((a, b) => eventTimeMs(a) - eventTimeMs(b));

    state.stars = loadStars();
    initControls();
    bindControls();
    renderStarList();
    buildColorScales();
    initTimeline();
    if (readPreference(TIMELINE_COLLAPSED_KEY) === "1") setTimelineCollapsed(true, false);
    initLegend();
    initMap();
    updateStatus();

    // Events and direct links must not wait for optional geographic layers.
    drawEvents();
    drawFocalMechanisms();
    openHashEvent();

    await Promise.allSettled([
      drawSafodGeometry(),
      drawFault(),
    ]);
  }

  boot().catch((error) => {
    console.error(error);
    showNotice(`Explorer failed to start: ${error.message}`);
    els.statusSummary.textContent = "Load error";
  });
})();
