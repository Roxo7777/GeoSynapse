// Optimize data/subflags.js after scripts/build-subflags.py.
// Requires `npm install` (svgo is already a devDependency).
const fs = require("fs");
const path = require("path");
const { optimize } = require("svgo");

const file = path.join(__dirname, "../data/subflags.js");
const src = fs.readFileSync(file, "utf8");
const data = JSON.parse(src.slice(src.indexOf("=") + 1, src.lastIndexOf(";")));

for (const [code, svg] of Object.entries(data)) {
  try {
    const res = optimize(svg, {
      multipass: false,
      floatPrecision: 1,
      plugins: ["preset-default", "removeDimensions"],
    });
    data[code] = res.data;
  } catch (e) {
    console.error("svgo failed for", code, e.message);
  }
}

fs.writeFileSync(file, "window.GEO.subflags=" + JSON.stringify(data) + ";\n");
console.log("optimized", Object.keys(data).length, "flags,", Math.round(fs.statSync(file).size / 1024), "KB");
