#!/usr/bin/env node
"use strict";
/* scripts/build-translit.js
 * Generates data/translit.js — per-country endonym transliterations for the six
 * app languages (en/es/pt-BR -> Latin, hi -> Devanagari, ar -> Arabic,
 * zh-Hans -> Han). Offline generated data: the app never calls a network API.
 *
 * Pipeline:
 *   1. source endonym = c.nat when it differs from the English name, else the
 *      first non-Latin native value in c.nv, else c.nat / c.n.
 *   2. Latin pivot     = the source when already Latin, else a curated
 *      romanization from LATIN (the build fails if one is missing).
 *   3. hi / ar / zh    = Google Translate (gtx, en -> target) on the pivot,
 *      falling back to Google Input Tools, then to the RESULT overrides.
 *      Raw engine responses are cached in scripts/sources/translit-cache.json.
 *   4. la              = the pivot, stored only when it differs from the source.
 *
 * Data shape: window.TRANSLIT = { "<A3>": { s, la?, hi?, ar?, zh? } } where a
 * missing key means "use s".
 *
 * Usage: node scripts/build-translit.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const CACHE_PATH = path.join(__dirname, "sources", "translit-cache.json");
const OUT_PATH = path.join(ROOT, "data", "translit.js");

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "data", "geo.js"), "utf8"), sandbox);
const GEO = sandbox.window.GEO;

/* Curated romanizations for sources that are not in Latin script. */
const LATIN = {
  AFG: "Afghanistan", ARE: "Al-Imarat", ARM: "Hayastan", BGD: "Bangladesh",
  BGR: "Bulgariya", BHR: "Al-Bahrain", BTN: "Druk Yul", CHN: "Zhongguo",
  COM: "Juzur al-Qamar", CYP: "Kypros", DJI: "Jibuti", DZA: "Al-Jazair",
  EGY: "Masr", ERI: "Eritrea", ESH: "As-Sahra al-Gharbiya", ETH: "Ityopiya",
  FJI: "Fiji", GEO: "Sakartvelo", GRC: "Ellada", HKG: "Xianggang",
  IND: "Bharat", IRN: "Iran", IRQ: "Al-Iraq", ISR: "Isra'il", JOR: "Al-Urdun",
  JPN: "Nihon", KOR: "Hanguk", KWT: "Al-Kuwayt", LAO: "Lao", LBN: "Lubnan",
  LBY: "Libiya", LKA: "Sri Lanka", MAC: "Aomen", MAR: "Al-Maghrib",
  MDV: "Dhivehi Raajeyge", MMR: "Myanma", MYS: "Malaysia", NPL: "Nepal",
  OMN: "Uman", PAK: "Pakistan", PRK: "Joseon", PSE: "Filastin", QAT: "Qatar",
  RUS: "Rossiya", SAU: "As-Saudiya", SDN: "As-Sudan", SGP: "Singapore",
  SOM: "As-Sumal", SRB: "Srbija", SYR: "Suriya", TCD: "Tchad", THA: "Prathet Thai",
  MRT: "Muritaniya", TUN: "Tunis",
  TJK: "Tadzhikistan", TKM: "Turkmeniya", TWN: "Taiwan", UKR: "Ukraina",
  UZB: "Uzbekistan", YEM: "Al-Yaman", BLR: "Belarus", KAZ: "Qazaqstan",
  KGZ: "Kyrgyzstan", MKD: "Makedonija", MNE: "Crna Gora", MNG: "Mongol Uls",
};

/* Forced final values, applied after the engines: "A3|lang" -> value.
 * Covers engine garbage (Latin characters leaking into Indic/Arabic output,
 * English homographs mistranslated: "island"->岛, "Jersey"->球衣, "report"...)
 * and known-weak renderings reviewed by hand. */
const RESULT = {
  "ALB|hi": "शकीपेरिया",       // Shqipëria: IME left a Latin ë behind
  "AUT|hi": "ऑस्ट्रिया",       // Österreich: leaked Ö
  "AUT|ar": "أوستريا",         // Österreich: leaked Ö
  "CZE|hi": "चेस्को",          // Česko: leaked Č
  "ESP|hi": "एस्पान्या",       // España: leaked ñ
  "HUN|hi": "मैग्यारोर्साग",   // Magyarország: broken IME output
  "HUN|ar": "المجر",           // gtx returned the adjective المجرية
  "BEL|ar": "بلجيكا",          // gtx returned the adjective بلجيكية
  "PHL|ar": "الفلبين",         // gtx returned the adjective فيلبيني
  "ISL|hi": "इस्लैंड",         // gtx translated the English word "island"
  "ISL|ar": "آيسلندا",         // gtx translated the English word "island"
  "ISL|zh": "冰岛",            // gtx returned the bare word 岛
  "JEY|zh": "泽西岛",          // gtx translated the English word "jersey"
  "TGO|hi": "टोगो",            // gtx returned the phrase चल देना
  "TJK|hi": "तजाकिस्तान",      // gtx prefixed the word "report"
  "SDN|hi": "सूडान",           // gtx prefixed यथा
  "DZA|zh": "贾扎尔",          // gtx appended "airline" (航空)
  "IRQ|zh": "伊拉克",          // gtx appended "TV station" (电视台)
  "COD|zh": "刚果民主共和国",   // gtx rendered "RD" as 路 (road)
  "ESH|zh": "西撒哈拉",        // gtx appended 圣地 (holy land)
  "BDI|hi": "बुरुंडी",         // broken nukta cluster
  "BLR|hi": "बेलारूस",         // wrong vowel in बेलोरूस
  "EST|hi": "ईस्टी",           // missing conjunct in ईसती
  "SRB|hi": "सर्बिया",         // wrong vowel in श्रीबिजा
  "SWE|hi": "स्वेरिगे",        // wrong onset in सवेरिगे
  "TCD|hi": "चाड",             // missing long vowel in चड
  "GUF|ar": "غيانا الفرنسية",   // awkward word order جويان الفرنسية
  "PYF|ar": "بولينيزيا الفرنسية", // awkward word order بولينيزي الفرنسية
  "LAO|hi": "लाओ",            // endonym ສປປລາວ via pivot "Lao"
  "LAO|ar": "لاوس",
  "LAO|zh": "老挝",
};

const BLOCKS = [
  ["arab", /[\u0600-\u06FF\u0750-\u077F]/],
  ["thaana", /[\u0780-\u07BF]/],
  ["hebr", /[\u0590-\u05FF]/],
  ["deva", /[\u0900-\u097F]/],
  ["beng", /[\u0980-\u09FF]/],
  ["guru", /[\u0A00-\u0A7F]/],
  ["taml", /[\u0B80-\u0BFF]/],
  ["thai", /[\u0E00-\u0E7F]/],
  ["lao", /[\u0E80-\u0EFF]/],
  ["khmr", /[\u1780-\u17FF]/],
  ["mymr", /[\u1000-\u109F]/],
  ["sinh", /[\u0D80-\u0DFF]/],
  ["tibt", /[\u0F00-\u0FFF]/],
  ["ethi", /[\u1200-\u137F]/],
  ["armn", /[\u0530-\u058F]/],
  ["geor", /[\u10A0-\u10FF\u2D00-\u2D2F]/],
  ["grek", /[\u0370-\u03FF]/],
  ["cyrl", /[\u0400-\u04FF]/],
  ["hani", /[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/],
  ["hang", /[\uAC00-\uD7AF\u1100-\u11FF]/],
];
function scriptOf(s) {
  for (const [k, re] of BLOCKS) if (re.test(s)) return k;
  return "latn";
}
const hasDev = (s) => /[\u0900-\u097F]/.test(s);
const hasArab = (s) => /[\u0600-\u06FF]/.test(s);
const hasHan = (s) => /[\u3400-\u4DBF\u4E00-\u9FFF]/.test(s);
const hasLatinWord = (s) => /[A-Za-z]{2,}/.test(s);

function srcOf(c) {
  if (c.nat && c.nat !== c.n) return c.nat;
  const nv = (c.nv || []).filter((v) => v[2] && v[2] !== c.n);
  const nonLatin = nv.find((v) => scriptOf(v[2]) !== "latn");
  if (nonLatin) return nonLatin[2];
  return c.nat || c.n;
}

/* Google Input Tools sometimes leaves a leading vowel sign on vowel-initial
 * words (e.g. "ellada" -> "ेल्लाडा"); promote it to an independent vowel. */
const MATRAS = {
  "\u093E": "\u0906", "\u093F": "\u0907", "\u0940": "\u0908", "\u0941": "\u0909",
  "\u0942": "\u090A", "\u0943": "\u090B", "\u0947": "\u090F", "\u0948": "\u0910",
  "\u094B": "\u0913", "\u094C": "\u0914", "\u0949": "\u0911", "\u093C": "\u095C",
};
function matraFix(s) {
  const first = s[0];
  if (first && MATRAS[first]) return MATRAS[first] + s.slice(1);
  return s;
}

let cache = {};
try {
  cache = JSON.parse(fs.readFileSync(CACHE_PATH, "utf8"));
} catch {}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function cached(key, fn) {
  if (cache[key] !== undefined) return cache[key];
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const v = await fn();
      await sleep(90);
      if (v !== undefined) {
        cache[key] = v;
        return v;
      }
      break;
    } catch (e) {
      lastErr = e;
      await sleep(600 * (attempt + 1));
    }
  }
  throw lastErr || new Error("engine failed: " + key);
}
async function gtx(tl, text, sl = "en") {
  const url =
    "https://translate.googleapis.com/translate_a/single?client=gtx&sl=" +
    sl + "&tl=" + tl + "&dt=t&q=" + encodeURIComponent(text);
  const r = await fetch(url);
  if (!r.ok) throw new Error("gtx HTTP " + r.status);
  const j = await r.json();
  const out = (j[0] || []).map((x) => x[0]).join("");
  return out || undefined;
}
async function ime(itc, text) {
  const url =
    "https://inputtools.google.com/request?text=" + encodeURIComponent(text) +
    "&itc=" + itc + "&num=3&cp=0&cs=1&ie=utf-8&oe=utf-8";
  const r = await fetch(url);
  if (!r.ok) throw new Error("ime HTTP " + r.status);
  const j = await r.json();
  if (j[0] !== "SUCCESS") return undefined;
  return j[1][0][1][0] || undefined;
}

async function translit(lang, pivot, src) {
  const ok = lang === "hi" ? hasDev : lang === "ar" ? hasArab : hasHan;
  const itc = lang === "hi" ? "hi-t-i0-und" : lang === "ar" ? "ar-t-i0-und" : "zh-t-i0-pinyin";
  const tl = lang === "zh" ? "zh-CN" : lang;
  const clean = (v) => (v ? v.replace(/[\s.]+$/g, "").trim() : v);
  let v = clean(await cached(`gtx|${lang}|${pivot}`, () => gtx(tl, pivot)));
  if (lang === "hi") v = matraFix(v);
  if (ok(v) && !hasLatinWord(v)) return v;
  if (lang !== "zh") {
    const alt = clean(await cached(`ime|${lang}|${pivot}`, () => ime(itc, pivot)));
    const fixed = lang === "hi" && alt ? matraFix(alt) : alt;
    if (fixed && ok(fixed) && !hasLatinWord(fixed)) return fixed;
  }
  if (src !== pivot) {
    const auto = clean(await cached(`gtxa|${lang}|${src}`, () => gtx(tl, src, "auto")));
    if (auto && ok(auto) && !hasLatinWord(auto)) return auto;
  }
  throw new Error(`no ${lang} transliteration for pivot "${pivot}" (src "${src}")`);
}

(async () => {
  /* Validate every source/pivot offline before touching the network. */
  const jobs = [];
  const missing = [];
  for (const c of GEO.countries) {
    const src = srcOf(c);
    const sc = scriptOf(src);
    const pivot = sc === "latn" ? src : LATIN[c.id];
    if (!pivot) {
      missing.push(`${c.id}: ${src}`);
      continue;
    }
    jobs.push({ c, src, sc, pivot });
  }
  if (missing.length) {
    throw new Error("missing Latin romanization for:\n  " + missing.join("\n  "));
  }

  const out = {};
  const problems = [];
  try {
    for (const { c, src, sc, pivot } of jobs) {
      const rec = { s: src };
      if (sc !== "latn") rec.la = pivot;
      if (sc !== "deva") {
        try {
          const v = RESULT[`${c.id}|hi`] || (await translit("hi", pivot, src));
          if (v !== src) rec.hi = v;
        } catch (e) {
          problems.push(`${c.id} hi: ${e.message}`);
        }
      }
      if (sc !== "arab") {
        try {
          const v = RESULT[`${c.id}|ar`] || (await translit("ar", pivot, src));
          if (v !== src) rec.ar = v;
        } catch (e) {
          problems.push(`${c.id} ar: ${e.message}`);
        }
      }
      if (sc === "hani") {
        if (c.id === "TWN") rec.zh = "\u53F0\u6E7E"; // 台灣 -> simplified 台湾
      } else {
        try {
          const v = RESULT[`${c.id}|zh`] || (await translit("zh", pivot, src));
          if (v !== src) rec.zh = v;
        } catch (e) {
          problems.push(`${c.id} zh: ${e.message}`);
        }
      }
      for (const l of ["hi", "ar", "zh"]) {
        if (RESULT[`${c.id}|${l}`]) rec[l] = RESULT[`${c.id}|${l}`];
      }
      out[c.id] = rec;
      process.stdout.write(".");
    }
  } finally {
    fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 1));
  }
  process.stdout.write("\n");

  const lines = Object.entries(out).map(([id, rec]) => "  " + JSON.stringify(id) + ":" + JSON.stringify(rec));
  fs.writeFileSync(
    OUT_PATH,
    "/* Generated by scripts/build-translit.js — endonym transliterations per script.\n" +
      "   Keys: s = source endonym, la/hi/ar/zh = value when it differs from s. */\n" +
      "window.TRANSLIT = {\n" + lines.join(",\n") + "\n};\n"
  );

  console.log("countries:", Object.keys(out).length, "->", OUT_PATH);
  if (problems.length) {
    console.log("PROBLEMS (" + problems.length + "):");
    for (const p of problems) console.log("  " + p);
  }
  for (const id of ["IND", "DEU", "EGY", "JPN", "RUS", "FRA", "TWN", "NPL", "SAU", "CHN", "USA", "NZL", "GRC", "THA"]) {
    const r = out[id];
    if (r) console.log(id, JSON.stringify(r));
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
