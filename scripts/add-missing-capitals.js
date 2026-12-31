"use strict";
const fs = require("fs");
const S = JSON.parse(fs.readFileSync("scripts/sources/states.json", "utf8"));

const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function setCap(a3, id, cap) {
  if (!S[a3]) return;
  const m = S[a3].meta.find(x => x.id === id);
  if (m && (!m.cap || !m.cap.length)) m.cap = [cap];
}

// France departments (101)
const frDepts = {
  "FR-01": "Bourg-en-Bresse", "FR-02": "Laon", "FR-03": "Moulins", "FR-04": "Digne-les-Bains", "FR-05": "Gap",
  "FR-06": "Nice", "FR-07": "Privas", "FR-08": "Charleville-Mézières", "FR-09": "Foix", "FR-10": "Troyes",
  "FR-11": "Carcassonne", "FR-12": "Rodez", "FR-13": "Marseille", "FR-14": "Caen", "FR-15": "Aurillac",
  "FR-16": "Angoulême", "FR-17": "La Rochelle", "FR-18": "Bourges", "FR-19": "Tulle", "FR-2A": "Ajaccio",
  "FR-2B": "Bastia", "FR-21": "Dijon", "FR-22": "Saint-Brieuc", "FR-23": "Guéret", "FR-24": "Périgueux",
  "FR-25": "Besançon", "FR-26": "Valence", "FR-27": "Évreux", "FR-28": "Chartres", "FR-29": "Quimper",
  "FR-30": "Nîmes", "FR-31": "Toulouse", "FR-32": "Auch", "FR-33": "Bordeaux", "FR-34": "Montpellier",
  "FR-35": "Rennes", "FR-36": "Châteauroux", "FR-37": "Tours", "FR-38": "Grenoble", "FR-39": "Lons-le-Saunier",
  "FR-40": "Mont-de-Marsan", "FR-41": "Blois", "FR-42": "Saint-Étienne", "FR-43": "Le Puy-en-Velay", "FR-44": "Nantes",
  "FR-45": "Orléans", "FR-46": "Cahors", "FR-47": "Agen", "FR-48": "Mende", "FR-49": "Angers",
  "FR-50": "Saint-Lô", "FR-51": "Châlons-en-Champagne", "FR-52": "Chaumont", "FR-53": "Laval", "FR-54": "Nancy",
  "FR-55": "Bar-le-Duc", "FR-56": "Vannes", "FR-57": "Metz", "FR-58": "Nevers", "FR-59": "Lille",
  "FR-60": "Beauvais", "FR-61": "Alençon", "FR-62": "Arras", "FR-63": "Clermont-Ferrand", "FR-64": "Pau",
  "FR-65": "Tarbes", "FR-66": "Perpignan", "FR-67": "Strasbourg", "FR-68": "Colmar", "FR-69": "Lyon",
  "FR-70": "Vesoul", "FR-71": "Mâcon", "FR-72": "Le Mans", "FR-73": "Chambéry", "FR-74": "Annecy",
  "FR-75": "Paris", "FR-76": "Rouen", "FR-77": "Melun", "FR-78": "Versailles", "FR-79": "Niort",
  "FR-80": "Amiens", "FR-81": "Albi", "FR-82": "Montauban", "FR-83": "Toulon", "FR-84": "Avignon",
  "FR-85": "La Roche-sur-Yon", "FR-86": "Poitiers", "FR-87": "Limoges", "FR-88": "Épinal", "FR-89": "Auxerre",
  "FR-90": "Belfort", "FR-91": "Évry", "FR-92": "Nanterre", "FR-93": "Bobigny", "FR-94": "Créteil",
  "FR-95": "Pontoise", "FR-971": "Basse-Terre", "FR-972": "Fort-de-France", "FR-973": "Cayenne",
  "FR-974": "Saint-Denis", "FR-976": "Mamoudzou"
};
for (const [id, cap] of Object.entries(frDepts)) setCap("FRA", id, cap);

// Japan prefectures (47)
const jpPrefs = {
  "JP-01": "Sapporo", "JP-02": "Aomori", "JP-03": "Morioka", "JP-04": "Sendai", "JP-05": "Akita",
  "JP-06": "Yamagata", "JP-07": "Fukushima", "JP-08": "Mito", "JP-09": "Utsunomiya", "JP-10": "Maebashi",
  "JP-11": "Saitama", "JP-12": "Chiba", "JP-13": "Tokyo", "JP-14": "Yokohama", "JP-15": "Niigata",
  "JP-16": "Toyama", "JP-17": "Kanazawa", "JP-18": "Fukui", "JP-19": "Kōfu", "JP-20": "Nagano",
  "JP-21": "Gifu", "JP-22": "Shizuoka", "JP-23": "Nagoya", "JP-24": "Tsu", "JP-25": "Ōtsu",
  "JP-26": "Kyoto", "JP-27": "Osaka", "JP-28": "Kobe", "JP-29": "Nara", "JP-30": "Wakayama",
  "JP-31": "Tottori", "JP-32": "Matsue", "JP-33": "Okayama", "JP-34": "Hiroshima", "JP-35": "Yamaguchi",
  "JP-36": "Tokushima", "JP-37": "Takamatsu", "JP-38": "Matsuyama", "JP-39": "Kōchi", "JP-40": "Fukuoka",
  "JP-41": "Saga", "JP-42": "Nagasaki", "JP-43": "Kumamoto", "JP-44": "Ōita", "JP-45": "Miyazaki",
  "JP-46": "Kagoshima", "JP-47": "Naha"
};
for (const [id, cap] of Object.entries(jpPrefs)) setCap("JPN", id, cap);

// Spain provinces/autonomous communities (52)
const esProvs = {
  "ES-A": "Alicante", "ES-AB": "Albacete", "ES-AL": "Almería", "ES-AN": "Andorra", "ES-AV": "Ávila",
  "ES-B": "Barcelona", "ES-BA": "Badajoz", "ES-BI": "Bilbao", "ES-BU": "Burgos", "ES-C": "A Coruña",
  "ES-CA": "Cádiz", "ES-CB": "Santander", "ES-CC": "Cáceres", "ES-CE": "Ceuta", "ES-CL": "Castellón",
  "ES-CM": "Ciudad Real", "ES-CN": "Córdoba", "ES-CO": "La Coruña", "ES-CR": "Ciudad Real", "ES-CS": "Castellón",
  "ES-CT": "Barcelona", "ES-CU": "Cuenca", "ES-EX": "Badajoz", "ES-GA": "Girona", "ES-GC": "Las Palmas",
  "ES-GI": "Girona", "ES-GR": "Granada", "ES-GU": "Guadalajara", "ES-H": "Huelva", "ES-HU": "Huesca",
  "ES-IB": "Palma", "ES-J": "Jaén", "ES-LE": "León", "ES-LO": "Logroño", "ES-LU": "Lugo", "ES-M": "Madrid",
  "ES-MA": "Málaga", "ES-ML": "Melilla", "ES-MU": "Murcia", "ES-NA": "Pamplona", "ES-NC": "Pamplona",
  "ES-OR": "Ourense", "ES-P": "Palencia", "ES-PM": "Palma", "ES-PO": "Pontevedra", "ES-PV": "Vitoria-Gasteiz",
  "ES-RI": "Logroño", "ES-S": "Santander", "ES-SA": "Salamanca", "ES-SE": "Seville", "ES-SG": "Segovia",
  "ES-SO": "Soria", "ES-SS": "Donostia-San Sebastián", "ES-T": "Tarragona", "ES-TE": "Teruel", "ES-TF": "Santa Cruz de Tenerife",
  "ES-TO": "Toledo", "ES-V": "Valencia", "ES-VA": "Valladolid", "ES-VC": "Valencia", "ES-VI": "Vitoria-Gasteiz",
  "ES-Z": "Zaragoza", "ES-ZA": "Zamora"
};
// Clean up: use canonical ISO 3166-2 codes for Spain
const esCanon = {
  "ES-AN": "Seville", "ES-AR": "Zaragoza", "ES-AS": "Oviedo", "ES-CB": "Santander", "ES-CE": "Ceuta",
  "ES-CL": "Castellón de la Plana", "ES-CM": "Ciudad Real", "ES-CN": "Córdoba", "ES-CT": "Barcelona",
  "ES-EX": "Mérida", "ES-GA": "Santiago de Compostela", "ES-GC": "Las Palmas", "ES-IB": "Palma",
  "ES-J": "Jaén", "ES-L": "Lleida", "ES-LE": "León", "ES-LO": "Logroño", "ES-LU": "Lugo",
  "ES-M": "Madrid", "ES-MA": "Málaga", "ES-MC": "Murcia", "ES-MD": "Madrid", "ES-ML": "Melilla",
  "ES-MU": "Murcia", "ES-NA": "Pamplona", "ES-NC": "Pamplona", "ES-O": "Oviedo", "ES-OR": "Ourense",
  "ES-P": "Palencia", "ES-PM": "Palma", "ES-PO": "Pontevedra", "ES-PV": "Vitoria-Gasteiz",
  "ES-RI": "Logroño", "ES-S": "Santander", "ES-SA": "Salamanca", "ES-SE": "Seville",
  "ES-SG": "Segovia", "ES-SO": "Soria", "ES-SS": "Donostia-San Sebastián", "ES-T": "Tarragona",
  "ES-TE": "Teruel", "ES-TF": "Santa Cruz de Tenerife", "ES-TO": "Toledo", "ES-V": "Valencia",
  "ES-VA": "Valladolid", "ES-VI": "Vitoria-Gasteiz", "ES-Z": "Zaragoza", "ES-ZA": "Zamora"
};
for (const [id, cap] of Object.entries(esCanon)) setCap("ESP", id, cap);

// Italy provinces (110) - use province capitals
const itProvs = {
  "IT-AG": "Agrigento", "IT-AL": "Alessandria", "IT-AN": "Ancona", "IT-AO": "Aosta", "IT-AP": "Ascoli Piceno",
  "IT-AQ": "L'Aquila", "IT-AR": "Arezzo", "IT-AT": "Asti", "IT-AV": "Avellino", "IT-BA": "Bari",
  "IT-BG": "Bergamo", "IT-BI": "Biella", "IT-BL": "Belluno", "IT-BN": "Benevento", "IT-BO": "Bologna",
  "IT-BR": "Brindisi", "IT-BS": "Brescia", "IT-BT": "Barletta", "IT-BZ": "Bolzano", "IT-CA": "Cagliari",
  "IT-CB": "Campobasso", "IT-CE": "Caserta", "IT-CH": "Chieti", "IT-CI": "Carbonia", "IT-CL": "Caltanissetta",
  "IT-CN": "Cuneo", "IT-CO": "Como", "IT-CR": "Cremona", "IT-CS": "Cosenza", "IT-CT": "Catania",
  "IT-CZ": "Catanzaro", "IT-EN": "Enna", "IT-FC": "Forlì-Cesena", "IT-FE": "Ferrara", "IT-FG": "Foggia",
  "IT-FI": "Florence", "IT-FM": "Fermo", "IT-FR": "Frosinone", "IT-GE": "Genoa", "IT-GO": "Gorizia",
  "IT-GR": "Grosseto", "IT-IM": "Imperia", "IT-IS": "Isernia", "IT-KR": "Crotone", "IT-LC": "Lecco",
  "IT-LE": "Lecce", "IT-LI": "Livorno", "IT-LO": "Lodi", "IT-LT": "Latina", "IT-LU": "Lucca",
  "IT-MB": "Monza", "IT-MC": "Macerata", "IT-ME": "Messina", "IT-MI": "Milan", "IT-MN": "Mantua",
  "IT-MO": "Modena", "IT-MS": "Massa", "IT-MT": "Matera", "IT-NA": "Naples", "IT-NO": "Novara",
  "IT-NU": "Nuoro", "IT-OG": "Ogliastra", "IT-OR": "Oristano", "IT-OT": "Olbia-Tempio", "IT-PA": "Palermo",
  "IT-PC": "Piacenza", "IT-PD": "Padua", "IT-PE": "Pescara", "IT-PG": "Perugia", "IT-PN": "Pordenone",
  "IT-PO": "Prato", "IT-PR": "Parma", "IT-PT": "Pistoia", "IT-PU": "Pesaro", "IT-PV": "Pavia",
  "IT-PZ": "Potenza", "IT-RA": "Ravenna", "IT-RC": "Reggio Calabria", "IT-RE": "Reggio Emilia",
  "IT-RG": "Ragusa", "IT-RI": "Rieti", "IT-RM": "Rome", "IT-RN": "Rimini", "IT-RO": "Rovigo",
  "IT-SA": "Salerno", "IT-SI": "Siena", "IT-SO": "Sondrio", "IT-SP": "La Spezia", "IT-SR": "Syracuse",
  "IT-SS": "Sassari", "IT-SV": "Savona", "IT-TA": "Taranto", "IT-TE": "Teramo", "IT-TN": "Trento",
  "IT-TO": "Turin", "IT-TP": "Trapani", "IT-TR": "Terni", "IT-TS": "Trieste", "IT-TV": "Treviso",
  "IT-UD": "Udine", "IT-VA": "Varese", "IT-VB": "Verbano-Cusio-Ossola", "IT-VC": "Vercelli",
  "IT-VE": "Venice", "IT-VI": "Vicenza", "IT-VR": "Verona", "IT-VS": "Medio Campidano", "IT-VT": "Viterbo",
  "IT-VV": "Vibo Valentia"
};
for (const [id, cap] of Object.entries(itProvs)) setCap("ITA", id, cap);

// UK - this is complex, skip for now

// Save
fs.writeFileSync("scripts/sources/states.json", JSON.stringify(S, null, 2));
console.log("Added capitals for FRA, JPN, ESP, ITA");
