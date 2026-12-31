"use strict";
const fs = require("fs");
const cities = require("world-cities-json").cities;
const wc = require("world-countries");
const S = JSON.parse(fs.readFileSync("scripts/sources/states.json", "utf8"));

const c3to2 = {};
for (const c of wc) c3to2[c.cca3] = c.cca2;

const cityPop = {};
for (const c of cities) {
  if (c.capital === "admin" || c.capital === "primary") {
    if (!cityPop[c.iso2]) cityPop[c.iso2] = {};
    if (!cityPop[c.iso2][c.admin_name] || c.capital === "primary") {
      cityPop[c.iso2][c.admin_name] = c.population;
    }
  }
}

const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

let matched = 0;
for (const a3 of Object.keys(S)) {
  const v = S[a3];
  if (!v || !v.meta) continue;
  const iso2 = c3to2[a3];
  if (!iso2 || !cityPop[iso2]) continue;
  const pops = cityPop[iso2];
  const popNorm = {};
  for (const [k, v2] of Object.entries(pops)) popNorm[norm(k)] = v2;
  for (const m of v.meta) {
    if (m.pop) continue; // already has
    let pop = pops[m.n];
    if (!pop) pop = popNorm[norm(m.n)];
    if (pop) {
      m.pop = parseInt(pop, 10);
      matched++;
    }
  }
}

fs.writeFileSync("scripts/sources/states.json", JSON.stringify(S, null, 2));
console.log("Matched and wrote:", matched, "populations");
