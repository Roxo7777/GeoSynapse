"use strict";
const fs = require("fs");
const S = JSON.parse(fs.readFileSync("scripts/sources/states.json", "utf8"));

function setCap(a3, id, cap) {
  if (!S[a3]) return;
  const m = S[a3].meta.find(x => x.id === id);
  if (m && (!m.cap || !m.cap.length)) m.cap = [cap];
}

// France overseas departments (codes differ in states.json)
setCap("FRA", "FR-GF", "Cayenne");
setCap("FRA", "FR-MQ", "Fort-de-France");
setCap("FRA", "FR-GP", "Basse-Terre");
setCap("FRA", "FR-RE", "Saint-Denis");
setCap("FRA", "FR-YT", "Mamoudzou");

// Spain - add missing provinces
const esMore = {
  "ES-HU": "Huesca", "ES-GI": "Girona", "ES-BA": "Badajoz", "ES-CA": "Cádiz", "ES-CC": "Cáceres",
  "ES-H": "Huelva", "ES-B": "Barcelona", "ES-CS": "Castellón", "ES-A": "Alicante", "ES-AL": "Almería",
  "ES-GR": "Granada", "ES-C": "A Coruña", "ES-BI": "Bilbao", "ES-AB": "Albacete", "ES-CU": "Cuenca",
  "ES-BU": "Burgos", "ES-AV": "Ávila", "ES-CR": "Ciudad Real", "ES-CO": "Córdoba", "ES-GU": "Guadalajara"
};
for (const [id, cap] of Object.entries(esMore)) setCap("ESP", id, cap);

// Italy
setCap("ITA", "IT-PI", "Pisa");

// Germany
setCap("DEU", "DE-HB", "Bremen");

// Argentina
setCap("ARG", "AR-V", "Ushuaia");

fs.writeFileSync("scripts/sources/states.json", JSON.stringify(S, null, 2));
console.log("Fixed remaining capitals");
