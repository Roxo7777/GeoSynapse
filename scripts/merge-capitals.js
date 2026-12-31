"use strict";
const fs = require("fs");
const cities = require("world-cities-json").cities;
const wc = require("world-countries");

const S = JSON.parse(fs.readFileSync("scripts/sources/states.json", "utf8"));

const c3to2 = {};
for (const c of wc) c3to2[c.cca3] = c.cca2;

const cityCaps = {};
for (const c of cities) {
  if (c.capital === "admin" || c.capital === "primary") {
    if (!cityCaps[c.iso2]) cityCaps[c.iso2] = {};
    if (!cityCaps[c.iso2][c.admin_name] || c.capital === "primary") {
      cityCaps[c.iso2][c.admin_name] = c.city;
    }
  }
}

const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

let matched = 0;
for (const a3 of Object.keys(S)) {
  const v = S[a3];
  if (!v || !v.meta) continue;
  const iso2 = c3to2[a3];
  if (!iso2 || !cityCaps[iso2]) continue;
  const caps = cityCaps[iso2];
  const capNorm = {};
  for (const [k, v2] of Object.entries(caps)) capNorm[norm(k)] = v2;
  for (const m of v.meta) {
    if (m.cap && m.cap.length) continue;
    let cap = caps[m.n];
    if (!cap) cap = capNorm[norm(m.n)];
    if (cap) {
      m.cap = [cap];
      matched++;
    }
  }
}

fs.writeFileSync("scripts/sources/states.json", JSON.stringify(S, null, 2));
console.log("Matched and wrote:", matched, "capitals");

// Also add population from world-cities-json
