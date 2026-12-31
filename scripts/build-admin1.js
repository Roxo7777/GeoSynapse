const fs = require("fs");
const path = require("path");
const d3 = require("d3-geo");
const pc = require("polygon-clipping");
const { topology } = require("topojson-server");
const { presimplify, simplify, quantile } = require("topojson-simplify");
const { neighbors } = require("topojson-client");

const clean = (v) => typeof v === "string" ? v.replace(/\0.*$/, "").trim() : v;
const args = process.argv.slice(2);
const srcFile = args[0] || process.argv.env?.NE_ADMIN1;
const region = args[1] || "all";
if (!srcFile) throw new Error("Usage: node scripts/build-admin1.js <admin1.geojson> [region]");
const src = JSON.parse(fs.readFileSync(srcFile, "utf8"));
const existing = JSON.parse(fs.readFileSync(path.join(__dirname, "sources/states.json"), "utf8"));

const REGION_CODES = {
  europe: new Set("ALB AND AUT BEL BGR BIH BLR CHE CYP CZE DEU DNK ESP EST FIN FRA GBR GRC HRV HUN IRL ISL ITA LIE LTU LUX LVA MDA MKD MLT MNE NLD NOR POL PRT ROU SRB SVK SVN SWE TUR UKR".split(" ")),
  americas: new Set("ARG BOL BRA CAN CHL COL CRI CUB DOM ECU GTM HND MEX NIC PAN PRY PER SLV USA URY VEN".split(" ")),
  asia: new Set("AFG ARE ARM AZE BGD BHR BTN CHN GEO IDN IND IRN IRQ ISR JPN JOR KAZ KGZ KHM KOR KWT LBN LKA LAO MNG MMR MYS NPL OMN PAK PHL PRK QAT SAU SGP SYR THA TJK TKM TWN UZB VNM YEM".split(" ")),
  africa: new Set("AGO BDI BEN BFA CAF CMR COD COG CIV DJI DZA EGY ERI ETH GAB GHA GIN GMB GNB GNQ KEN LBR LBY LSO MAR MDG MLI MOZ MRT MWI NAM NER NGA RWA SDN SEN SLE SOM SWZ TCD TGO TUN TZA UGA ZAF ZMB ZWE".split(" ")),
  oceania: new Set("AUS FJI NZL PNG SLB VUT".split(" ")),
};
const keep = region === "all" ? null : REGION_CODES[region.toLowerCase()];
if (region !== "all" && !keep) throw new Error("Unknown region: " + region);

const polys = (g) => g.type === "Polygon" ? [g.coordinates] : g.coordinates;
const km2 = (p) => d3.geoArea({ type: "Polygon", coordinates: p }) * 6371.0088 ** 2;
const wind = (g) => {
  const fix = (p) => d3.geoArea({ type: "Polygon", coordinates: p }) > 2 * Math.PI ? p.map((r) => r.slice().reverse()) : p;
  return g.type === "Polygon" ? { type: "Polygon", coordinates: fix(g.coordinates) } : { type: "MultiPolygon", coordinates: g.coordinates.map(fix) };
};
const unitType = (type) => {
  const t = clean(type).toLowerCase();
  if (/province/.test(t)) return "province";
  if (/state/.test(t)) return "state";
  if (/region/.test(t) || /area/.test(t)) return "region";
  if (/department/.test(t) || /departamento/.test(t)) return "department";
  if (/district/.test(t) || /district/.test(t)) return "district";
  if (/governorate/.test(t)) return "governorate";
  if (/prefecture/.test(t)) return "prefecture";
  if (/county/.test(t)) return "county";
  if (/municip/.test(t)) return "municipality";
  return "division";
};

const countries = new Map();
for (const f of src.features || []) {
  const p = f.properties || {};
  const a3 = clean(p.adm0_a3 || p.ADM0_A3);
  if (!a3 || (keep && !keep.has(a3)) || existing[a3]) continue;
  if (!countries.has(a3)) countries.set(a3, []);
  countries.get(a3).push(f);
}

for (const [a3, features] of countries) {
  const byCode = new Map();
  for (const f of features) {
    const p = f.properties || {};
    let code = clean(p.iso_3166_2 || p.code_hasc || p.postal || p.abbrev);
    if (!code || code === "-99") code = clean(p.code_local || p.gns_adm1 || p.name);
    code = String(code).replace(/[^A-Za-z0-9 -]/g, "-").replace(/\s+/g, "-").toUpperCase();
    if (!code) continue;
    const id = code.includes("-") ? code : `${a3}-${code}`;
    if (!byCode.has(id)) byCode.set(id, { id, parts: [], P: p });
    const entry = byCode.get(id);
    entry.P = p;
    entry.parts.push(...polys(f.geometry));
  }
  const feats = [...byCode.values()].map((entry) => {
    let geom;
    try {
      geom = entry.parts.length > 1 ? { type: "MultiPolygon", coordinates: pc.union(...entry.parts.map((p) => [p])) } : { type: "MultiPolygon", coordinates: entry.parts };
    } catch (_) {
      geom = { type: "MultiPolygon", coordinates: entry.parts };
    }
    return { type: "Feature", id: entry.id, properties: {}, geometry: wind(geom), P: entry.P };
  }).filter((f) => d3.geoArea(f.geometry) > 0);
  if (!feats.length) continue;

  let topo = topology({ s: { type: "FeatureCollection", features: feats.map(({ P, ...f }) => f) } }, 1e5);
  const nb = neighbors(topo.objects.s.geometries);
  topo = presimplify(topo);
  topo = simplify(topo, quantile(topo, 0.1));
  const meta = topo.objects.s.geometries.map((g, i) => {
    const f = feats[i];
    const p = f.P;
    let lab;
    try {
      const largest = polys(f.geometry).sort((a, b) => km2(b) - km2(a)).slice(0, 1);
      lab = d3.geoCentroid({ type: "MultiPolygon", coordinates: largest });
    } catch (_) { lab = [0, 0]; }
    const name = clean(p.name_en || p.name || p.admin) || g.id;
    const type = clean(p.type_en || p.type) || "division";
    return {
      id: g.id,
      n: name,
      main: true,
      cap: [],
      sr: clean(p.region || p.region_sub || "") || "",
      ll: [+(isFinite(p.latitude) ? p.latitude : lab[1]).toFixed(3), +(isFinite(p.longitude) ? p.longitude : lab[0]).toFixed(3)],
      ar: Math.round(d3.geoArea(f.geometry) * 6371.0088 ** 2),
      b: nb[i].map((j) => topo.objects.s.geometries[j].id),
    };
  });
  const sampleType = clean(features[0].properties?.type_en || features[0].properties?.type);
  const unit = unitType(sampleType);
  existing[a3] = {
    name: clean(features[0].properties?.admin || features[0].properties?.geonunit || a3),
    unit,
    units: unit + "s",
    q: `Which ${unit} is this?`,
    extra: null,
    view: null,
    topo,
    meta,
  };
  console.log(a3, meta.length, "units");
}
const outFile = path.join(__dirname, "sources/states.json");
fs.writeFileSync(outFile, JSON.stringify(existing));
console.log("total", Object.keys(existing).length, "regions", region);
