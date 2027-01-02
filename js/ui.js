"use strict";

const SH = {
  el: $("#sheet"),
  head: $("#sheetHead"),
  top: $("#sheetTop"),
  body: $("#sheetBody"),
  foot: $("#sheetFoot"),
  kind: null,
  state: null,
  pos: null,
  onClose: null,
};
function sheetOpen(kind, top, body, { snap = "full", onClose, foot = "" } = {}) {
  closeVolPop();
  const was = !SH.el.hidden && SH.state !== "closed";
  if (SH.onClose && kind !== SH.kind) {
    const f = SH.onClose;
    SH.onClose = null;
    f();
  }
  SH.kind = kind;
  SH.onClose = onClose || null;
  SH.top.innerHTML = top;
  SH.body.innerHTML = body;
  SH.foot.innerHTML = foot;
  SH.foot.hidden = !foot;
  SH.body.scrollTop = 0;
  SH.el.hidden = false;
  if (isPhone()) {
    document.body.classList.add("sheet-up");
    SH.el.style.left = SH.el.style.top = "";
    SH.el.style.maxHeight = "";
    SH.el.classList.toggle("tall", kind === "search");
    fitTall();
    if (!was) {
      SH.el.classList.remove("anim");
      SH.el.style.transform = `translateY(${innerHeight}px)`;
      SH.el.offsetHeight;
    }
    requestAnimationFrame(() => snapTo(snap));
  } else {
    SH.el.style.transform = "";
    SH.el.classList.remove("peek", "tall");
    SH.el.style.height = "";
    SH.state = "full";
    if (!SH.pos) SH.pos = { x: 16, y: 68 };
    placeDesk();
    if (!was && !reduced())
      SH.el.animate(
        [
          { opacity: 0, transform: "translateY(8px)" },
          { opacity: 1, transform: "none" },
        ],
        { duration: 200, easing: "ease-out" },
      );
    setInset();
  }
  $$("[data-close]", SH.el).forEach((b) => (b.onclick = sheetClose));
}

const EASE = "cubic-bezier(.2,.8,.2,1)";
function sheetResize(h0) {
  if (reduced() || SH.el.hidden || SH.el.classList.contains("tall")) return;
  const h1 = SH.el.getBoundingClientRect().height;
  if (Math.abs(h1 - h0) < 2) return;
  SH.el.animate([{ height: h0 + "px" }, { height: h1 + "px" }], { duration: 320, easing: EASE });
}
function fitTall() {
  if (!SH.el.classList.contains("tall") || !isPhone()) {
    SH.el.style.height = "";
    return;
  }
  const v = window.visualViewport;
  SH.el.style.top = (v ? v.offsetTop : 0) + "px";
  SH.el.style.height = (v ? v.height : innerHeight) + "px";
}
if (window.visualViewport) {
  visualViewport.addEventListener("resize", fitTall);
  visualViewport.addEventListener("scroll", fitTall);
}
addEventListener("resize", () => setTimeout(fitTall));
function placeDesk() {
  const w = SH.el.offsetWidth || 380;
  SH.pos.x = Math.max(8, Math.min(innerWidth - w - 8, SH.pos.x));
  SH.pos.y = Math.max(8, Math.min(innerHeight - 80, SH.pos.y));
  SH.el.style.left = SH.pos.x + "px";
  SH.el.style.top = SH.pos.y + "px";
  SH.el.style.maxHeight = `calc(100dvh - ${SH.pos.y + 16}px)`;
}
function peekY() {
  const H = SH.el.offsetHeight;
  const pe = SH.body.querySelector("[data-peek-end]");
  const vis = pe ? pe.offsetTop + pe.offsetHeight + 12 : SH.head.offsetHeight;
  return Math.max(0, H - vis);
}
function curY() {
  const m = /translateY\(([-\d.]+)px\)/.exec(SH.el.style.transform);
  return m ? +m[1] : 0;
}
function snapTo(s) {
  SH.state = s;
  SH.el.classList.add("anim");
  const H = SH.el.offsetHeight;
  const y = s === "full" ? 0 : s === "peek" ? peekY() : H + 40;
  SH.el.style.transform = `translateY(${y}px)`;
  SH.el.classList.toggle("peek", s === "peek");
  if (s === "closed")
    setTimeout(() => {
      if (SH.state === "closed") SH.el.hidden = true;
    }, 360);
  setInset();
}
function sheetClose() {
  if (SH.el.hidden || SH.state === "closed") return;
  if (typeof SND !== "undefined" && S.settings.sound) SND.play("close");
  const f = SH.onClose;
  SH.onClose = null;
  SH.kind = null;
  document.body.classList.remove("sheet-up");
  if (isPhone()) snapTo("closed");
  else {
    SH.el.hidden = true;
    SH.state = "closed";
    setInset();
  }
  f && f();
}
function setInset() {
  if (SH.el.hidden || SH.state === "closed") {
    M.inset = { top: 0, right: 0, bottom: 0, left: 0 };
    return;
  }
  if (isPhone()) {
    const H = SH.el.offsetHeight;
    const vis = SH.state === "peek" ? H - peekY() : H;
    M.inset = { top: 64, right: 0, bottom: Math.min(vis, M.h * 0.72), left: 0 };
  } else {
    const r = SH.el.getBoundingClientRect();
    M.inset =
      r.left + r.width / 2 < M.w / 2
        ? { top: 0, right: 70, bottom: 0, left: r.right + 8 }
        : { top: 0, right: M.w - r.left + 8, bottom: 0, left: 0 };
  }
}
(function dragSheet() {
  let sy,
    sx,
    st,
    start,
    dragging = false,
    moved = false,
    lastY,
    lastT,
    vel = 0;
  SH.head.addEventListener("pointerdown", (e) => {
    if (SH.el.classList.contains("tall")) return;
    if (e.target.closest("button,input,a,label")) return;
    dragging = true;
    moved = false;
    sx = e.clientX;
    sy = e.clientY;
    lastY = sy;
    lastT = performance.now();
    vel = 0;
    try {
      SH.head.setPointerCapture(e.pointerId);
    } catch (_) {}
    if (isPhone()) {
      SH.el.classList.remove("anim");
      st = curY();
    } else {
      start = { ...SH.pos };
      SH.el.classList.add("drag");
    }
  });
  SH.head.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    if (Math.abs(e.clientY - sy) + Math.abs(e.clientX - sx) > 4) moved = true;
    if (isPhone()) {
      SH.el.style.transform = `translateY(${Math.max(0, st + e.clientY - sy)}px)`;
      const now = performance.now();
      vel = (e.clientY - lastY) / Math.max(1, now - lastT);
      lastY = e.clientY;
      lastT = now;
    } else {
      SH.pos.x = start.x + e.clientX - sx;
      SH.pos.y = start.y + e.clientY - sy;
      placeDesk();
    }
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    SH.el.classList.remove("drag");
    if (!isPhone()) {
      setInset();
      return;
    }
    const canPeek = SH.kind === "country";
    if (!moved) {
      snapTo(SH.state === "peek" ? "full" : canPeek ? "peek" : "full");
      return;
    }
    const y = curY(),
      H = SH.el.offsetHeight,
      py = canPeek ? peekY() : null;
    if (vel > 0.9 || y > (canPeek ? py + 70 : H * 0.35)) {
      sheetClose();
      return;
    }
    if (!canPeek || vel < -0.4) {
      snapTo("full");
      return;
    }
    snapTo(y < py / 2 ? "full" : "peek");
  };
  SH.head.addEventListener("pointerup", end);
  SH.head.addEventListener("pointercancel", end);
  let ty = null;
  SH.body.addEventListener(
    "touchstart",
    (e) => {
      ty = SH.body.scrollTop <= 0 ? e.touches[0].clientY : null;
    },
    { passive: true },
  );
  SH.body.addEventListener(
    "touchmove",
    (e) => {
      if (ty != null && isPhone() && SH.state === "full" && e.touches[0].clientY - ty > 90) {
        ty = null;
        SH.kind === "country" ? snapTo("peek") : sheetClose();
      }
    },
    { passive: true },
  );
})();

let toastT;
function toast(msg) {
  if (typeof SND !== "undefined" && S.settings.sound) SND.play("toast");
  const o = $(".toast");
  o && o.remove();
  const t = document.createElement("div");
  t.className = "toast";
  t.setAttribute("role", "status");
  t.innerHTML = `<i></i><span>${esc(msg)}</span>`;
  document.body.appendChild(t);
  clearTimeout(toastT);
  toastT = setTimeout(() => t.remove(), 2800);
}

const TIERS = ["Bronze", "Silver", "Gold"];

const sMast = (m) => () =>
  Object.keys(S.prog[m] || {}).filter((id) => C.has(id) && mastered(m, id)).length;
const BADGES = [
  {
    id: "games",
    sh: "circle",
    t: "Quiz runner",
    d: (n) => tf(n > 1 ? "Finish {} quizzes" : "Finish {} quiz", n),
    ic: "check",
    v: () => Math.max(S.games || 0, S.sessions.length),
    at: [5, 50, 250],
  },
  {
    id: "streak",
    sh: "shield",
    t: "On fire",
    d: (n) => tf("{} right in a row, across games", n),
    ic: "bolt",
    v: () => S.best || 0,
    at: [15, 40, 100],
  },
  {
    id: "perfect",
    sh: "seal",
    t: "Flawless",
    d: (n) => tf(n > 1 ? "{} perfect rounds of 10+" : "{} perfect round of 10+", n),
    ic: "star",
    v: () =>
      Math.max(
        S.perfects || 0,
        S.sessions.filter((x) => x.total >= 10 && x.correct === x.total).length,
      ),
    at: [3, 15, 50],
  },
  {
    id: "answers",
    sh: "oct",
    t: "Sharpshooter",
    d: (n) => tf("{} correct answers", nf.format(n)),
    ic: "target",
    v: () => S.tot.c || 0,
    at: [250, 1500, 5000],
  },
  {
    id: "locate",
    sh: "hex",
    t: "Cartographer",
    d: (n) => tf("Locate {} countries", n),
    ic: "locate",
    v: sMast("locate"),
    at: [40, 100, 150],
  },
  {
    id: "identify",
    sh: "diamond",
    t: "Shape spotter",
    d: (n) => tf("Identify {} countries", n),
    ic: "identify",
    v: sMast("identify"),
    at: [40, 100, 150],
  },
  {
    id: "flags",
    sh: "square",
    t: "Flag expert",
    d: (n) => tf("Master {} flags", n),
    ic: "flags",
    v: sMast("flags"),
    at: [40, 100, 150],
  },
  {
    id: "capitals",
    sh: "pent",
    t: "Capital minded",
    d: (n) => tf("Master {} capitals", n),
    ic: "capitals",
    v: sMast("capitals"),
    at: [40, 90, 140],
  },
  {
    id: "languages",
    sh: "hex",
    t: "Polyglot",
    d: (n) => tf("Master {} in Languages", n),
    ic: "languages",
    v: sMast("languages"),
    at: [25, 60, 110],
  },
  {
    id: "currencies",
    sh: "oct",
    t: "Money talks",
    d: (n) => tf("Master {} currencies", n),
    ic: "currencies",
    v: sMast("currencies"),
    at: [40, 100, 150],
  },
  {
    id: "neighbours",
    sh: "pent",
    t: "Good neighbour",
    d: (n) => tf("Master {} in Neighbors", n),
    ic: "neighbours",
    v: sMast("neighbours"),
    at: [25, 70, 140],
  },
  {
    id: "explorer",
    sh: "diamond",
    t: "Explorer",
    d: (n) => tf("Open {} countries", n),
    ic: "compass",
    v: () => S.viewed.length,
    at: [50, 120, 200],
  },
  {
    id: "days",
    sh: "shield",
    t: "Daily habit",
    d: (n) => tf("{}-day streak", n),
    ic: "flame",
    v: () => Math.max(S.bestDays || 0, dayStreak()),
    at: [7, 30, 100],
  },
  {
    id: "daily",
    sh: "square",
    t: "Challenger",
    d: (n) => tf(n > 1 ? "{} daily challenges" : "{} daily challenge", n),
    ic: "daily",
    v: () => Object.keys(S.daily).length,
    at: [5, 30, 100],
  },
  {
    id: "level",
    sh: "seal",
    t: "Climber",
    d: (n) => tf("Reach level {}", n),
    ic: "trophy",
    v: () => lvlInfo(S.xp).n,
    at: [10, 20, 35],
  },
];
const tierOf = (b) => {
  const v = b.v();
  return b.at.filter((x) => v >= x).length;
};
const badgeTier = (b) => Math.max((S.badges2 || {})[b.id] || 0, tierOf(b));

function checkBadges() {
  if (!S.badges2) {
    S.badges2 = {};
    for (const b of BADGES) S.badges2[b.id] = tierOf(b);
    save();
    return [];
  }
  const got = [];
  for (const b of BADGES) {
    const t = tierOf(b);
    if (t > (S.badges2[b.id] || 0)) {
      S.badges2[b.id] = t;
      got.push([b, t]);
    }
  }
  if (got.length) save();
  return got;
}

let ringHold = false;
function renderChrome() {
  const L = lvlInfo(S.xp);
  if (!ringHold) {
    $("#meLvl").textContent = L.n;
    $("#meRing").style.strokeDasharray = `${L.pct} 100`;
  }
  {
    const j = PJ.find((x) => x[0] === S.settings.proj) || PJ[0];
    $("#btnProj").textContent = j[1];
    $("#btnProj").setAttribute("aria-label", tf("Map view: {}", translateAppText(j[2])));
  }
  $("#dailyDot").hidden = !!S.daily[todayKey()];
}

function countryBlock(c, { right = "", extra = "", fact = true } = {}) {
  const LMAX = 5,
    more = c.l.length > LMAX + 1;
  const lang = more
    ? `${esc(c.l.slice(0, LMAX).join(", "))}<span class="lmore" hidden>, ${esc(c.l.slice(LMAX).join(", "))}</span> <button class="pill lbtn" data-lmore>+${c.l.length - LMAX}</button>`
    : esc(c.l.join(", "));
  const fav = isFav(c.id);
  return `<div class="info">
    <div class="info-h"><button class="flagbtn" data-flag="${c.id}" aria-label="${tf("Enlarge the flag of {}", esc(c.n))}">${flag(c)}</button><div class="nmw"><div class="nm${Math.max(...c.n.split(" ").map((w) => w.length)) > 12 ? " xl" : Math.max(...c.n.split(" ").map((w) => w.length)) > 9 ? " l" : ""}" data-era="${c.id}">${esc(c.n)}${sayBtn(c, "name")}<button class="favc${fav ? " favon" : ""}" data-favc="${c.id}" aria-label="${translateAppText(fav ? "Remove from favorites" : "Add to favorites")}" title="${translateAppText("Favorites")}">${fav ? I.starF : I.star}</button><button class="cpname" data-copyname="${esc(c.n)}" aria-label="${translateAppText("Copy name")}" title="${translateAppText("Copy name")}">${I.copy}</button></div><div class="capn">${esc(c.cap.join(", ") || translateAppText(c.sr || c.r))}</div>${vexLinkHTML(c.id)}</div>${right}</div>
    <div class="facts">
      <div><div class="k">Population</div><div class="v mono">${fmtPop(c.pop)}${c.pop ? ` <small>${c.py || ""}</small>` : ""}</div></div>
      <div><div class="k">Area</div><div class="v mono">${areaTxt(c.ar)}</div></div>
      <div class="full"><div class="k">Language${c.l.length > 1 ? "s" : ""}</div><div class="v">${lang || "n/a"}</div></div>
      ${extra}
    </div>
    ${fact ? funHTML(c) : ""}
  </div>`;
}

function resolveFlagEntity(id) {
  let c = C.get(id);
  if (c) return c;
  for (const a3 of Object.keys(G.sub || {})) {
    const m = (G.sub[a3].meta || []).find((x) => x.id === id);
    if (m) return { id: m.id, n: m.n, a2: (G.countries.find((x) => x.id === a3) || {}).a2, st: true };
  }
  return { id, n: id };
}
function openFlag(id, anon) {
  const c = resolveFlagEntity(id);
  const svg = flagSVG(c);
  if (!svg) return;
  const d = document.createElement("div");
  d.className = "lb";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-modal", "true");
  d.setAttribute("aria-label", anon ? "Flag" : tf("Flag of {}", c.n));
  const size = new Blob([svg]).size;
  const sizeStr = size < 1024 ? size + " B" : (size / 1024).toFixed(1) + " KB";
  d.innerHTML = `<figure>${svg}<figcaption><b>${esc(c.n)}</b><span class="muted"> ${sizeStr}</span><div class="flag-actions" style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">
    <button class="pill" data-copy>${translateAppText("Copy PNG")}</button>
    <button class="pill" data-dlpng>${translateAppText("Download PNG")}</button>
    <button class="pill" data-dlsvg>${translateAppText("Download SVG")}</button>
    <button class="pill" data-open>${translateAppText("Open in new tab")}</button>
  </div></figcaption></figure><button class="x lbx" aria-label="Close">${I.x}</button>`;
  const close = () => { d.remove(); document.removeEventListener("keydown", k, true); };
  const k = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
  const svgToPng = (cb) => {
    const img = new Image();
    const u = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    img.onload = () => {
      const scale = 4;
      const canvas = document.createElement("canvas");
      canvas.width = (img.naturalWidth || 512) * scale;
      canvas.height = (img.naturalHeight || 320) * scale;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => cb(blob), "image/png");
    };
    img.src = u;
  };
  d.querySelector("[data-copy]").onclick = async (e) => { e.stopPropagation(); svgToPng(async (blob) => { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); } catch {} }); };
  d.querySelector("[data-dlsvg]").onclick = (e) => { e.stopPropagation(); const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); a.download = c.id + ".svg"; a.click(); };
  d.querySelector("[data-dlpng]").onclick = (e) => { e.stopPropagation(); svgToPng((blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = c.id + ".png"; a.click(); }); };
  d.querySelector("[data-open]").onclick = (e) => { e.stopPropagation(); const u = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); window.open(u, "_blank"); };
  d.querySelector(".lbx").onclick = (e) => { e.stopPropagation(); close(); };
  d.addEventListener("click", (e) => { if (!e.target.closest("a,button")) close(); });
  document.addEventListener("keydown", k, true);
  document.body.appendChild(d);
  d.querySelector(".lbx").focus({ preventScroll: true });
}

const HAS_TTS = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
const SAY_ICON =
  '<svg class="i" viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>';
function sayBtn(c, what) {
  return `<button class="say" data-say="${c.id}" data-what="${what}" aria-label="${tf("Hear how to say {}, its capital and languages", esc(c.n))}">${SAY_ICON}</button>`;
}
const SAYC = new Map();
async function sayData(id) {
  if (SAYC.has(id)) return SAYC.get(id);
  const r = await fetch("data/say/" + id + ".json");
  if (!r.ok) throw new Error("missing");
  const j = await r.json();
  SAYC.set(id, j);
  return j;
}
let audio = null,
  playingBtn = null;
function stopAudio() {
  if (audio) {
    audio.pause();
    audio = null;
  }
  if (playingBtn) {
    playingBtn.classList.remove("on");
    playingBtn = null;
  }
  try {
    HAS_TTS && speechSynthesis.cancel();
  } catch (e) {}
}
function playRow(r, btn) {
  stopAudio();
  if (r.a) {
    audio = new Audio("data:audio/mpeg;base64," + r.a);
    playingBtn = btn;
    btn.classList.add("on");
    const done = () => {
      btn.classList.remove("on");
    };
    audio.onended = audio.onerror = done;
    audio.play().catch(() => {
      done();
      ttsFallback(r, btn);
    });
    return;
  }
  ttsFallback(r, btn);
}
function ttsFallback(r, btn) {
  if (!HAS_TTS) {
    toast("No audio for this one");
    return;
  }
  try {
    const u = new SpeechSynthesisUtterance(r.t);
    if (r.lang) u.lang = r.lang;
    u.rate = 0.88;
    btn.classList.add("on");
    u.onend = u.onerror = () => btn.classList.remove("on");
    speechSynthesis.speak(u);
  } catch (e) {
    toast("No audio for this one");
  }
}
async function openSay(id) {
  const c = C.get(id);
  if (!c) return;
  const d = document.createElement("div");
  d.className = "lb dim";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-modal", "true");
  d.setAttribute("aria-label", "Pronunciation");
  const head = `<div class="row-x"><div><div class="cap">Pronunciation</div><div class="title" style="font-size:20px;margin-top:2px">${esc(c.n)}</div></div><button class="x" data-x aria-label="Close">${I.x}</button></div>`;
  d.innerHTML = `<div class="dlg">${head}<div class="empty">Loading</div></div>`;
  let rows = [];
  const close = () => {
    stopAudio();
    d.remove();
    document.removeEventListener("keydown", k, true);
  };
  const k = (e) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
    }
  };
  d.addEventListener("click", (e) => {
    if (e.target === d || e.target.closest("[data-x]")) {
      close();
      return;
    }
    const b = e.target.closest("[data-i]");
    if (b && !b.disabled) playRow(rows[+b.dataset.i], b);
  });
  document.addEventListener("keydown", k, true);
  document.body.appendChild(d);
  let secs;
  try {
    const j = await sayData(id);
    secs = [
      ["Country", j.name],
      ["Capital", j.cap],
      ["Language" + (c.l.length > 1 ? "s" : ""), j.lang],
    ];
  } catch (e) {
    secs = [
      [
        "Country",
        [
          { t: c.n, l: "English", lang: "en" },
          ...(c.nv || []).filter((x) => x[2] !== c.n).map((x) => ({ t: x[2], l: x[1] })),
        ],
      ],
      ["Capital", c.cap.length ? [{ t: c.cap[0], l: "English", lang: "en" }] : []],
      ["Languages", c.l.map((x) => ({ t: x, l: "English", lang: "en" }))],
    ];
  }
  if (!d.isConnected) return;
  const can = (r) => !!r.a || HAS_TTS;
  const rowH = (r) => {
    const i = rows.push(r) - 1;
    return `<li><button class="li" data-i="${i}" ${can(r) ? "" : "disabled"}><span class="ic play-ic">${can(r) ? '<svg class="i" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/></svg>' : '<svg class="i" viewBox="0 0 24 24"><path d="M6 12h12"/></svg>'}</span><span class="n"><span class="say-t">${esc(r.t)}</span><span class="say-l">${esc(r.l)}${r.ipa ? `<span class="ipa">/${esc(r.ipa.replace(/\([a-z-]+\)/g, ""))}/</span>` : ""}${can(r) ? "" : ", no audio"}</span>${r.by ? `<span class="rec"><svg class="i" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>${esc(r.by)}, ${esc(r.lic)}</span>` : ""}</span></button></li>`;
  };
  d.querySelector(".dlg").innerHTML =
    head +
    `<div class="says-wrap">${secs
      .filter(([, r]) => r && r.length)
      .map(
        ([h, r]) =>
          `<div class="say-h">${h}</div><ul class="list says">${r.map(rowH).join("")}</ul>`,
      )
      .join("")}</div>
    <div class="say-note">${translateAppText("Clips marked with a mic are real recordings by Wikimedia Commons contributors, used under their licences (<link>full credits</link>). The rest is synthesised with neural voices, or eSpeak NG.").replace("<link>", `<a href="${LINKS.repo}/blob/main/AUDIO_CREDITS.md" target="_blank" rel="noopener">`).replace("</link>", "</a>")}</div>`;
  const first = d.querySelector("[data-i]:not([disabled])");
  first && first.focus({ preventScroll: true });
}
document.addEventListener("contextmenu", (e) => {
  const f = e.target.closest("[data-flag]");
  if (!f) return;
  const id = f.dataset.flag;
  if (!id) return;
  const c = (typeof C !== "undefined" && C.get) ? C.get(id) : null;
  const svg = (typeof flagSVG === "function") ? flagSVG(c || { id }) : "";
  if (!svg) return;
  e.preventDefault();
  e.stopPropagation();
  const old = document.querySelector(".flagctx");
  if (old) old.remove();
  const m = document.createElement("div");
  m.className = "flagctx";
  m.style.left = e.clientX + "px";
  m.style.top = e.clientY + "px";
  const item = (label, fn) => {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = (ev) => { ev.stopPropagation(); m.remove(); if (typeof SND !== "undefined" && S.settings.sound) SND.play(/download/i.test(label) ? "download" : /copy/i.test(label) ? "copy" : "share"); fn(); };
    return b;
  };
  const svgToPngCtx = (cb) => {
    const img = new Image();
    const u = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    img.onload = () => {
      const scale = 4;
      const canvas = document.createElement("canvas");
      canvas.width = (img.naturalWidth || 512) * scale;
      canvas.height = (img.naturalHeight || 320) * scale;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => cb(blob), "image/png");
    };
    img.src = u;
  };
  m.appendChild(item(translateAppText("Copy PNG"), async () => { svgToPngCtx(async (blob) => { try { await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]); } catch {} }); }));
  m.appendChild(item(translateAppText("Download PNG"), () => { svgToPngCtx((blob) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = (c ? c.id : "flag") + ".png"; a.click(); }); }));
  m.appendChild(item(translateAppText("Download SVG"), () => { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); a.download = (c ? c.id : "flag") + ".svg"; a.click(); }));
  m.appendChild(item(translateAppText("Open in new tab"), () => { const u = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" })); window.open(u, "_blank"); }));
  document.body.appendChild(m);
  setTimeout(() => document.addEventListener("click", () => m.remove(), { once: true }), 0);
});
function favAnim(el, on) {
  if (!el || !on || reduced()) return;
  el.classList.remove("favanim");
  void el.offsetWidth;
  el.classList.add("favanim");
}
function favSfx(on, kind) {
  if (typeof SND === "undefined" || !S.settings.sound) return;
  SND.play(on ? kind : "toggle", false);
}
document.addEventListener(
  "click",
  (e) => {
    const f = e.target.closest("[data-flag]");
    if (f) {
      e.stopPropagation();
      openFlag(f.dataset.flag, !!f.dataset.anon);
      return;
    }
    const fc = e.target.closest("[data-favc]");
    if (fc) {
      e.stopPropagation();
      const now = toggleFav(fc.dataset.favc);
      fc.innerHTML = now ? I.starF : I.star;
      fc.classList.toggle("favon", now);
      fc.setAttribute("aria-label", translateAppText(now ? "Remove from favorites" : "Add to favorites"));
      favAnim(fc, now);
      favSfx(now, "star");
      toast(now ? translateAppText("Added to favorites") : translateAppText("Removed from favorites"));
      return;
    }
    const fh = e.target.closest("[data-favs]");
    if (fh) {
      e.stopPropagation();
      const now = toggleFav(fh.dataset.favs);
      fh.innerHTML = now ? I.heartF : I.heart;
      fh.classList.toggle("favon", now);
      fh.setAttribute("aria-label", translateAppText(now ? "Remove from favorites" : "Add to favorites"));
      favAnim(fh, now);
      favSfx(now, "heart");
      toast(now ? translateAppText("Added to favorites") : translateAppText("Removed from favorites"));
      return;
    }
    const cp = e.target.closest("[data-copyname]");
    if (cp) {
      e.stopPropagation();
      try { navigator.clipboard.writeText(cp.dataset.copyname); } catch {}
      if (typeof SND !== "undefined" && S.settings.sound) SND.play("copy");
      const orig = cp.textContent;
      cp.textContent = "✓";
      setTimeout(() => (cp.textContent = orig), 900);
      return;
    }
    const lm = e.target.closest("[data-lmore]");
    if (lm) {
      e.stopPropagation();
      const v = lm.closest(".v");
      v.querySelector(".lmore").hidden = false;
      lm.remove();
      if (isPhone() && SH.state === "peek" && SH.el.contains(v)) snapTo("full");
      return;
    }
    const s = e.target.closest("[data-say]");
    if (s) {
      e.stopPropagation();
      openSay(s.dataset.say);
      return;
    }
    const er = e.target.closest("[data-era]");
    if (er) {
      e.stopPropagation();
      openEraPicker(er.dataset.era || selected);
      return;
    }
    const eb = e.target.closest("[data-era-back]");
    if (eb) {
      e.stopPropagation();
      const mid = eb.dataset.eraBack;
      ERAS.setEra(null).then(() => openCountry(mid));
      return;
    }
  },
  true,
);

let selected = null;
function exploreClick(id) {
  if (!id) {
    if (SH.kind === "country") sheetClose();
    else deselect();
    return;
  }
  const ent = typeof C !== "undefined" && C.get ? C.get(id) : null;
  SND.play(ent && ent.st ? "state" : "country");
  openCountry(id);
}
function deselect() {
  if (typeof SND !== "undefined" && S.settings.sound) SND.play("close");
  const focusedCountry = M.sub;
  if (selected) M.cls(selected, "sel", false);
  if (focusedCountry && focusedCountry !== selected) M.cls(focusedCountry, "sel", false);
  selected = null;
  M.showLabels(null);
  M.setPins([]);
  M.sub = null;
  M.only(null);
  M.forceCountry = false;
  M.labels = S.settings.labels !== false;
  M.sched();
}
function detailRows(c) {
  const id = c.id;
  const nb = c.b.map((x) => C.get(x)).filter(Boolean);
  const rank = areaRank.get(id);
  return `<div class="rows">
    <div class="kv"><span class="k">${tf("Currency")}</span><span class="v">${c.cur.map((x) => `${esc(x[1])} <small>${esc(x[0])} ${esc(x[2])}</small>`).join("<br>") || tf("None")}</span></div>
    ${rank ? `<div class="kv"><span class="k">${tf("Size rank")}</span><span class="v mono">#${rank} <small>${tf("of")} ${sovereign.length}</small></span></div>` : ""}
    ${c.dm ? `<div class="kv"><span class="k">${tf("People")}</span><span class="v">${esc(c.dm)}</span></div>` : ""}
    ${(() => { const end = endonymOf(c); return end && end !== c.n ? `<div class="kv"><span class="k">${tf("Local name")}</span><span class="v" translate="no">${esc(end)}</span></div>` : ""; })()}
    <div class="kv"><span class="k">${tf("Borders")}</span><span class="v">${nb.length ? `<span class="pills">${nb.map((x) => `<button class="pill" data-nb="${x.id}">${flag(x)}${esc(x.n)}</button>`).join("")}</span>` : c.lk ? tf("None, landlocked") : tf("None")}</span></div>
    <div class="kv"><span class="k">${tf("Dial, web")}</span><span class="v mono">${esc(c.cc || tf("None"))}  ${esc(c.tld || "")}</span></div>
    <div class="kv"><span class="k">${tf("Centre")}</span><span class="v mono">${fmtLL(c.ll)}</span></div>
    <div class="kv"><span class="k">${tf("Mastered")}</span><span class="v mono">${countryScore(id)} / ${SKILLS.length}</span></div>
  </div>`;
}
const PENG = [
  "Hi, I'm an emperor penguin. Welcome to Antarctica! Tap me for more.",
  "Looking for polar bears? Wrong end of the planet. They live in the Arctic, up north.",
  "Nobody owns this place. Twelve countries signed the Antarctic Treaty in 1959, and 54 are part of it today.",
  "About 70% of the world's fresh water is frozen right under my feet.",
  "The ice here is about 1.9 km thick on average.",
  "Coldest temperature ever measured: −89.2 °C, at Vostok Station in July 1983. Brr.",
  "Nobody lives here for good. About 5,000 people work at research stations in summer, and around 1,000 stay for winter.",
  "We emperors raise our chicks in the middle of the Antarctic winter. The dads keep the egg warm on their feet.",
  "Highest point: Vinson Massif, 4,892 m. I prefer swimming.",
];
const PENGSVG = `<svg class="pg" viewBox="0 0 64 80" aria-hidden="true"><path d="M11 46 Q3 60 12 68" stroke="#1f1f23" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M53 46 Q61 60 52 68" stroke="#1f1f23" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="32" cy="48" rx="21" ry="29" fill="#1f1f23"/><ellipse cx="32" cy="54" rx="14" ry="21" fill="#fff"/><circle cx="32" cy="22" r="14" fill="#1f1f23"/><ellipse cx="21.5" cy="31" rx="4.5" ry="6.5" fill="#F9C74F"/><ellipse cx="42.5" cy="31" rx="4.5" ry="6.5" fill="#F9C74F"/><circle cx="26.5" cy="20" r="2.4" fill="#fff"/><circle cx="37.5" cy="20" r="2.4" fill="#fff"/><circle cx="27" cy="20.5" r="1.2" fill="#000"/><circle cx="38" cy="20.5" r="1.2" fill="#000"/><path d="M29 25.5 L35 25.5 L32 31 Z" fill="#FD971F"/><ellipse cx="24" cy="77" rx="6" ry="2.6" fill="#FD971F"/><ellipse cx="40" cy="77" rx="6" ry="2.6" fill="#FD971F"/></svg>`;
function openAntarctica() {
  deselect();
  selected = "ATA";
  M.cls("ATA", "sel");
  M.setPins([]);
  const top = `<div class="row-x"><span class="cap">${translateAppText("Continent, no countries")}</span><button class="x" data-close aria-label="Close">${I.x}</button></div>`;
  const body = `<div data-peek-end><div class="info"><div class="info-h"><div class="nmw"><div class="nm">Antarctica</div><div class="capn">No capital, no permanent residents</div></div></div>
      <div class="facts"><div><div class="k">${tf("Area")}</div><div class="v mono">${S.settings.units === "mi" ? "5.5 m mi²" : "14.2 m km²"}</div></div><div><div class="k">${tf("Residents")}</div><div class="v mono">0</div></div>
      <div><div class="k">${tf("Coldest")}</div><div class="v mono">−89.2 °C</div></div><div><div class="k">${tf("Highest")}</div><div class="v mono">4,892 m</div></div></div></div>
    <div class="gap"></div><button class="peng" id="peng" aria-label="Talk to the penguin"><span class="pgw">${PENGSVG}</span><span class="bub" id="bub" aria-live="polite">${PENG[0]}</span></button></div>
    <div class="gap"></div><div class="rows">
    <div class="kv"><span class="k">${tf("Governed by")}</span><span class="v">The Antarctic Treaty, signed by 12 countries in 1959. 54 countries are party to it today.</span></div>
    <div class="kv"><span class="k">${tf("Ice")}</span><span class="v">About 1.9 km thick on average, holding around 70% of the world's fresh water</span></div>
    <div class="kv"><span class="k">${tf("Highest")}</span><span class="v">Vinson Massif, 4,892 m</span></div>
    <div class="kv"><span class="k">${tf("Coldest")}</span><span class="v">−89.2 °C at Vostok Station, 21 July 1983</span></div>
    <div class="kv"><span class="k">${tf("People")}</span><span class="v">About 5,000 at research stations in summer, around 1,000 in winter</span></div></div>`;
  sheetOpen("country", top, body, { snap: "peek", onClose: deselect });
  let n = 0;
  $("#peng").onclick = () => {
    n = (n + 1) % PENG.length;
    $("#bub").textContent = PENG[n];
    SND.play("tap");
    const g = $("#peng .pg");
    g.classList.remove("hop");
    void g.getBBox();
    g.classList.add("hop");
  };
}
function openState(c) { window._lastStateId = c && c.id;
  if (typeof SND !== "undefined" && S.settings.sound) SND.play("open");
  const par = C.get(c.st),
    nb = c.b.map((x) => C.get(x)).filter(Boolean);
  const parentName = par ? localizedMapLabel(par.n, par.id) : "";
  const stateName = localizedMapLabel(c.n, c.id);
  const regionName = c.sr ? translateAppText(c.sr) : "";
  const top = `<div class="row-x"><span class="cap">${esc(translateAppText(c.t))}, ${esc(parentName)}</span><button class="x" data-close aria-label="Close">${I.x}</button></div>`;
  const body = `<div class="sthead"><button class="flagbtn" data-flag="${c.id}" style="border:0;background:none;padding:0;cursor:context-menu">${flag(c)}</button><div><h2 class="title">${esc(stateName)}<button class="favc${isFav(c.id) ? " favon" : ""}" data-favs="${c.id}" aria-label="${translateAppText(isFav(c.id) ? "Remove from favorites" : "Add to favorites")}" title="${translateAppText("Favorites")}">${isFav(c.id) ? I.heartF : I.heart}</button><button class="cpname" data-copyname="${esc(stateName)}" aria-label="${translateAppText("Copy name")}" title="${translateAppText("Copy name")}">${I.copy}</button></h2><p class="muted">${esc(regionName)}</p>${vexLinkHTML(c.id, true)}</div></div><div class="gap"></div>
    <div class="rows">${[
      ...(c.cap && c.cap.length ? [[tf("Capital"), c.cap.join(", ")]] : []),
      ...(c.pop ? [[tf("Population"), fmtPop(c.pop)]] : []),
      [tf("Area"), areaTxt(c.ar)],
      [
        tf("Borders"),
        nb.length
          ? nb.map((n) => `<button class="pill" data-nb="${n.id}">${esc(localizedMapLabel(n.n, n.id))}</button>`).join(" ")
          : tf("None by land"),
      ],
    ]
      .map(([k, v]) => `<div class="kv"><span>${translateAppText(k)}</span><b>${v}</b></div>`)
      .join("")}</div>`;
  const previousSub = M.sub;
  const previousSelected = selected;
  sheetOpen("country", top, body, { snap: "full", onClose: deselect });
  if (!flagSVG(c) && c.st) {
    ensureFlags(c.st).then(() => {
      const el = SH.body && SH.body.querySelector(".sthead .flag");
      if (el && selected === c.id) el.innerHTML = flagSVG(c);
    });
  }
  if (previousSelected) M.cls(previousSelected, "sel", false);
  if (previousSub && previousSub !== previousSelected) M.cls(previousSub, "sel", false);
  selected = c.id;
  M.cls(c.id, "sel");
  M.setPins(par ? [par.id] : []);
  const keepCountryFocus = !!(par && SUBS[par.id] && S.settings.countryStateMode !== "none");
  M.sub = keepCountryFocus ? par.id : null;
  M.forceCountry = keepCountryFocus;
  M.only(null);
  M.labels = keepCountryFocus || S.settings.labels !== false;
  M.showLabels(keepCountryFocus ? (S.settings.countryStateMode === "names" ? SUBS[par.id].ids : null) : [c.id]);
  $$("[data-nb]", SH.body).forEach((b) => (b.onclick = () => openCountry(b.dataset.nb)));
  setTimeout(() => {
    setInset();
    if (keepCountryFocus) M.toRegion("@" + par.id, 700);
    else M.toId(c.id, 0.7, 900);
  }, 40);
}
function eraSheet(c) {
  const modern = c.era && c.era.modern ? C.get(c.era.modern) : null;
  const kindMap = { country: "Country", empire: "Empire", colonial: "Colony", region: "Region", legendary: "Legendary" };
  return `<div class="rows">
    <div class="kv"><span class="k">${translateAppText("Historical view")}</span><span class="v">${esc((c.era && c.era.label) || "")}</span></div>
    ${modern ? `<div class="kv"><span class="k">${translateAppText("Modern country")}</span><span class="v">${esc(modern.n)}</span></div>` : ""}
    <div class="kv"><span class="k">${translateAppText("Type")}</span><span class="v">${translateAppText(kindMap[(c.era && c.era.kind) || ""] || "")}</span></div>
    <div class="kv"><span class="k">${translateAppText("Area")}</span><span class="v mono">${areaTxt(c.ar)}</span></div>
  </div>`;
}

function openEraPicker(modernId) {
  const mod = C.get(modernId) || C.get(selected);
  if (!mod || typeof ERAS === "undefined") return;
  let d = null;
  const choose = async (id) => {
    if (d) d.remove();
    d = null;
    if (id === "modern") {
      ERAS.setEra(null);
      openCountry(mod.id);
      return;
    }
    const ok = await ERAS.setEra(id);
    if (!ok) return;
    if (id === "legendary") {
      openCountry(mod.id);
      return;
    }
    const ent = (ERAS.ERA_BY_MODERN[mod.id] || []).find((x) => x.indexOf("era:" + id + ":") === 0);
    openCountry(ent || mod.id);
  };
  const build = (m) => {
    const cur = ERAS.active(),
      legend = ERAS.legendaryActive();
    const rows = [
      `<button class="eprow${!cur && !legend ? " epon" : ""}" data-epr="modern"><span class="epname">${translateAppText("Modern")}</span><span class="epsub">${translateAppText("Current borders and names")}</span></button>`,
      ...m.eras.map(
        (e) =>
          `<button class="eprow${cur === e.id ? " epon" : ""}" data-epr="${esc(e.id)}"><span class="epname">${esc(e.label)}</span><span class="epsub">${e.entities}</span></button>`,
      ),
      `<button class="eprow${legend ? " epon" : ""}" data-epr="legendary"><span class="epname">${translateAppText("Legendary")}</span><span class="epsub">${translateAppText("Tartaria and Hy-Brasil (not historical)")}</span></button>`,
    ];
    d.querySelector(".eprows").innerHTML = rows.join("");
    d.querySelector(".eprows").querySelectorAll("[data-epr]").forEach((b) => (b.onclick = () => choose(b.dataset.epr)));
  };
  d = document.createElement("div");
  d.className = "ep";
  d.setAttribute("role", "dialog");
  d.setAttribute("aria-modal", "true");
  d.setAttribute("aria-label", translateAppText("Historical versions"));
  d.innerHTML = `<div class="epbox"><div class="ephead"><b>${translateAppText("Historical versions")}</b><button class="x" data-epx aria-label="${translateAppText("Close")}">${I.x}</button></div><div class="eprows"><div class="epload">${translateAppText("Loading…")}</div></div><div class="epfoot">Boundaries: aourednik/historical-basemaps (GPL-3.0)</div></div>`;
  document.body.appendChild(d);
  d.querySelector("[data-epx]").onclick = () => d.remove();
  d.addEventListener("click", (e) => { if (e.target === d) d.remove(); });
  ERAS.manifest()
    .then(build)
    .catch(() => {
      d.querySelector(".eprows").innerHTML = `<div class="empty">${translateAppText("Could not load eras")}</div>`;
    });
}

function openCountry(id) {
  if (id === "ATA") {
    openAntarctica();
    return;
  }
  let c = C.get(id);
  if (!c) return;
  if (selected !== id && typeof SND !== "undefined" && S.settings.sound) SND.play("open");
  // While a historical era is active, opening a modern country shows its
  // historical version in the same era.
  if (!c._era && ERAS && ERAS.active()) {
    const entId = ERAS.eraEntityForModern(id);
    if (entId && ERAS.ERA_ENT[entId]) {
      id = entId;
      c = ERAS.ERA_ENT[entId];
    }
  }
  if (c.st) {
    openState(c);
    return;
  }
  if (!S.viewed.includes(id)) {
    S.viewed.push(id);
    save();
    if (!Q) popBadges(checkBadges());
  }
  const nb = c.b.map((x) => C.get(x)).filter(Boolean);
  const rank = areaRank.get(id);
  const reg = REGIONS.includes(c.r) ? c.r : "World";
  const top = `<div class="row-x"><span class="cap">${esc(translateAppText(c.sr || c.r))}${c.ind ? "" : esc(translateAppText(", territory"))}</span><button class="x" data-close aria-label="Close">${I.x}</button></div>`;
  const eraBlock = c._era
    ? `<div class="gap"></div>${eraSheet(c)}<div class="gap"></div><button class="btn ghost w" data-era="${esc(c.era.modern || "")}">${translateAppText("Historical versions")}</button><div class="gap"></div><button class="btn ghost w" data-era-back="${esc(c.era.modern || "")}">${translateAppText("Back to modern")}</button>`
    : `<div class="gap"></div>${funHTML(c)}<div class="gap"></div>${detailRows(c)}<div class="gap"></div><button class="btn ghost w" data-era="${esc(id)}">${translateAppText("Historical versions")}</button><div class="gap"></div><button class="btn ghost w" id="quizHere">Quiz ${esc(translateAppText(reg))}</button>`;
  const body = `<div data-peek-end>${countryBlock(c, { fact: false })}</div>` + eraBlock;
  const previousSub = M.sub;
  const changingFocus = SH.kind === "country" && selected && selected !== id;
  sheetOpen("country", top, body, { snap: "peek", onClose: deselect });
  if (changingFocus) {
    M.cls(selected, "sel", false);
    if (previousSub && previousSub !== selected) M.cls(previousSub, "sel", false);
  }
  selected = id;
  S.lastCountry = id;
  if (typeof save === "function") save();
  M.cls(id, "sel");
  if (c._era) {
    M.setPins([id]);
    M.forceCountry = false;
    M.sub = null;
    M.only(null);
    M.showLabels([id]);
    setTimeout(() => {
      setInset();
      M.toId(id, 0.7, 900);
    }, 40);
    return;
  }
  M.setPins([id]);
  const mode = S.settings.countryStateMode;
  M.forceCountry = mode !== "none" && !!SUBS[id];
  M.labels = mode === "none" ? S.settings.labels !== false : true;
  if (mode === "none" || !SUBS[id]) {
    M.sub = null;
    M.only(null);
    M.showLabels([id]);
  } else {
    M.sub = id;
    M.only(null);
    M.showLabels(mode === "names" ? SUBS[id].ids : null);
    ensureSub(id).then((ok) => {
      if (ok && selected === id) {
        M.sub = id;
        M.only(null);
        M.showLabels(S.settings.countryStateMode === "names" ? SUBS[id].ids : null);
        M.build(M.lod || "50");
        M.toRegion("@" + id, 900);
      }
    });
  }
  $$("[data-nb]", SH.body).forEach((b) => (b.onclick = () => openCountry(b.dataset.nb)));
  const q = $("#quizHere");
  if (q) q.onclick = () => startQuiz({ mode: "mixed", region: reg, n: S.settings.len, timer: S.settings.timer });
  setTimeout(() => {
    setInset();
    M.toId(id, 0.7, 900);
  }, 40);
}

function openSearch() {
  if (typeof SND !== "undefined" && S.settings.sound) SND.play("search");
  const top = `<div class="row-x"><label class="searchbox" style="flex:1">${I.search}<input id="q" type="search" placeholder="Country, state, capital, language" autocomplete="off" enterkeyhint="search" aria-label="Search"></label><button class="x" data-close aria-label="Close">${I.x}</button></div>`;
  sheetOpen("search", top, `<div id="res"></div>`, { snap: "full" });
  const q = $("#q");
  q.addEventListener("input", () => renderResults(q.value));
  q.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      const b = $("#res [data-id]");
      b && b.click();
    }
    if (e.key === "Escape") sheetClose();
  });
  renderResults("");
  setTimeout(() => q.focus({ preventScroll: true }), isPhone() ? 320 : 30);
}
const RF = { type: "all", region: "all", favOnly: false, letter: "" };
let currentTerm = "";
const EXPANDED = new Set();
function endonymOf(c) {
  const t = typeof TRANSLIT !== "undefined" && TRANSLIT ? TRANSLIT[c.id] : null;
  const src = t ? t.s : c.nat && c.nat !== c.n ? c.nat : "";
  if (!src) return "";
  const k = APP_LANG === "hi" ? "hi" : APP_LANG === "ar" ? "ar" : APP_LANG === "zh-Hans" ? "zh" : "la";
  return (t && t[k]) || src;
}
function favRowHTML(c, sub, opts = {}) {
  const kind = opts.kind || (c.st ? "sub" : "country");
  const heart = kind === "sub";
  const end = kind === "country" ? endonymOf(c) : "";
  const showEnd = !!end && end !== c.n;
  const nameLabel = kind === "country" ? translateAppText("English") : translateAppText("Local name");
  const canExpand = kind === "country" || !!opts.letterMode;
  const open = canExpand && EXPANDED.has(c.id);
  const fav = isFav(c.id);
  const expLabel = translateAppText(open ? "Hide names" : "Show names");
  const expBtn = canExpand
    ? `<button class="fexp${open ? " open" : ""}" data-exp="${esc(c.id)}" aria-expanded="${open}" aria-label="${esc(expLabel)}" title="${esc(expLabel)}">${I.chev}</button>`
    : "";
  const expPanel = canExpand
    ? `<div class="lexp"${open ? "" : " hidden"}><div class="lexpin"><span class="lex"><span class="lk">${esc(nameLabel)}</span><span class="lv" translate="no">${esc(c.n)}</span></span>${showEnd ? `<span class="lex"><span class="lk">${esc(translateAppText("Endonym"))}</span><span class="lv" translate="no">${esc(end)}</span></span>` : ""}</div></div>`
    : "";
  const starIcon = heart ? (fav ? I.heartF : I.heart) : fav ? I.starF : I.star;
  return `<li class="lr"><button class="li" data-id="${c.id}"><span class="fbox">${flag(c)}</span><span class="n">${esc(c.n)}</span><span class="s">${esc(sub == null ? (c.cap && c.cap[0]) || "" : sub)}</span></button>${expBtn}<button class="favbtn${heart ? " favsub" : ""}${fav ? " favon" : ""}" data-favstar="${esc(c.id)}" aria-label="${translateAppText(fav ? "Remove from favorites" : "Add to favorites")}">${starIcon}</button>${expPanel}</li>`;
}
/* Preload regional flags for subdivision parents in search so flag pills paint
 * instantly instead of only after opening a country (lazy data/subflags json). */
const _subFlagPre = new Set();
const _subFlagRender = { timer: 0 };
function scheduleSubRender() {
  if (_subFlagRender.timer) clearTimeout(_subFlagRender.timer);
  _subFlagRender.timer = setTimeout(() => {
    _subFlagRender.timer = 0;
    renderResults(currentTerm);
  }, 120);
}
function preloadSubFlags(merged) {
  const pend = merged.filter((e) => e.kind === "sub" && e.parent);
  const parents = new Set(pend.map((e) => e.parent.id));
  for (const a3 of parents) {
    if (_subFlagPre.has(a3) || flagsSettled(a3)) continue;
    _subFlagPre.add(a3);
    ensureFlags(a3).then(() => {
      _subFlagPre.delete(a3);
      scheduleSubRender();
    }).catch(() => _subFlagPre.delete(a3));
  }
}
const rowHTML = (c) => favRowHTML(c, null);
const rowSubHTML = (e, opts) => {
  const par = e.parent;
  const sub = par ? par.n : (e.c.cap && e.c.cap[0]) || "";
  return favRowHTML(e.c, sub, opts);
};
const favListHTML = (opts = {}) => {
  const ids = (S.fav || []).map((id) => C.get(id)).filter(Boolean);
  if (!ids.length) return `<div class="empty">${tf(opts.empty || "No favorites yet")}</div>`;
  const groups = [
    { key: "country", title: tf("Favorites"), items: ids.filter((c) => !c.st) },
    { key: "sub", title: tf("Liked"), items: ids.filter((c) => c.st) },
  ].filter((g) => g.items.length);
  return `<div class="favgroups">${groups
    .map(
      (g) =>
        `<details class="favsec"${opts.open === false ? "" : " open"}><summary>${g.key === "sub" ? I.heart : I.star}<span>${g.title}</span><b>${g.items.length}</b></summary><ul class="list">${g.items.map((c) => favRowHTML(c, null, { kind: g.key })).join("")}</ul></details>`,
    )
    .join("")}</div>`;
};
function filterBarHTML() {
  const letterChips = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((L) =>
    `<button class="pill lchip${RF.letter === L ? " on" : ""}" data-letter="${L}">${L}</button>`,
  ).join("");
  const regionOpts = ["all", ...REGIONS]
    .map(
      (r) =>
        `<option value="${r}" ${RF.region === r ? "selected" : ""}>${r === "all" ? translateAppText("All regions") : translateAppText(r)}</option>`,
    )
    .join("");
  return `<div class="filters">
    <div class="frow">
      <button class="pill fchip${RF.type === "all" ? " on" : ""}" data-ftype="all">${translateAppText("All")}</button>
      <button class="pill fchip${RF.type === "country" ? " on" : ""}" data-ftype="country">${translateAppText("Countries")}</button>
      <button class="pill fchip${RF.type === "sub" ? " on" : ""}" data-ftype="sub">${translateAppText("Subdivisions")}</button>
      <button class="pill fchip${RF.favOnly ? " on" : ""}" data-favonly="1">${translateAppText("Favorites")}</button>
      <select class="fsel" data-fregion aria-label="${translateAppText("Region")}">${regionOpts}</select>
    </div>
    <div class="frow fletters">${letterChips}<button class="pill lchip${RF.letter === "" ? " on" : ""}" data-letter="">${translateAppText("All letters")}</button></div>
  </div>`;
}
function renderResults(term) {
  currentTerm = (term || "").trim();
  const res = $("#res");
  if (!res) return;
  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const nterm = norm(currentTerm);
  const letter = RF.letter;
  const matches = (c, nameNorm) => {
    if (RF.favOnly && !isFav(c.id)) return false;
    if (letter && !nameNorm.startsWith(norm(letter))) return false;
    if (nterm) {
      if (nameNorm.includes(nterm)) return true;
      if (c.cap && c.cap.some((x) => norm(x).includes(nterm))) return true;
      if ((c.nv || []).some((x) => norm(x[2]).includes(nterm))) return true;
    }
    return false;
  };
  const countryHits = G.countries.filter((c) => {
    if (RF.type === "sub") return false;
    if (RF.region !== "all" && c.r !== RF.region) return false;
    const nn = norm(c.n);
    if (letter && !nn.startsWith(norm(letter))) return false;
    if (RF.favOnly && !isFav(c.id)) return false;
    if (!nterm) return true;
    return nn.includes(nterm) || norm(c.o).includes(nterm) || (c.cap || []).some((x) => norm(x).includes(nterm)) || (c.l || []).some((x) => norm(x).includes(nterm)) || (c.nv || []).some((x) => norm(x[2]).includes(nterm)) || norm(translateAppText(c.n)).includes(nterm);
  });
  const subHits = [];
  for (const a3 of Object.keys(G.sub || {})) {
    if (RF.type === "country") continue;
    const meta = (G.sub[a3].meta || []);
    const par = G.countries.find((cc) => cc.id === a3);
    for (const m of meta) {
      const name = m.n || m.name;
      if (!name) continue;
      const c = C.get(m.id);
      if (!c) continue;
      if (RF.region !== "all" && (!par || par.r !== RF.region)) continue;
      const nn = norm(name);
      if (letter && !nn.startsWith(norm(letter))) continue;
      if (RF.favOnly && !isFav(c.id)) continue;
      if (!nterm) { subHits.push({ kind: "sub", c, parent: par }); continue; }
      if (nn.includes(nterm)) subHits.push({ kind: "sub", c, parent: par });
    }
  }
  const merged = [...countryHits.map((c) => ({ kind: "country", c, sub: null, parent: null })), ...subHits]
    .sort((a, b) => (a.c.n || "").localeCompare(b.c.n || ""))
    .slice(0, 100);
  preloadSubFlags(merged);
  const body = `<div class="filters-scroll">${filterBarHTML()}</div>` +
    (merged.length
      ? `<ul class="list">${merged.map((e) => (e.kind === "sub" ? rowSubHTML(e, { kind: "sub", letterMode: !!letter }) : favRowHTML(e.c, null, { kind: "country" }))).join("")}</ul>`
      : `<div class="empty">${translateAppText("No results")}</div>`);
  if (!currentTerm && !RF.favOnly && RF.letter === "" && RF.type === "all" && RF.region === "all") {
    const recent = S.viewed.slice(-5).reverse().map((id) => C.get(id)).filter(Boolean);
    res.innerHTML = `<div class="filters-scroll">${filterBarHTML()}</div>` +
      `<div class="scroller" style="margin-top:2px">${["World", ...REGIONS].map((r) => `<button class="pill" data-rz="${r}">${translateAppText(r)}</button>`).join("")}</div>` +
      (recent.length ? `<div class="gap"></div><div class="cap">${translateAppText("Recent")}</div><ul class="list">${recent.map((c) => favRowHTML(c, null)).join("")}</ul>` : "") +
      `<div class="gap"></div><div class="cap">${translateAppText("Favorites")}</div>${favListHTML()}`;
  } else {
    res.innerHTML = body;
  }
  res.onclick = (e) => {
    const ex = e.target.closest("[data-exp]");
    if (ex) {
      e.stopPropagation();
      const id = ex.dataset.exp;
      const p = ex.closest(".lr")?.querySelector(".lexp");
      if (!p) return;
      const open = p.hidden;
      if (open) EXPANDED.add(id); else EXPANDED.delete(id);
      p.hidden = !open;
      ex.classList.toggle("open", open);
      ex.setAttribute("aria-expanded", String(open));
      const label = translateAppText(open ? "Hide names" : "Show names");
      ex.setAttribute("aria-label", label);
      ex.title = label;
      if (typeof SND !== "undefined" && S.settings.sound) SND.play("select");
      return;
    }
    const fs = e.target.closest("[data-favstar]");
    if (fs) {
      e.stopPropagation();
      const id = fs.dataset.favstar;
      const now = toggleFav(id);
      favSfx(now, id.includes("-") ? "heart" : "star");
      renderResults(currentTerm);
      if (now) favAnim(res.querySelector(`[data-favstar="${id}"]`), true);
      return;
    }
    const b = e.target.closest("[data-id]");
    if (b) {
      if (typeof SND !== "undefined" && S.settings.sound) SND.play("select");
      openCountry(b.dataset.id);
      return;
    }
    const f = e.target.closest("[data-ftype],[data-favonly],[data-letter]");
    if (f) {
      if (f.dataset.ftype !== undefined) RF.type = f.dataset.ftype;
      if (f.dataset.favonly !== undefined) RF.favOnly = !RF.favOnly;
      if (f.dataset.letter !== undefined) RF.letter = f.dataset.letter;
      renderResults(currentTerm);
      return;
    }
    const r = e.target.closest("[data-rz]");
    if (r) {
      sheetClose();
      setTimeout(() => (r.dataset.rz === "World" ? M.world() : M.toRegion(r.dataset.rz)), 30);
    }
  };
  res.onchange = (e) => {
    const s = e.target.closest("[data-fregion]");
    if (s) {
      RF.region = s.value;
      renderResults(currentTerm);
    }
  };
}

const ART = {
  locate: ["◎", "⌖", "●", "◉", "⌖"],
  identify: ["?", "?", "¿", "?"],
  capitals: ["★", "✦", "☆", "★"],
  languages: ["अ", "あ", "ع", "Ж", "Ω", "ก", "한", "ß", "ñ", "ψ"],
  currencies: ["$", "€", "£", "¥", "₹", "₩", "₽", "₺", "฿", "₦", "₫", "₴"],
  neighbours: ["⬡", "⬢", "⬡"],
  daily: ["1", "7", "12", "24", "31", "3", "19"],
};
function cardArt(k) {
  const rng = rngFrom(hash("art" + k));
  const pool = k === "mixed" ? Object.values(ART).flat() : ART[k];
  let out = "";
  for (let i = 0; i < 12; i++) {
    const x = (18 + rng() * 92).toFixed(1),
      y = (18 + rng() * 92).toFixed(1),
      r = ((rng() - 0.5) * 50).toFixed(0),
      col = `var(--p${i % 6})`,
      sz = (11 + rng() * 13).toFixed(0);
    if (k === "flags") {
      const w = +sz * 1.3,
        h = +sz * 0.85;
      out += `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h / 3}" fill="var(--p${i % 6})"/><rect x="${-w / 2}" y="${-h / 6}" width="${w}" height="${h / 3}" fill="var(--p${(i + 2) % 6})"/><rect x="${-w / 2}" y="${h / 6}" width="${w}" height="${h / 3}" fill="var(--p${(i + 4) % 6})"/></g>`;
    } else
      out += `<text x="${x}" y="${y}" font-size="${sz}" transform="rotate(${r} ${x} ${y})" text-anchor="middle" dominant-baseline="central" style="fill:${col}" font-weight="700">${pick(pool, rng)}</text>`;
  }
  return `<svg class="art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${out}</svg>`;
}
let playMoved = false;
const CK =
  '<svg class="i ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const PLUS =
  '<svg class="i ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';
const MDESC = {
  locate: "Find the {} on the map",
  identify: "Name the highlighted {}",
  capitals: "Pick each {}'s capital",
  flags: "Name the {} from its flag",
  languages: "Find where a language is official",
  currencies: "Pick each {}'s currency",
  neighbours: "Spot the {} that shares a border",
  mixed: "A bit of everything",
};
const CHEV = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
let pickOpen = false;

function glist(open, done) {
  const gl = $("#glist"),
    gp = $("#gpick");
  if (!gl) return;

  for (const el of [gl, ...gl.querySelectorAll(".gtile")])
    el.getAnimations().forEach((a) => a.cancel());
  pickOpen = open;
  gp.setAttribute("aria-expanded", open);
  $("#gbox").classList.toggle("open", open);
  if (reduced()) {
    gl.hidden = !open;
    done && done();
    return;
  }
  if (open) {
    gl.hidden = false;
    const h = gl.offsetHeight;
    gl.animate(
      [
        { height: "0px", marginTop: "0px" },
        { height: h + "px", marginTop: "8px" },
      ],
      { duration: 340, easing: EASE },
    );
    gl.querySelectorAll(".gtile").forEach((b, i) =>
      b.animate(
        [
          { opacity: 0, transform: "translateY(-8px) scale(.94)" },
          { opacity: b.disabled ? 0.4 : 1, transform: "none" },
        ],
        { duration: 300, delay: 40 + i * 35, easing: EASE, fill: "backwards" },
      ),
    );
    done && done();
  } else {
    const h = gl.offsetHeight;
    const fades = [...gl.querySelectorAll(".gtile")].map((b) =>
      b.animate([{ opacity: b.disabled ? 0.4 : 1 }, { opacity: 0 }], {
        duration: 160,
        fill: "forwards",
      }),
    );
    const a = gl.animate(
      [
        { height: h + "px", marginTop: "8px" },
        { height: "0px", marginTop: "0px" },
      ],
      { duration: 300, easing: EASE },
    );
    a.onfinish = () => {
      gl.hidden = true;
      fades.forEach((f) => f.cancel());
      done && done();
    };
  }
}
function openPlay() {
  const again = SH.kind === "play";
  if (!again) {
    playMoved = false;
    pickOpen = false;
  }
  const fk = (el, i) => el.dataset.r || el.dataset.inc || el.className + i;
  const FL = "[data-r],[data-inc],.plabel,.pnote,.seg,.tgl,.gpick";
  const prev = again
    ? new Map(
        [...SH.body.querySelectorAll(FL)].map((b, i) => [fk(b, i), b.getBoundingClientRect()]),
      )
    : null;
  const h0 = again ? SH.el.getBoundingClientRect().height : 0;
  const st = S.settings;
  const dd = S.daily[todayKey()];
  const keep = again ? SH.body.scrollTop : 0;
  if (st.wat && st.region === "Islands" && st.scope !== "sub") st.region = "World";
  const isl = st.region === "Islands",
    sel = st.region === "World" || isl ? [] : st.region.split(",");
  if (!MODES[st.pick]) st.pick = "locate";
  if (!SUBS[st.sub]) st.sub = Object.keys(SUBS)[0];
  const sc = st.scope === "sub" && !!SUBS[st.sub],
    R0 = sc ? "@" + st.sub : st.region,
    SB = sc ? SUBS[st.sub] : null;
  const W = !sc && !!st.wat;
  if (W && st.region === "Islands") st.region = "World";
  const offTxt = (k) => (W ? "Not for waters" : sc ? "Not for states" : "Not for Islands, too few land borders");
  const flagsPending = sc && !flagsSettled(st.sub);
  if (flagsPending && st.pick === "flags") {
    ensureSub(st.sub).then(() => {
      if (SH.kind === "play" && st.scope === "sub" && st.pick === "flags") openPlay();
    });
  }
  const gOff = (k) =>
    sc && k === "flags" && flagsPending
      ? false
      : W
      ? !(k === "mixed" || WMODES.includes(k)) ||
        (SEA.size > 0 &&
          (k === "mixed" ? !WMODES.some((m) => poolFor(m, R0, true).length >= 4) : poolFor(k, R0, true).length < 4))
      : k === "mixed"
      ? !SKILLS.some((m) => poolFor(m, R0).length >= 4)
      : sc
        ? poolFor(k, R0).length < 4
        : k === "neighbours" && isl;
  if (gOff(st.pick)) st.pick = "locate";
  const regs = ["World", ...REGIONS, ...(W ? [] : ["Islands"])],
    on = (r) => (r === "World" ? st.region === "World" : r === "Islands" ? isl : sel.includes(r));
  const chip = (r) =>
    `<button class="pill rchip${on(r) ? "" : " add"}" data-r="${r}" aria-pressed="${on(r)}">${on(r) ? CK : PLUS}${r}</button>`;
  const rest = regs.filter((r) => !on(r));
  const pct = (k) => {
    const m = mastery(k, R0, W);
    return m.t ? Math.round((m.n / m.t) * 100) : 0;
  };
  const dt = dailyTask();
  const daily = dd
    ? ""
    : `<button class="dcard" data-daily><span class="dc-ic">${I.daily}</span><span class="dc-tx"><span class="dc-k">${translateAppText("Daily challenge")}</span><b>${translateAppText(dt.text)}</b><span class="dc-s">${dt.region === "World" ? translateAppText("Worldwide") : tf("In {}", translateAppText(dt.region))}, ${tf("+{} bonus XP", DAILY_XP)}</span></span><span class="dc-go">${translateAppText("Play")}</span></button>`;
  const ttl = (k) => (W && k === "neighbours" ? "Coasts" : MODES[k].t);
  const desc = (k) => {
    if (W) return translateAppText(WDESC[k] || MDESC[k]);
    const unit = sc ? translateAppText(SB.unit.charAt(0).toUpperCase() + SB.unit.slice(1)) : translateAppText("Country");
    return tf(MDESC[k], unit);
  };
  const row = (k, tag, attrs) =>
    `<${tag} ${attrs}><span class="gp-ic">${I[k]}</span><span class="gp-tx"><b>${ttl(k)}</b><span>${desc(k)}</span></span><span class="gp-p">${pct(k)}%</span>`;
  const top = `<div class="row-x"><h2 class="title">Play</h2><button class="x" data-close aria-label="Close">${I.x}</button></div>`;

  const others = Object.keys(MODES).filter((k) => k !== st.pick && !gOff(k));
  const tile = (k, i) => {
    const off = gOff(k),
      wide = others.length % 3 === 1 && i === others.length - 1;
    return `<button class="gtile${wide ? " wide" : ""}" role="option" ${off ? `disabled aria-disabled="true" title="${offTxt(k)}"` : `data-pick="${k}"`} aria-selected="false">${cardArt(k)}<span class="gt-ic">${I[k]}</span><span class="gt-tx"><b>${ttl(k)}</b>${wide ? `<span>${off ? offTxt(k) : desc(k)}</span>` : ""}</span><span class="gt-p">${off ? "n/a" : pct(k) + "%"}</span></button>`;
  };
  const nUnits = SB ? SB.cs.filter((c) => inRegion(c, R0)).length : 0;
  const unitTxt = SB
    ? SB.extra && st.subx !== false
      ? (SB.units.includes(" and ")
          ? SB.units.replace(" and ", ", ") + " and "
          : SB.units + " and ") + SB.extra.txt
      : SB.units
    : "";
  const body = `${daily ? daily + '<div class="gap"></div>' : ""}
    <div class="scope" role="radiogroup" aria-label="Quiz on" style="--i:${sc ? 1 : 0}"><button role="radio" data-sc="world" aria-checked="${!sc}">${IC.globe}Countries</button><button role="radio" data-sc="sub" aria-checked="${sc}"><svg class="i" viewBox="0 0 24 24"><path d="M4 5h7v6H4zM13 5h7v9h-7zM4 13h7v6H4zM13 16h7v3h-7z"/></svg>States</button><span class="sc-k" aria-hidden="true"></span></div>
    <div class="gap"></div>
    <div class="cap gcap">Game type</div>
    <div class="gbox${pickOpen ? " open" : ""}" id="gbox">${row(st.pick, "button", `class="gpick" id="gpick" aria-expanded="${pickOpen}" aria-controls="glist"`)}${cardArt(st.pick)}<span class="gp-ch">${CHEV}</span></button>
    <div class="glist" id="glist" role="listbox" aria-label="Other game types" ${pickOpen ? "" : "hidden"}><div class="ggrid">${others.map(tile).join("")}</div></div></div>
    <div class="gap"></div>
    <div class="popts">
      ${
        sc
          ? `<span class="plabel">Country</span><div class="prow"><button class="cpick" data-cpick aria-haspopup="dialog" aria-label="Country: ${esc(SB.name)}, change">${flag(C.get(st.sub) || { a2: "" })}<b>${esc(SB.name)}</b><span class="gp-ch">${CHEV}</span></button></div>
      <div class="pnote">${esc(subCount(SB, st.subx !== false))}</div>
      ${SB.extra ? `<span class="plabel">Include</span><div class="prow" role="group" aria-label="Include"><button class="pill rchip${st.subx !== false ? "" : " off"}" data-subx aria-pressed="${st.subx !== false}">${st.subx !== false ? CK : PLUS}${esc(SB.extra.label)}</button></div>` : ""}`
          : `<span class="plabel">Region</span><div class="prow wrap" role="group" aria-label="Selected region">${regs.filter(on).map(chip).join("")}</div>
      ${rest.length ? `<div class="prow wrap ravail" role="group" aria-label="Add a region">${rest.map(chip).join("")}</div>` : ""}
      <div class="pnote">${W ? `${SEA.size ? watPool("locate", st.region).length : 81} oceans, seas and gulfs${sel.length ? ` around ${sel.length === 1 ? sel[0] : sel.slice(0, -1).join(", ") + " and " + sel[sel.length - 1]}` : ", whole world"}` : isl ? `${G.countries.filter((c) => inRegion(c, "Islands")).length} islands worldwide${st.terr ? ", territories included" : ""}` : `${G.countries.filter((c) => inRegion(c, st.region)).length} countries${sel.length ? ` in ${sel.length === 1 ? sel[0] : sel.slice(0, -1).join(", ") + " and " + sel[sel.length - 1]}` : ", whole world"}`}</div>
      <span class="plabel">Include</span><div class="prow wrap" role="group" aria-label="Include">${(W
        ? [["wat", "Waters", true]]
        : [
            ["isl", "Small islands", st.isl !== false],
            ["terr", "Territories", !!st.terr],
            ["wat", "Waters", false],
          ]
      )
        .map(
          ([k, t, v]) =>
            `${k === "isl" && isl ? `<button class="pill rchip lock" disabled aria-disabled="true" aria-pressed="true" title="Always on for Islands">${CK}${t}</button>` : `<button class="pill rchip${v ? "" : " off"}" data-inc="${k}" aria-pressed="${v}">${v ? CK : PLUS}${t}</button>`}`,
        )
        .join("")}</div>`
      }
      <span class="plabel">Questions</span><div class="prow"><div class="seg" role="radiogroup" aria-label="Number of questions" style="--i:${Math.max(0, [10, 20, 30].indexOf(st.len))}">${[10, 20, 30].map((n) => `<button role="radio" data-l="${n}" aria-checked="${n === st.len}" aria-label="${n} questions">${n}</button>`).join("")}<span class="seg-k" aria-hidden="true"></span></div>
      <span class="tgl"><span class="plabel">Timer</span><button class="sw tsw" role="switch" data-t aria-checked="${!!st.timer}" aria-label="Timer"><span class="knob"><span class="on">${I.timer}</span><span class="off">${I.timerOff}</span></span></button></span></div>
    </div>`;
  const foot = `<button class="cta primary go" id="goPlay"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/></svg><span>Start Game</span></button>`;
  sheetOpen("play", top, body, {
    snap: "full",
    foot,
    onClose: () =>
      setTimeout(() => {
        if (SH.kind === "play") return;
        document.body.classList.remove("psheet");
        if (!Q) {
          M.focus = null;
          M.sub = null;
          setWaters(false);
          M.sched();
        }
        if (playMoved && !Q && !SH.kind) {
          playMoved = false;
          M.toRegion(S.settings.region, 700);
        }
      }, 40),
  });
  SH.body.scrollTop = keep;
  M.sub = sc ? st.sub : null;
  setWaters(W, R0);
  M.focus = sc ? null : isl ? new Set(["Islands"]) : sel.length ? new Set(sel) : null;
  M.sched();
  document.body.classList.add("psheet");
  if (!again && sc) {
    playMoved = true;
    setTimeout(
      () =>
        ensureSub(st.sub).then(() => {
          if (SH.kind === "play") {
            openPlay();
            setInset();
            M.toRegion(R0);
          }
        }),
      120,
    );
  }
  if (prev && !reduced()) {
    [...SH.body.querySelectorAll(FL)].forEach((b, i) => {
      const a = prev.get(fk(b, i));
      if (!a) return;
      const n = b.getBoundingClientRect(),
        dx = a.left - n.left,
        dy = a.top - n.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      b.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: "none" }], {
        duration: 380,
        easing: EASE,
      });
    });
    sheetResize(h0);
  }
  SH.foot.onclick = (e) => {
    if (e.target.closest("#goPlay"))
      startQuiz({ mode: st.pick, region: R0, n: st.len, timer: st.timer, waters: W });
  };
  SH.body.onclick = (e) => {
    if (e.target.closest("[data-daily]")) {
      startDaily();
      return;
    }
    const scb = e.target.closest("[data-sc]");
    if (scb) {
      const v = scb.dataset.sc;
      if (v === st.scope || (v === "world" && !sc)) return;
      st.scope = v;
      save();
      const g = scb.parentNode;
      g.style.setProperty("--i", v === "sub" ? 1 : 0);
      g.querySelectorAll("[data-sc]").forEach((b) => b.setAttribute("aria-checked", b === scb));
      const R1 = v === "sub" ? "@" + st.sub : st.region;
      const flagsLoading = st.pick === "flags" && !flagsSettled(st.sub);
      if (v === "sub" && !flagsLoading && poolFor(st.pick === "mixed" ? "locate" : st.pick, R1).length < 4) {
        const noFlags = st.pick === "flags" && SUBS[st.sub];
        st.pick = "locate";
        toast(
          noFlags
            ? tf("Switched to Locate, no state flags available for {}", SUBS[st.sub].name)
            : translateAppText("Switched to Locate, that game type has no state version"),
        );
      }
      playMoved = true;
      setTimeout(() => {
        if (SH.kind === "play") openPlay();
        if (v === "sub") {
          ensureSub(st.sub).then(() => {
            if (SH.kind !== "play") return;
            if (st.pick === "flags" && poolFor("flags", R1).length < 4) {
              st.pick = "locate";
              toast(tf("Switched to Locate, no state flags available for {}", SUBS[st.sub].name));
            }
            openPlay();
            M.toRegion(R1);
          });
        } else M.toRegion(R1);
      }, 200);
      return;
    }
    if (e.target.closest("[data-cpick]")) {
      countryPicker(st.sub, (k) => {
        if (k === st.sub) return;
        st.sub = k;
        save();
        playMoved = true;
        openPlay();
        ensureSub(k).then(() => {
          if (SH.kind === "play") {
            if (st.pick === "flags" && poolFor("flags", "@" + k).length < 4) {
              st.pick = "locate";
              toast(tf("Switched to Locate, no state flags available for {}", SUBS[k].name));
            }
            openPlay();
            M.toRegion("@" + k);
          }
        });
      });
      return;
    }
    if (e.target.closest("[data-subx]")) {
      st.subx = st.subx === false;
      save();
      openPlay();
      return;
    }
    if (e.target.closest("#gpick")) {
      glist(!pickOpen);
      return;
    }
    const pk = e.target.closest("[data-pick]");
    if (pk) {
      st.pick = pk.dataset.pick;
      save();
      $$("[data-pick]", SH.body).forEach((o) => o.setAttribute("aria-selected", o === pk));
      glist(false, () => openPlay());
      return;
    }
    const r = e.target.closest("[data-r]"),
      l = e.target.closest("[data-l]"),
      t = e.target.closest("[data-t]");
    if (r) {
      const v = r.dataset.r;
      if (v === "World") st.region = "World";
      else if (v === "Islands") {
        st.region = isl ? "World" : "Islands";
        if (!isl && st.pick === "neighbours") {
          st.pick = "locate";
          toast("Islands have few land borders, switched to Locate");
        }
      } else {
        const s2 = new Set(sel);
        s2.has(v) ? s2.delete(v) : s2.add(v);
        st.region =
          !s2.size || s2.size === REGIONS.length
            ? "World"
            : REGIONS.filter((x) => s2.has(x)).join(",");
      }
      playMoved = true;
      save();
      openPlay();
      M.toRegion(st.region);
      return;
    }
    if (l) {
      st.len = +l.dataset.l;
      save();
      const g = l.parentNode;
      g.style.setProperty("--i", [10, 20, 30].indexOf(st.len));
      g.querySelectorAll("[data-l]").forEach((b) => b.setAttribute("aria-checked", b === l));
      return;
    }
    const inc = e.target.closest("[data-inc]");
    if (inc) {
      const k = inc.dataset.inc;
      st[k] = k === "isl" ? st.isl === false : !st[k];
      if (k === "wat" && st.wat && !["locate", "identify", "neighbours", "mixed"].includes(st.pick)) {
        st.pick = "locate";
        toast("Waters work with Locate, Identify, Neighbors and Mixed");
      }
      save();
      openPlay();
      if (k === "wat") M.toRegion(st.region === "Islands" ? "World" : st.region);
      return;
    }
    if (t) {
      st.timer = !st.timer;
      save();
      t.setAttribute("aria-checked", !!st.timer);
      return;
    }
  };
}

function coverage(on) {
  M.clear(["m1", "m2", "m3", "m4"]);
  M.dim = on;
  if (!on) {
    M.sched();
    return;
  }
  for (const c of sovereign) {
    const s = countryScore(c.id);
    if (s > 0) M.cls(c.id, "m" + Math.min(4, Math.ceil((s / 7) * 4)));
  }
}
const IC = {
  globe:
    '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/></svg>',
  target:
    '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/></svg>',
  check:
    '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/></svg>',
  bolt: '<svg class="i" viewBox="0 0 24 24"><path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/></svg>',
  star: '<svg class="i" viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  heart: '<svg class="i" viewBox="0 0 24 24"><path d="M12 20s-7-4.6-7-9.3A4 4 0 0 1 12 7.6a4 4 0 0 1 7 3.1C19 15.4 12 20 12 20z"/></svg>',
  heartF: '<svg class="i" viewBox="0 0 24 24"><path fill="currentColor" d="M12 20s-7-4.6-7-9.3A4 4 0 0 1 12 7.6a4 4 0 0 1 7 3.1C19 15.4 12 20 12 20z"/></svg>',
  starF: '<svg class="i" viewBox="0 0 24 24"><path fill="currentColor" d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>',
  compass:
    '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/></svg>',
  trophy:
    '<svg class="i" viewBox="0 0 24 24"><path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5v1a3 3 0 0 0 3 3M16 6h3v1a3 3 0 0 1-3 3M12 13v4M9 20h6M10 17h4"/></svg>',
  sun: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg class="i" viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  gear: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  back: '<svg class="i" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
};
const ME_FOOT = () => {
  return `<a class="cta ghost" href="${LINKS.repo}" target="_blank" rel="noopener"><svg class="i" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.4-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7c-.1-.3-.5-1.3.1-2.7 0 0 .8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.3 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z" fill="currentColor" stroke="none"/></svg>GitHub</a>`;
};
const bIc = (b) => IC[b.ic] || I[b.ic] || IC.star;

const SHAPE = (() => {
  const poly = (n, r, rot = 0, rr = 7) => {
    const P = d3.range(n).map((i) => {
      const a = rot + (i * 2 * Math.PI) / n;
      return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
    });
    return roundPath(P, rr);
  };
  function roundPath(P, r) {
    let d = "";
    const n = P.length;
    for (let i = 0; i < n; i++) {
      const a = P[(i + n - 1) % n],
        b = P[i],
        c = P[(i + 1) % n];
      const u = (p, q) => {
        const dx = q[0] - p[0],
          dy = q[1] - p[1],
          l = Math.hypot(dx, dy);
        return [dx / l, dy / l, l];
      };
      const [ux, uy, l1] = u(b, a),
        [vx, vy, l2] = u(b, c);
      const k = Math.min(r, l1 / 2, l2 / 2);
      const p1 = [b[0] + ux * k, b[1] + uy * k],
        p2 = [b[0] + vx * k, b[1] + vy * k];
      d +=
        (i ? "L" : "M") +
        p1.map((x) => x.toFixed(2)) +
        "Q" +
        b.map((x) => x.toFixed(2)) +
        " " +
        p2.map((x) => x.toFixed(2));
    }
    return d + "Z";
  }
  const seal = () => {
    const P = [];
    for (let i = 0; i < 24; i++) {
      const a = (i * Math.PI) / 12 - Math.PI / 2,
        r = i % 2 ? 44 : 49;
      P.push([50 + r * Math.cos(a), 50 + r * Math.sin(a)]);
    }
    return roundPath(P, 3.5);
  };
  return {
    circle: "M50 2a48 48 0 1 0 .01 0Z",
    hex: poly(6, 49, -Math.PI / 2, 9),
    oct: poly(8, 49, Math.PI / 8, 7),
    pent: poly(5, 50, -Math.PI / 2, 10),
    diamond: poly(4, 51, -Math.PI / 2, 12),
    square: roundPath(
      [
        [6, 6],
        [94, 6],
        [94, 94],
        [6, 94],
      ],
      20,
    ),
    seal: seal(),
    shield: "M50 2C64 9 78 11 92 11V48C92 74 73 90 50 98C27 90 8 74 8 48V11C22 11 36 9 50 2Z",
  };
})();
const icInner = (b) =>
  bIc(b)
    .replace(/^<svg[^>]*>/, "")
    .replace(/<\/svg>$/, "");
let BID = 0;
const medal = (b, t, cls = "") => {
  const d = SHAPE[b.sh] || SHAPE.circle,
    id = "bc" + ++BID;
  return `<span class="medal t${t} ${cls}" aria-hidden="true"><svg viewBox="-4 -4 108 108"><defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs>
  <path class="o" d="${d}"/><path class="f" d="${d}" transform="translate(50 50) scale(.84) translate(-50 -50)"/>
  <svg class="gi" x="27" y="27" width="46" height="46" viewBox="0 0 24 24">${icInner(b)}</svg>
  ${t ? `<g clip-path="url(#${id})"><g class="shn"><rect x="-20" y="-20" width="26" height="140" transform="skewX(-18)"/></g></g>` : ""}</svg>${t ? `<span class="tp">${TIERS[t - 1]}</span>` : ""}</span>`;
};
function openMe() {
  if (typeof SND !== "undefined" && S.settings.sound) SND.play("openMe");
  const L = lvlInfo(S.xp);
  const acc = S.tot.a ? Math.round((S.tot.c / S.tot.a) * 100) : 0;
  const R = ["World", ...REGIONS, "Islands"];
  const top = `<div class="row-x"><div><h2 class="title">${tf("Level {}", L.n)}</h2><div class="cap" style="margin-top:3px">${tf("{} / {} XP", L.into, L.need)}</div></div><span class="hbtns end"><button class="x" id="toShare" aria-label="Share your profile">${SHARE_IC}</button><button class="x" id="toTheme" aria-label="${S.settings.night ? "Switch to light theme" : "Switch to dark theme"}">${S.settings.night ? IC.sun : IC.moon}</button><button class="x" id="toSet" aria-label="Settings">${IC.gear}</button><button class="x" data-close aria-label="Close">${I.x}</button></span></div><div class="xpbar" style="margin-top:12px"><i style="width:${L.pct}%"></i></div>`;
  const stat = (ic, v, t) => `<div><span class="si">${ic}</span><b>${v}</b><span>${t}</span></div>`;
  const body = `<div class="grid-stats">
      ${stat(IC.star, nf.format(S.xp), "XP")}${stat(IC.target, acc + "%", "Accuracy")}${stat(I.flame, dayStreak(), "Day streak")}
    </div>
    <div class="gap"></div>
    <div class="set"><span>${tf("Favorites")}<small>${tf("Starred countries and liked places")}</small></span><button class="pill" id="toAccountFav">${tf("View")}</button></div>
    <div class="gap"></div><div class="cap">Mastery %</div>
    <div class="mx" role="table" aria-label="Mastery by mode and region"><span></span>${R.map((r) => `<span class="mx-h" title="${r}">${RSHORT[r]}</span>`).join("")}
    ${SKILLS.map(
      (m) =>
        `<span class="mt-m">${I[m]}${MODES[m].t}</span>${R.map((r) => {
          const x = mastery(m, r);
          const p = x.t ? Math.round((x.n / x.t) * 100) : 0;
          return `<span class="hc${p ? "" : " z"}${p >= 55 ? " hi" : ""}" style="--h:${p}%" title="${MODES[m].t}, ${r}: ${p}%">${p}</span>`;
        }).join("")}`,
    ).join("")}
    </div>
    <div class="mt-leg"><span>0</span><i style="--h:0%"></i><i style="--h:25%"></i><i style="--h:50%"></i><i style="--h:75%"></i><i style="--h:100%"></i><span>100%</span></div>
    <div class="mt-key">${R.map((r) => `<span><b>${RSHORT[r]}</b> ${r}</span>`).join("")}</div>
    <div class="gap"></div><div class="cap">${tf("Achievements {}/{}", BADGES.filter((b) => badgeTier(b) > 0).length, BADGES.length)}</div>
    <div class="achg">${BADGES.map((b) => ({ b, t: badgeTier(b), v: b.v() }))
      .sort((x, y) => y.t - x.t || y.v / y.b.at[Math.min(y.t, 2)] - x.v / x.b.at[Math.min(x.t, 2)])
      .map(({ b, t, v }, i) => {
        const nx = b.at[t];
        return `<button class="achc${t ? " on" : ""}" style="--i:${i}" data-badge="${b.id}" aria-label="${tf("{}, {}", b.t, t ? TIERS[t - 1] : translateAppText("locked"))}">${medal(b, t)}<span class="at">${b.t}</span><span class="ap">${nx ? `${nf.format(Math.min(v, nx))}/${nf.format(nx)}` : translateAppText("Maxed")}</span></button>`;
      })
      .join("")}</div>
    <a class="nudge supc" id="supc" href="${LINKS.support}" target="_blank" rel="noopener"><svg class="i" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="var(--pink)" stroke="none"/></svg>Enjoying GeoSynapse? Support its creator</a>`;
  sheetOpen("me", top, body, { snap: "full", onClose: () => coverage(false) });
  coverage(true);
  {
    const sc = $("#supc");
    if (sc && "IntersectionObserver" in window && !reduced()) {
      const io = new IntersectionObserver(
        (es) => {
          if (es[0].isIntersecting) {
            sc.classList.add("in");
            io.disconnect();
          }
        },
        { root: SH.body, threshold: 0.45 },
      );
      io.observe(sc);
    } else if (sc) sc.classList.add("in");
  }
  SH.top.onclick = (e) => {
    if (e.target.closest("#toSet")) {
      openSettings();
      return;
    }
    if (e.target.closest("#toShare")) {
      openShare(profileCard());
      return;
    }
    const th = e.target.closest("#toTheme");
    if (th) {
      S.settings.night = !S.settings.night;
      save();
      applyTheme();
      th.innerHTML = S.settings.night ? IC.sun : IC.moon;
      th.setAttribute(
        "aria-label",
        S.settings.night ? "Switch to light theme" : "Switch to dark theme",
      );
    }
  };
  SH.body.onclick = (e) => {
    const toA = e.target.closest("#toAccountFav");
    if (toA) {
      if (typeof acctOpenSheet === "function") acctOpenSheet();
      else if (typeof acctLogin === "function") acctLogin();
      return;
    }
    const fo = e.target.closest("[data-id]");
    if (fo) {
      openCountry(fo.dataset.id);
      return;
    }
    const c = e.target.closest("[data-badge]");
    if (c) badgeInfo(BADGES.find((b) => b.id === c.dataset.badge));
  };
  if (!reduced())
    for (const el of SH.body.querySelectorAll(".achc.on")) {
      el.onpointermove = (e) => {
        const r = el.querySelector(".medal").getBoundingClientRect();
        el.style.setProperty("--ry", ((e.clientX - r.left) / r.width - 0.5) * 18 + "deg");
        el.style.setProperty("--rx", (0.5 - (e.clientY - r.top) / r.height) * 18 + "deg");
        el.classList.add("tilt");
      };
      el.onpointerleave = () => {
        el.classList.remove("tilt");
        el.style.removeProperty("--rx");
        el.style.removeProperty("--ry");
      };
    }
}
const sfxValue = () => {
  const raw = Number(S.settings.sfxVol);
  return Math.max(0, Math.min(200, Number.isFinite(raw) ? raw : 100));
};
let volPreviewTimer = 0;
function setSfxVol(v, preview = true) {
  const n = Math.max(0, Math.min(200, Math.round((Number(v) || 0) / 5) * 5));
  S.settings.sfxVol = n;
  save();
  applyVol();
  const pv = $("#volPopVal"),
    sv = $("#sfxVolVal");
  if (pv) pv.textContent = n + "%";
  if (sv) sv.textContent = n + "%";
  const pr = $("#volPopRange"),
    sr = $("#sfxVolRange");
  if (pr && document.activeElement !== pr) pr.value = String(n);
  if (sr && document.activeElement !== sr) sr.value = String(n);
  if (preview) {
    if (volPreviewTimer) clearTimeout(volPreviewTimer);
    volPreviewTimer = setTimeout(() => {
      volPreviewTimer = 0;
      if (S.settings.sound && typeof SND !== "undefined") SND.play("select");
    }, 120);
  }
}
function ensureVolPop() {
  let p = $("#volPop");
  if (p) return p;
  p = document.createElement("div");
  p.className = "vpop vsound";
  p.id = "volPop";
  p.setAttribute("role", "dialog");
  p.setAttribute("aria-label", translateAppText("Effects volume"));
  const v = sfxValue();
  const on = !!S.settings.sound;
  p.innerHTML = `<div class="vsound-grid">
    <button class="vsound-toggle" id="volPopMute" role="switch" aria-checked="${on}" aria-label="${translateAppText("Sound effects")}">
      <span class="vpop-mute-ic">${on ? I.snd : I.mute}</span>
    </button>
    <input type="range" id="volPopRange" min="0" max="200" step="5" value="${v}" aria-label="${translateAppText("Effects volume")}">
  </div>`;
  document.body.appendChild(p);
  const r = p.querySelector("#volPopRange");
  r.addEventListener("input", () => setSfxVol(r.value));
  r.addEventListener("change", () => {
    if (typeof SND !== "undefined" && S.settings.sound) SND.play("select");
  });
  const m = p.querySelector("#volPopMute");
  m.addEventListener("click", () => setSoundEnabled(!S.settings.sound));
  return p;
}
function setSoundEnabled(on) {
  S.settings.sound = !!on;
  save();
  applySound();
  const m = $("#volPopMute");
  if (m) {
    m.setAttribute("aria-checked", String(on));
    const ic = m.querySelector(".vpop-mute-ic");
    if (ic) ic.innerHTML = on ? I.snd : I.mute;
  }
  if (typeof applySound === "function") applySound();
  const sw = SH.body && SH.body.querySelector('[data-s="sound"]');
  if (sw) sw.setAttribute("aria-checked", String(on));
  if (on && typeof SND !== "undefined") SND.play("toggle", true);
}
function openVolPop() {
  const p = ensureVolPop();
  const btn = $("#btnSound");
  p.classList.add("open");
  p.setAttribute("aria-hidden", "false");
  const r = btn.getBoundingClientRect();
  const w = p.offsetWidth,
    h = p.offsetHeight;
  let left = r.left - w - 10;
  if (left < 8) left = Math.min(window.innerWidth - w - 8, r.right + 10);
  let top = r.top + 8;
  if (top + h > window.innerHeight - 8) top = Math.max(8, r.bottom - h);
  p.style.left = `${Math.round(left)}px`;
  p.style.top = `${Math.round(top)}px`;
  btn.setAttribute("aria-expanded", "true");
}
function closeVolPop() {
  const p = $("#volPop");
  if (!p) return;
  p.classList.remove("open");
  p.setAttribute("aria-hidden", "true");
  const b = $("#btnSound");
  if (b) b.setAttribute("aria-expanded", "false");
}
document.addEventListener(
  "pointerdown",
  (e) => {
    const p = $("#volPop");
    if (p && p.classList.contains("open") && !e.target.closest("#volPop,#btnSound")) closeVolPop();
  },
  true,
);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeVolPop();
});
function openSettings() {
  const st = S.settings;
  const sw = (k, label, on, sub = "") =>
    `<div class="set"><span>${label}${sub ? `<small>${sub}</small>` : ""}</span><button class="sw" role="switch" data-s="${k}" aria-checked="${on}" aria-label="${label}"></button></div>`;
  const top = `<div class="row-x"><span class="hbtns"><button class="x" data-back aria-label="Back to level">${IC.back}</button><h2 class="title">Settings</h2></span><button class="x" data-close aria-label="Close">${I.x}</button></div>`;
  const detectedLanguage = APP_LANGUAGES.find(({ code }) => code === activeAppLanguage("auto"));
  const languageOptions = [
    `<option value="auto" ${st.language === "auto" ? "selected" : ""}>${translateAppText("Automatic")} — ${detectedLanguage.flag} ${detectedLanguage.name}</option>`,
    ...APP_LANGUAGES.map(({ code, name, flag }) => `<option value="${code}" ${st.language === code ? "selected" : ""}>${flag} ${name}</option>`),
  ].join("");
  const body = `<div class="cap">Display</div>
    ${sw("night", "Night", !!st.night)}
    ${sw("labels", "Map labels", st.labels !== false, "Turn off to practise on a blank map")}
    ${sw("calm", "Reduce motion", !!st.calm, "Fewer animations and instant map moves")}
    <div class="set"><span>Units</span><span class="pills"><button class="pill" data-u="km" aria-pressed="${st.units !== "mi"}">km</button><button class="pill" data-u="mi" aria-pressed="${st.units === "mi"}">miles</button></span></div>
    <div class="set"><span><label for="appLanguage">${translateAppText("Language")}</label><small>${translateAppText("Detected from your browser. You can change it anytime.")}</small></span><select class="language-select" id="appLanguage" aria-label="${translateAppText("Language")}">${languageOptions}</select></div>
    <div class="set state-focus-setting"><span>State divisions in focus<small>Choose how a country's divisions appear when it is selected</small></span><div class="pills state-mode-options" role="radiogroup" aria-label="State divisions in focus"><button class="pill" data-state-mode="none" aria-pressed="${st.countryStateMode === "none"}">None</button><button class="pill" data-state-mode="names" aria-pressed="${st.countryStateMode === "names" || st.countryStateMode == null}">Names</button></div></div>
    <div class="gap"></div><div class="cap">Quiz</div>
    ${sw("hints", "Direction hints", !!st.hints, "On map questions, a wrong tap shows an arrow toward the answer. Two tries, less XP")}
    <div class="gap"></div><div class="cap">Sound</div>
    ${sw("sound", "Sound effects", !!st.sound)}
    <div class="set"><span>${translateAppText("Effects volume")}<small>${translateAppText("Interface sounds only. Does not change device volume.")}</small></span><span class="sfx-ctl"><input type="range" id="sfxVolRange" min="0" max="200" step="5" value="${sfxValue()}" aria-label="${translateAppText("Effects volume")}"><b id="sfxVolVal">${sfxValue()}%</b></span></div>
    <div class="gap"></div><div class="cap">${tf("Account")}</div>
    ${ACCT.user
      ? `<div class="set acct-set"><img class="acct-thumb" src="${esc(ACCT.user.avatar)}" alt=""><span><b>${esc(ACCT.user.name)}</b><small>@${esc(ACCT.user.login)}</small></span><button class="pill" id="acctOpen">${tf("Open")}</button></div>`
      : `<div class="set acct-set"><span class="acct-thumb acct-thumb-ph" aria-hidden="true"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg></span><span><b>${tf("Sign in with GitHub")}</b><small>${tf("Sync your progress with GitHub")}</small></span><button class="pill" id="acctOpen">${tf("Sign in")}</button></div>`}
    <div class="set"><span>${tf("Auto-sync")}<small>${tf("Save progress to your GitHub gist after changes")}</small></span><button class="sw" role="switch" id="acctAuto" aria-checked="${ACCT.autoSync}" aria-label="${tf("Auto-sync")}"></button></div>
    <div class="set"><span>${tf("Last sync")}</span><b>${ACCT.lastSync ? new Date(ACCT.lastSync).toLocaleString() : tf("never")}</b></div>
    <div class="set"><span>${tf("Sync now")}</span><button class="pill" id="acctSyncNow">${tf("Sync now")}</button></div>
    <div class="gap"></div><div class="cap">${tf("Progress")}</div>
    <div class="set"><span>Back up<small>Save your progress to a file</small></span><button class="pill" id="bkUp">Download</button></div>
    <div class="set"><span>Restore<small>Load progress from a backup file</small></span><button class="pill" id="bkIn">Choose file</button><input type="file" id="bkFile" accept=".json,application/json" hidden></div>
    <div class="set"><span>Reset<small>Erase XP, mastery and achievements</small></span><span id="rs" style="display:flex;gap:6px"><button class="pill" id="rsGo">Reset</button></span></div>
    <div class="gap"></div><div class="set"><span>${tf("Delete account")}<small>${tf("Remove synced progress and sign-in")}</small></span><button class="pill" id="acctDeleteSettings">${tf("Delete")}</button></div>
    <div class="gap"></div><div class="cap" style="text-transform:none;letter-spacing:0;line-height:1.5">Borders, oceans and seas: Natural Earth. Capitals: SimpleMaps (CC BY 4.0). Population: World Bank (latest year shown per country). Pronunciation: AI4Bharat Indic-TTS, Kokoro, Piper, Mimic 3, Coqui and Meta MMS voices, with eSpeak NG as a fallback; IPA from eSpeak NG. Geoid: EGM96. Country flags: Wikimedia Commons. Regional flags: Wikimedia Commons, <a href="https://github.com/hayleox/flags" target="_blank" rel="noopener">hayleox/flags</a> and <a href="https://github.com/russian-flags/regions" target="_blank" rel="noopener">russian-flags/regions</a>; individual source and license information is in <a href="data/SUBFLAGS_CREDITS.md" target="_blank" rel="noopener">the regional-flags credits</a>. Historical boundaries: aourednik/historical-basemaps (GPL-3.0).</div>`;
  sheetOpen("settings", top, body, { snap: "full", foot: ME_FOOT() });
  SH.body.oninput = (e) => {
    const r = e.target.closest("#sfxVolRange");
    if (!r) return;
    setSfxVol(r.value, false);
    const v = $("#sfxVolVal");
    if (v) v.textContent = sfxValue() + "%";
    if (typeof SND !== "undefined" && S.settings.sound) SND.play("tick");
  };
  SH.top.onclick = (e) => {
    if (e.target.closest("[data-back]")) {
      if (typeof SND !== "undefined" && S.settings.sound) SND.play("back");
      openMe();
    }
  };
  $("#bkFile").onchange = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const o = JSON.parse(rd.result);
        if (typeof o.xp !== "number" || typeof o.prog !== "object") throw 0;
        const d = defaults();
        S = Object.assign(d, o, { settings: Object.assign(d.settings, o.settings || {}) });
        S.settings.language = normalizeLanguagePreference(S.settings.language);
        if (!["none", "names"].includes(S.settings.countryStateMode)) S.settings.countryStateMode = "names";
        save();
        applyLanguageSetting();
        applyTheme();
        applySound();
        applyVol();
        renderChrome();
        openSettings();
        toast("Progress restored");
      } catch (err) {
        toast("That file is not a GeoSynapse backup");
      }
    };
    rd.readAsText(f);
  };
  SH.body.onclick = (e) => {
    const acctOpen = e.target.closest("#acctOpen");
    if (acctOpen) {
      if (ACCT.user) acctOpenSheet();
      else acctLogin();
      return;
    }
    const acctAuto = e.target.closest("#acctAuto");
    if (acctAuto) {
      ACCT.autoSync = !ACCT.autoSync;
      try { localStorage.setItem("geosynapse.acct.autosync", ACCT.autoSync ? "1" : "0"); } catch (err) {}
      acctAuto.setAttribute("aria-checked", String(ACCT.autoSync));
      if (typeof SND !== "undefined" && S.settings.sound) SND.play("toggle", ACCT.autoSync);
      return;
    }
    if (e.target.closest("#acctSyncNow")) {
      acctSync(true);
      return;
    }
    if (e.target.closest("#acctDeleteSettings")) {
      if (typeof acctDeleteSheet === "function") acctDeleteSheet();
      return;
    }
    const s2 = e.target.closest("[data-s]");
    if (s2) {
      const k = s2.dataset.s;
      const cur = k === "labels" ? st.labels !== false : !!st[k];
      st[k] = !cur;
      if (k === "night") applyTheme();
      if (k === "sound") applySound();
      if (k === "labels") {
        M.labels = st.labels;
        M.sched();
        applyLbl();
      }
      if (k === "calm") document.documentElement.classList.toggle("calm", st.calm);
      save();
      s2.setAttribute("aria-checked", !cur);
      if (typeof SND !== "undefined" && S.settings.sound) SND.play("toggle", !cur);
      return;
    }
    const u = e.target.closest("[data-u]");
    if (u) {
      st.units = u.dataset.u;
      if (typeof SND !== "undefined" && S.settings.sound) SND.play("toggle", true);
      save();
      $$("[data-u]", SH.body).forEach((b) => b.setAttribute("aria-pressed", b === u));
      M.lastSig = null;
      return;
    }
    const stateMode = e.target.closest("[data-state-mode]");
    if (stateMode) {
      st.countryStateMode = ["none", "names"].includes(stateMode.dataset.stateMode) ? stateMode.dataset.stateMode : "names";
      if (typeof SND !== "undefined" && S.settings.sound) SND.play("toggle", true);
      save();
      $$("[data-state-mode]", SH.body).forEach((b) => b.setAttribute("aria-pressed", b === stateMode));
      if (selected && SUBS[selected]) {
        M.sub = st.countryStateMode === "none" ? null : selected;
        M.only(null);
        M.forceCountry = st.countryStateMode !== "none";
        M.labels = st.countryStateMode === "none" ? st.labels !== false : true;
        M.showLabels(st.countryStateMode === "names" ? SUBS[selected].ids : null);
      }
      M.sched();
      return;
    }
    if (e.target.closest("#bkUp")) {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: "application/json" }));
      a.download = `geosynapse-progress-${todayKey()}.json`;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        URL.revokeObjectURL(a.href);
        a.remove();
      }, 500);
      toast("Backup downloaded");
      return;
    }
    if (e.target.closest("#bkIn")) {
      $("#bkFile").click();
      return;
    }
    if (e.target.closest("#rsGo")) {
      $("#rs").innerHTML =
        `<button class="pill" id="rsNo">Keep</button><button class="pill" id="rsYes" style="background:var(--pink);color:#fff">Erase all</button>`;
      return;
    }
    if (e.target.closest("#rsNo")) {
      $("#rs").innerHTML = `<button class="pill" id="rsGo">Reset</button>`;
      return;
    }
    if (e.target.closest("#rsYes")) {
      const keep = S.settings;
      S = defaults();
      S.settings = keep;
      save();
      renderChrome();
      openSettings();
      toast("Progress erased");
    }
  };
  SH.body.onchange = (e) => {
    const language = e.target.closest("#appLanguage");
    if (!language) return;
    st.language = normalizeLanguagePreference(language.value);
    save();
    applyLanguageSetting();
    renderChrome();
    openSettings();
  };
}
function setProj(p) {
  if (M.busy || p === M.current()) return;
  S.settings.proj = p;
  if (p === "geoid") {
    S.settings.geoHeat = true;
    M.geoHeatOn = true;
    M.geoHeat = 1;
  }
  save();
  renderChrome();
  M.setProjection(p);
  toast(
    {
      globe: "Globe: no stretching, no distortion",
      geoid: "Geoid: Earth's true gravity shape, heights exaggerated",
      ee: "Equal Earth: every country at its true size",
      merc: "Mercator: true shapes, areas swell toward the poles",
    }[p],
  );
  if (SH.kind === "settings")
    $$("[data-pj]", SH.body).forEach((b) => b.setAttribute("aria-pressed", b.dataset.pj === p));
}
