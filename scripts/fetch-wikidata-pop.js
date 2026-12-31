"use strict";
const fs = require("fs");
const https = require("https");

const D = JSON.parse(fs.readFileSync("scripts/sources/drh5n-states.json", "utf8"));
const S = JSON.parse(fs.readFileSync("scripts/sources/states.json", "utf8"));

// Find states missing population
const missing = D.filter(st => st.population === null || st.population === undefined);
console.log("Missing population:", missing.length);

// Build map of iso3166_2 -> wikiDataId for missing
const toFetch = missing.filter(st => st.wikiDataId);
console.log("With wikiDataId:", toFetch.length);

// Fetch in batches of 50
function fetchBatch(ids) {
  return new Promise((resolve, reject) => {
    const url = "https://www.wikidata.org/w/api.php?action=wbgetentities&ids=" + ids.join("|") + "&props=claims&format=json";
    https.get(url, { headers: { "User-Agent": "GeoSynapse/1.0" } }, (res) => {
      let data = "";
      res.on("data", (chunk) => data += chunk);
      res.on("end", () => {
        try { resolve(JSON.parse(data)); }
        catch (e) { reject(e); }
      });
    }).on("error", reject);
  });
}

(async () => {
  const popMap = {};
  for (let i = 0; i < toFetch.length; i += 20) {
    const batch = toFetch.slice(i, i + 20);
    const ids = batch.map(st => st.wikiDataId);
    try {
      const result = await fetchBatch(ids);
      for (const st of batch) {
        const entity = result.entities[st.wikiDataId];
        if (entity && entity.claims && entity.claims.P1082) {
          // Get the latest population (sort by time qualifier)
          const claims = entity.claims.P1082;
          let latest = null;
          let latestTime = "";
          for (const claim of claims) {
            const val = claim.mainsnak.datavalue.value.amount;
            const time = claim.qualifiers && claim.qualifiers.P585 ? claim.qualifiers.P585[0].datavalue.value.time : "";
            if (time > latestTime) {
              latestTime = time;
              latest = val;
            }
          }
          if (latest) {
            popMap[st.iso3166_2] = parseInt(latest.replace("+", ""), 10);
          }
        }
      }
      console.log(`Batch ${Math.floor(i/50)+1}/${Math.ceil(toFetch.length/50)} done, found ${Object.keys(popMap).length} so far`);
    } catch (e) {
      console.error("Batch error:", e.message);
    }
    // Rate limit
    await new Promise(r => setTimeout(r, 500));
  }

  // Merge into states.json
  let matched = 0;
  for (const a3 of Object.keys(S)) {
    if (!S[a3] || !S[a3].meta) continue;
    for (const m of S[a3].meta) {
      if (m.pop) continue;
      const pop = popMap[m.id];
      if (pop) {
        m.pop = pop;
        matched++;
      }
    }
  }

  fs.writeFileSync("scripts/sources/states.json", JSON.stringify(S, null, 2));
  console.log("Total matched from Wikidata:", matched);
  console.log("Total in popMap:", Object.keys(popMap).length);
})();
