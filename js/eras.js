/* js/eras.js — historical-era overlay for GeoSynapse (offline, generated data).
 *
 * Data: data/era/index.json + data/era/<id>.json (TopoJSON in `objects.e`,
 * entity metadata in `entities`, emblems in window.ERA_EMBLEM), plus
 * data/era/legendary.json (fuzzy legendary places, off by default).
 *
 * Integration mirrors the lazy states/flags pattern (ensureSub/ensureFlags in
 * js/globe.js): register synthetic RECs into F50/F110/RECS/RBY/RHIT/C, call
 * geoMeta, rebuild RHIT, M.build. Visibility is a pure predicate `eraVisible`
 * consulted by the draw/hit/label loops, so with no active era behavior is
 * unchanged.
 *
 * Entity ids are namespaced ("era:<eraId>:<i>") and never collide with modern
 * ISO ids; synthetic country objects carry the historical name/flag/ar/r and a
 * precomputed _eraFlag so core.flagSVG can show it without an ISO lookup.
 */
const ERA_LOAD = {};
const ERA_STATE = {};
const ERA_ENT = {}; // synthetic country objects by entity id
const ERA_BY_MODERN = {}; // modern alpha-3 -> [era entity ids]
const ERA_MODERN_BY_ENT = {}; // era entity id -> modern alpha-3 (or "")
let ERA_MANIFEST = null;
let ERA_MANIFEST_P = null;
let ERA_ACTIVE = null; // active era id ("legendary" handled separately)
let ERA_FOCUS = null; // Set of modern ids, or null (whole era)
let LEGENDARY_ON = false;

function eraManifest() {
  if (ERA_MANIFEST) return Promise.resolve(ERA_MANIFEST);
  if (ERA_MANIFEST_P) return ERA_MANIFEST_P;
  ERA_MANIFEST_P = fetch("data/era/index.json")
    .then((r) => { if (!r.ok) throw new Error("manifest"); return r.json(); })
    .then((m) => { ERA_MANIFEST = m; return m; })
    .catch(() => { ERA_MANIFEST_P = null; return null; });
  return ERA_MANIFEST_P;
}

function eraEmblem(id) {
  return (window.ERA_EMBLEM && ERA_EMBLEM[id]) || "";
}
function eraFlagFor(e) {
  if (e.f && e.f.t === "modern") {
    const mo = GEO.countries.find((c) => c.id === e.f.v);
    return mo && G.flags[mo.a2] ? G.flags[mo.a2] : "";
  }
  if (e.f && e.f.t === "emblem") return eraEmblem(e.f.v);
  return "";
}

/* Era label + registry helpers */
const ERA_YEARS = { e1100: 1100, e1492: 1492, e1600: 1600, e1800: 1800, e1878: 1878, e1914: 1914, e1945: 1945 };
function eraLabel(id) {
  if (id === "legendary") return translateAppText("Legendary / fuzzy");
  const y = ERA_YEARS[id];
  return y ? "c. " + y : id;
}

function syntheticEntity(e, eraId) {
  const id = "era:" + eraId + ":" + e.i;
  const modern = (e.m && e.m[0]) || "";
  const mo = modern ? GEO.countries.find((c) => c.id === modern) : null;
  const c = {
    id,
    a2: "",
    o: e.n,
    n: e.n,
    nat: e.n,
    nv: [["en", "English", e.n]],
    cap: [],
    l: [],
    cur: [],
    ll: null,
    cl: null,
    ar: e.ar || 0,
    r: (mo && mo.r) || e.r || "World",
    sr: (mo && mo.sr) || "",
    b: [],
    lk: false,
    dm: "",
    tld: "",
    cc: "",
    pop: 0,
    py: "",
    st: null,
    _era: true,
    main: true,
    ind: true,
    un: "",
    era: { id: eraId, label: eraLabel(eraId), modern, kind: e.k, flag: e.f, prec: e.prec || 0, legendary: !!e.legendary },
    modern: modern ? [modern] : [],
    kind: e.k,
    _eraFlag: eraFlagFor(e),
  };
  ERA_ENT[id] = c;
  if (modern) (ERA_BY_MODERN[modern] = ERA_BY_MODERN[modern] || []).push(id);
  ERA_MODERN_BY_ENT[id] = modern;
  return c;
}

function ensureEra(id) {
  if (ERA_STATE[id] === "done") return Promise.resolve(true);
  if (ERA_STATE[id] === "loading") return ERA_LOAD[id];
  if (ERA_STATE[id] === "failed") return Promise.resolve(false);
  ERA_STATE[id] = "loading";
  ERA_LOAD[id] = fetch("data/era/" + id + ".json")
    .then((r) => { if (!r.ok) throw new Error("era"); return r.json(); })
    .then((data) => {
      const feats = topojson.feature(data.topo, data.topo.objects.e).features;
      for (const f of feats) {
        const g = { type: "Feature", id: f.id, properties: {}, geometry: windOK(f.geometry) };
        if (!(d3.geoArea(g) > 0)) continue;
        const meta = (data.entities || []).find((x) => x.i === f.id);
        if (!meta) continue;
        const c = syntheticEntity(meta, id);
        F50.set(c.id, [g]);
        F110.set(c.id, [g]);
        const rec = { id: c.id, f50: [g], f110: [g], g10: null, c, sub: null, era: { id, modern: meta.m[0] || "", kind: meta.k, flag: meta.f, legendary: !!meta.legendary } };
        geoMeta(rec);
        RECS.push(rec);
        RBY.set(c.id, rec);
        C.set(c.id, c);
      }
      RHIT.length = 0;
      RHIT.push(...RECS.slice().reverse());
      RECS.sort((a, b) => ((b.c && b.c.ar) || 1e9) - ((a.c && a.c.ar) || 1e9));
      RHIT.length = 0;
      RHIT.push(...RECS.slice().reverse());
      ERA_STATE[id] = "done";
      M.build(M.lod || "50");
      return true;
    })
    .catch(() => {
      delete ERA_LOAD[id];
      ERA_STATE[id] = "failed";
      if (typeof toast === "function") toast("Could not load this era.");
      return false;
    });
  return ERA_LOAD[id];
}

function ensureLegendary() {
  if (ERA_STATE.legendary === "done") return Promise.resolve(true);
  if (ERA_STATE.legendary === "loading") return ERA_LOAD.legendary;
  if (ERA_STATE.legendary === "failed") return Promise.resolve(false);
  ERA_STATE.legendary = "loading";
  ERA_LOAD.legendary = fetch("data/era/legendary.json")
    .then((r) => { if (!r.ok) throw new Error("legendary"); return r.json(); })
    .then((data) => {
      const feats = topojson.feature(data.topo, data.topo.objects.e).features;
      for (const f of feats) {
        const g = { type: "Feature", id: f.id, properties: {}, geometry: windOK(f.geometry) };
        if (!(d3.geoArea(g) > 0)) continue;
        const meta = (data.entities || []).find((x) => x.i === f.id);
        if (!meta) continue;
        const c = syntheticEntity(meta, "legendary");
        F50.set(c.id, [g]);
        F110.set(c.id, [g]);
        const rec = { id: c.id, f50: [g], f110: [g], g10: null, c, sub: null, era: { id: "legendary", modern: "", kind: "legendary", flag: meta.f, legendary: true } };
        geoMeta(rec);
        RECS.push(rec);
        RBY.set(c.id, rec);
        C.set(c.id, c);
      }
      RHIT.length = 0;
      RHIT.push(...RECS.slice().reverse());
      ERA_STATE.legendary = "done";
      M.build(M.lod || "50");
      return true;
    })
    .catch(() => { delete ERA_LOAD.legendary; ERA_STATE.legendary = "failed"; return false; });
  return ERA_LOAD.legendary;
}

/* Visibility predicate consulted by draw/hit/label loops. With no active era
 * only modern geometry shows. A real era hides modern geometry entirely; the
 * legendary layer is an overlay on top of modern. */
function eraVisible(r) {
  if (!r.era) return !ERA_ACTIVE;
  if (r.era.id === "legendary") return LEGENDARY_ON;
  if (!ERA_ACTIVE) return false;
  if (ERA_FOCUS === null) return true;
  return ERA_FOCUS.has(r.era.modern);
}

/* First era entity that maps to a modern ISO id, or null. */
function eraEntityForModern(modernId) {
  if (!ERA_ACTIVE) return null;
  const ids = ERA_BY_MODERN[modernId];
  return ids && ids.length ? ids[0] : null;
}

function setEra(eraId, focusModern) {
  if (eraId === "legendary") {
    LEGENDARY_ON = true;
    ERA_ACTIVE = null;
    ERA_FOCUS = null;
    return ensureLegendary().then(() => M.build(M.lod || "50"));
  }
  LEGENDARY_ON = false;
  ERA_ACTIVE = eraId;
  ERA_FOCUS = focusModern ? new Set([focusModern]) : null;
  if (!eraId) {
    // back to modern
    M.build(M.lod || "50");
    return Promise.resolve(true);
  }
  return ensureEra(eraId).then((ok) => {
    if (ok) M.build(M.lod || "50");
    return ok;
  });
}

function eraActive() { return ERA_ACTIVE; }
function eraFocus() { return ERA_FOCUS; }
function legendaryActive() { return LEGENDARY_ON; }

/* Expose for ui.js / debugging. */
window.ERAS = {
  manifest: eraManifest, ensureEra, ensureLegendary, setEra, eraActive, eraFocus,
  legendaryActive, eraEntityForModern, eraVisible, eraLabel, ERA_ENT, ERA_BY_MODERN,
  active: eraActive,
};
