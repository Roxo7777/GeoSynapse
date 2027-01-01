#!/usr/bin/env node
"use strict";
/* scripts/build-era.js
 * Builds historical-era layers for GeoSynapse (offline, generated data).
 *
 * Source: aourednik/historical-basemaps (GPL-3.0) GeoJSON per year from
 * geojson/world_<year>.geojson, listed in its index.json. Geometry is converted
 * to TopoJSON and simplified/quantized (same pipeline as build-states.js).
 *
 * Output:
 *   data/era/index.json                 manifest (id, year, label, file, counts, license)
 *   data/era/<id>.json                  self-contained { meta, entities, topo } per era
 *   data/era/flags/emblem-<x>.svg       generated emblems for empires/legendary entities
 *   data/era/legendary.json             Tartaria / Hy-Brasil (fuzzy, clearly non-historical)
 *
 * Entity records (compact keys): i id, n name, s subjecto, p partof, prec precision,
 *   m modern alpha-3 ids, k kind (country|colonial|empire|region|legendary),
 *   f flag {t:"modern",v:a2} | {t:"emblem",v:emblem id} | {t:"none"}, bb bbox.
 * Modern[] matches ONLY exact modern country names (conservative).
 *
 * Usage: node scripts/build-era.js [--fast]
 *   --fast uses coarser simplification and skips the legendary layer.
 */
const fs = require("fs");
const path = require("path");
const { topology } = require("topojson-server");
const { presimplify, simplify, quantile } = require("topojson-simplify");
const { geoArea } = require("d3-geo");

const ROOT = path.join(__dirname, "..");
const OUT_DIR = path.join(ROOT, "data", "era");
const INDEX_URL = "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/index.json";
const RAW = "https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/";
const LICENSE = "GPL-3.0 (aourednik/historical-basemaps)";
const ATTR = "Historical boundaries: aourednik/historical-basemaps (GPL-3.0)";

const FAST = process.argv.includes("--fast");
// Era years available in the source (1100 includes the Mongol Empire).
const ERAS = [
  { id: "e1100", year: 1100, label: "c. 1100 — Mongol Empire" },
  { id: "e1492", year: 1492, label: "1492 — Age of Discovery" },
  { id: "e1600", year: 1600, label: "1600 — Colonial empires" },
  { id: "e1800", year: 1800, label: "1800 — Post-Napoleonic" },
  { id: "e1878", year: 1878, label: "1878 — German Empire" },
  { id: "e1914", year: 1914, label: "1914 — First World War" },
  { id: "e1945", year: 1945, label: "1945 — Post-WWII" },
];

const fsExists = (p) => { try { fs.accessSync(p); return true; } catch { return false; } };

/* --- emblem generation (simple heraldic banners, no external assets) --- */
const EMBLEMS = {
  mongol: "yellow-blue",
  roman: "purple-gold",
  hre: "black-gold",
  austrian: "black-gold",
  german: "black-red-gold",
  british: "blue-red",
  french: "blue-white-red",
  ottoman: "green-red",
  spanish: "red-yellow",
  portuguese: "green-red",
  russian: "white-blue-red",
  mythical: "purple",
};
function emblemSVG(id) {
  const [a, b, c] = (EMBLEMS[id] || "grey-grey").split("-");
  const stripes = [a, b, c].filter(Boolean).map((col, i, arr) => {
    const y = (i / arr.length) * 100;
    return `<rect x="0" y="${y}%" width="100%" height="${100 / arr.length}%" fill="${col}"/>`;
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400">${stripes}<circle cx="300" cy="200" r="90" fill="none" stroke="#fff" stroke-opacity="0.85" stroke-width="10"/></svg>`;
}

/* --- name -> modern country id map (exact, from data/geo.js) --- */
const vm = require("vm");
const GEO = (() => {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data", "geo.js"), "utf8"), sandbox);
  return sandbox.window.GEO;
})();
const Gcount = GEO.countries;
function modernByName() {
  const map = new Map();
  for (const c of Gcount) {
    if (!c.n) continue;
    map.set(c.n.toLowerCase(), c.id);
  }
  return map;
}

/* --- emblem assignment for known empires / legendary --- */
const EMBLEM_FOR = [
  [/mongol/i, "mongol"], [/roman/i, "roman"], [/holy roman|austr/i, "hre"],
  [/german empire|deutsches/i, "german"], [/ottoman/i, "ottoman"],
  [/spanish empire/i, "spanish"], [/portuguese empire/i, "portuguese"],
  [/french (colonial|empire)|indochine/i, "french"], [/british (raj|empire|colon)/i, "british"],
  [/russian empire/i, "russian"], [/tartaria|hy-brasil|hybrasil/i, "mythical"],
];

function emblemFor(name) {
  if (!name) return null;
  for (const [re, id] of EMBLEM_FOR) if (re.test(name)) return id;
  return null;
}

/* bbox from a geometry (d3-free) */
function bboxOf(g) {
  let w = 1e9, s = 1e9, e = -1e9, n = -1e9;
  const walk = (c) => {
    if (typeof c[0] === "number") { w = Math.min(w, c[0]); e = Math.max(e, c[0]); s = Math.min(s, c[1]); n = Math.max(n, c[1]); }
    else for (const p of c) walk(p);
  };
  walk(g.coordinates || [g]);
  return [Math.round(w * 1000) / 1000, Math.round(s * 1000) / 1000, Math.round(e * 1000) / 1000, Math.round(n * 1000) / 1000];
}

async function fetchText(url) {
  const r = await fetch(url);
  if (!r.ok) throw new Error("HTTP " + r.status + " " + url);
  return r.text();
}

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, "flags.js"),
    "/* Generated: historical emblem SVGs (procedural heraldic banners). */\nwindow.ERA_EMBLEM = " +
    JSON.stringify(Object.fromEntries(Object.keys(EMBLEMS).map((k) => [k, emblemSVG(k)]))) + ";\n");

  const index = JSON.parse(await fetchText(INDEX_URL));
  const byYear = new Map(index.years.map((x) => [x.year, x]));
  const modern = modernByName();
  console.log("modern names indexed:", modern.size);

  const manifest = { source: "aourednik/historical-basemaps (GPL-3.0)", license: LICENSE, attribution: ATTR, eras: [] };

  for (const era of ERAS) {
    const entry = byYear.get(era.year);
    if (!entry) { console.log("skip (no data):", era.id); continue; }
    const file = "geojson/" + entry.filename;
    console.log("fetch", era.id, entry.filename, entry.countries.length + " entities...");
    const gj = JSON.parse(await fetchText("https://raw.githubusercontent.com/aourednik/historical-basemaps/master/" + file));
    const features = gj.features.filter((f) => f.properties && f.properties.NAME && f.geometry && f.geometry.type);
    console.log("  features with name+geometry:", features.length);
    features.forEach((f, idx) => { f.id = String(idx); }); // stable ids == entity i

    /* Entity metadata */
    const entities = features.map((f, idx) => {
      const p = f.properties;
      const name = p.NAME;
      const modernId = modern.get((name || "").toLowerCase()) || null;
      const subj = p.SUBJECTO || "";
      const emblem = emblemFor(name);
      let kind = "region";
      let flag = { t: "none", v: "" };
      if (emblem) { kind = /tartaria|hy-brasil|hybrasil/i.test(name) ? "legendary" : "empire"; flag = { t: "emblem", v: emblem }; }
      else if (modernId) {
        kind = (subj && subj.toLowerCase() !== name.toLowerCase() && subj !== p.PARTOF) ? "colonial" : "country";
        flag = { t: "modern", v: modernId };
      }
      return {
        i: String(idx),
        n: name,
        s: subj,
        p: p.PARTOF || "",
        prec: p.BORDERPRECISION || 0,
        m: modernId ? [modernId] : [],
        k: kind,
        f: flag,
        ar: Math.round(geoArea(f.geometry) * 6371 * 6371),
        r: (modernId && (Gcount.find((x) => x.id === modernId) || {}).r) || "World",
        bb: bboxOf(f.geometry),
      };
    });

    // Historical empires get a representative modern id so "open this country"
    // can focus them; the sheet still shows the empire's own name/flag.
    const EMPIRE_MODERN = {
      Mongols: ["MNG"],
      "Holy Roman Empire": ["DEU"],
      "Ottoman Empire": ["TUR"],
      "Austrian Netherlands": ["BEL"],
      "Austrian Empire": ["AUT"],
      "Russian Empire": ["RUS"],
      "German Empire": ["DEU"],
      "Austria Hungary": ["AUT"],
      "Austro-Hungarian Empire": ["AUT"],
      "British Raj": ["IND"],
      Austria: ["AUT"],
    };
    for (const ent of entities) {
      if (!ent.m.length && EMPIRE_MODERN[ent.n]) ent.m = EMPIRE_MODERN[ent.n].slice();
    }

    // Era-specific name/flag corrections for states whose modern name collides
    // with a historical polity (e.g. "Germany" in 1878 is the German Empire).
    const OVERRIDES = {
      e1878: { DEU: { n: "German Empire", k: "empire", f: { t: "emblem", v: "german" } } },
    };
    for (const ent of entities) {
      const o = (OVERRIDES[era.id] || {})[(ent.m && ent.m[0]) || ""];
      if (o) Object.assign(ent, o);
    }

    // topology + simplify/quantize (reuse build-states pipeline)
    const topo = topology({ e: { type: "FeatureCollection", features } });
    let t = presimplify(topo);
    const q = FAST ? 0.5 : 0.1;
    t = simplify(t, quantile(t, q));

    const out = {
      meta: { id: era.id, year: era.year, label: era.label, file: era.id + ".json", entities: entities.length, license: LICENSE, attribution: ATTR, generated: new Date().toISOString() },
      entities,
      topo: t,
    };
    fs.writeFileSync(path.join(OUT_DIR, era.id + ".json"), JSON.stringify(out));
    manifest.eras.push({ id: era.id, year: era.year, label: era.label, file: era.id + ".json", entities: entities.length, bytes: fs.statSync(path.join(OUT_DIR, era.id + ".json")).size });
    console.log("  wrote", era.id + ".json", fs.statSync(path.join(OUT_DIR, era.id + ".json")).size, "bytes;", entities.length, "entities");
  }

  fs.writeFileSync(path.join(OUT_DIR, "index.json"), JSON.stringify(manifest, null, 1));
  console.log("manifest:", path.join(OUT_DIR, "index.json"));

  /* Legendary/fuzzy layer: Tartaria & Hy-Brasil are NOT recognized historical
   * states. Authored as explicit fuzzy polygons and labeled legendary — rendered
   * as a decorative layer, off by default, never mixed with real eras. */
  const legendaryFeats = [
    { type: "Feature", id: "0", properties: { NAME: "Tartaria", SUBJECTO: "", BORDERPRECISION: 0, PARTOF: "", LEGENDARY: true }, geometry: { type: "Polygon", coordinates: [[[170, 58], [180, 66], [180, 78], [150, 80], [120, 74], [100, 70], [90, 62], [110, 58], [140, 56], [170, 58]]] } },
    { type: "Feature", id: "1", properties: { NAME: "Hy-Brasil", SUBJECTO: "", BORDERPRECISION: 0, PARTOF: "", LEGENDARY: true }, geometry: { type: "Polygon", coordinates: [[(-18, 51), (-16, 53), (-13, 53), (-12, 51.5), (-14, 50), (-18, 51)]] } },
  ];
  const ltopo = topology({ e: { type: "FeatureCollection", features: legendaryFeats } });
  const le = legendaryFeats.map((f, idx) => ({
    i: String(idx), n: f.properties.NAME, s: "", p: "", prec: 0, m: [], k: "legendary",
    f: { t: "emblem", v: "mythical" }, bb: bboxOf(f.geometry), legendary: true,
  }));
  fs.writeFileSync(path.join(OUT_DIR, "legendary.json"), JSON.stringify({
    meta: { id: "legendary", year: null, label: "Legendary / fuzzy (not historical)", entities: le.length, license: "original decoration, not a historical dataset", attribution: "Legendary places: historical cartography legend (not an audited historical dataset)" },
    entities: le, topo: ltopo,
  }));
  console.log("wrote legendary.json", le.length, "entities");
})().catch((e) => { console.error(e); process.exit(1); });
