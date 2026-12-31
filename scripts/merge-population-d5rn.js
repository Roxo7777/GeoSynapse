"use strict";
const fs = require("fs");
const S = JSON.parse(fs.readFileSync("scripts/sources/states.json", "utf8"));
const D = JSON.parse(fs.readFileSync("scripts/sources/drh5n-states.json", "utf8"));

// Build map: iso3166_2 -> population
const popMap = {};
for (const st of D) {
  if (st.iso3166_2 && st.population) {
    popMap[st.iso3166_2] = parseInt(st.population, 10);
  }
}

let matched = 0;
for (const a3 of Object.keys(S)) {
  if (!S[a3] || !S[a3].meta) continue;
  for (const m of S[a3].meta) {
    if (m.pop) continue; // already has
    const pop = popMap[m.id];
    if (pop) {
      m.pop = pop;
      matched++;
    }
  }
}

fs.writeFileSync("scripts/sources/states.json", JSON.stringify(S, null, 2));
console.log("Matched and wrote:", matched, "populations from dr5hn");
