"use strict";

const CP1252 = new Map([
  [0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84],
  [0x2026, 0x85], [0x2020, 0x86], [0x2021, 0x87], [0x02c6, 0x88],
  [0x2030, 0x89], [0x0160, 0x8a], [0x2039, 0x8b], [0x0152, 0x8c],
  [0x017d, 0x8e], [0x2018, 0x91], [0x2019, 0x92], [0x201c, 0x93],
  [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02dc, 0x98], [0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b],
  [0x0153, 0x9c], [0x017e, 0x9e], [0x0178, 0x9f],
]);
const SUSPECT = /(?:Ã|Â|Ä|Å|â)[\u0080-\u00bf\u0152\u0153\u0160\u0161\u0178\u017d\u0192\u02c6\u02dc\u2000-\u20ac\u2122]/g;
const score = (text) => (text.match(SUSPECT) || []).length;

function fixMojibake(value) {
  if (typeof value !== "string") return value;
  let current = value;
  for (let pass = 0; pass < 4; pass++) {
    const before = score(current);
    if (!before) break;
    const bytes = [];
    let valid = true;
    for (const ch of current) {
      const cp = ch.codePointAt(0);
      if (cp <= 0xff) bytes.push(cp);
      else if (CP1252.has(cp)) bytes.push(CP1252.get(cp));
      else {
        valid = false;
        break;
      }
    }
    if (!valid) break;
    const decoded = Buffer.from(bytes).toString("utf8");
    if (decoded.includes("\ufffd") || score(decoded) >= before) break;
    current = decoded;
  }
  return current;
}

module.exports = fixMojibake;
