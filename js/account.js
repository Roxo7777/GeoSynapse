/* ---------- GitHub account + cloud sync ---------- */
const ACCT_WORKER = "https://geosynapse-auth.<your-subdomain>.workers.dev"; // TODO: set after deploy
const ACCT_TOKEN_KEY = "geosynapse.gh.token";
const ACCT_GIST_KEY = "geosynapse.gh.gist";
const ACCT_STATE_FILE = "geosynapse-state.json";
const ACCT_GIST_DESC = "GeoSynapse state v1";

const ACCT = {
  token: null,
  user: null,
  gistId: null,
  syncing: false,
  lastSync: 0,
  dirty: false,
  autoSync: true,
  _syncTimer: null,
};

function acctLoad() {
  try { ACCT.token = localStorage.getItem(ACCT_TOKEN_KEY); } catch (e) { ACCT.token = null; }
  try { ACCT.gistId = localStorage.getItem(ACCT_GIST_KEY); } catch (e) { ACCT.gistId = null; }
  try { ACCT.autoSync = localStorage.getItem("geosynapse.acct.autosync") !== "0"; } catch (e) {}
}

function acctSaveToken(t) {
  ACCT.token = t;
  try { if (t) localStorage.setItem(ACCT_TOKEN_KEY, t); else localStorage.removeItem(ACCT_TOKEN_KEY); } catch (e) {}
}

function acctSaveGist(id) {
  ACCT.gistId = id;
  try { if (id) localStorage.setItem(ACCT_GIST_KEY, id); else localStorage.removeItem(ACCT_GIST_KEY); } catch (e) {}
}

async function ghFetch(path, opts = {}) {
  const headers = Object.assign({ "Accept": "application/vnd.github+json" }, opts.headers || {});
  if (ACCT.token) headers["Authorization"] = "Bearer " + ACCT.token;
  const r = await fetch("https://api.github.com" + path, Object.assign({}, opts, { headers }));
  return r;
}

async function acctFetchUser() {
  if (!ACCT.token) return null;
  const r = await ghFetch("/user");
  if (r.status === 401) { acctLogout(true); return null; }
  if (!r.ok) return null;
  const u = await r.json();
  ACCT.user = { login: u.login, name: u.name || u.login, avatar: u.avatar_url, id: u.id };
  return ACCT.user;
}

function acctCsrfState() {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  const s = [...arr].map((b) => b.toString(16).padStart(2, "0")).join("");
  try { sessionStorage.setItem("geosynapse.oauth.state", s); } catch (e) {}
  return s;
}

function acctLogin() {
  if (!navigator.onLine) { acctToast("Offline — connect to sign in"); return; }
  const state = acctCsrfState();
  const url = ACCT_WORKER + "/auth/github?state=" + encodeURIComponent(state);
  const w = window.open(url, "gh-oauth", "width=600,height=700");
  if (!w) {
    // fallback: full redirect
    window.location.href = url;
    return;
  }
  const onMsg = (e) => {
    if (!e.data || e.data.type !== "gh-token") return;
    const saved = (function () { try { return sessionStorage.getItem("geosynapse.oauth.state"); } catch (e) { return null; } })();
    if (e.data.state !== saved) return;
    window.removeEventListener("message", onMsg);
    try { w.close(); } catch (e) {}
    acctHandleToken(e.data.token);
  };
  window.addEventListener("message", onMsg);
}

async function acctHandleToken(token) {
  acctSaveToken(token);
  acctSetStatus("syncing");
  const u = await acctFetchUser();
  if (!u) { acctSetStatus("error"); return; }
  acctUpdateUI();
  await acctSync(true);
  acctSetStatus("synced");
}

function acctLogout(silent) {
  acctSaveToken(null);
  acctSaveGist(null);
  ACCT.user = null;
  ACCT.lastSync = 0;
  ACCT.dirty = false;
  if (!silent) acctToast("Signed out. Local data kept on this device.");
  acctUpdateUI();
  acctSetStatus("idle");
}

// ---- gist helpers ----
async function acctFindGist() {
  if (ACCT.gistId) return ACCT.gistId;
  let page = 1;
  while (page <= 5) {
    const r = await ghFetch("/gists?per_page=100&page=" + page);
    if (!r.ok) return null;
    const list = await r.json();
    if (!list.length) break;
    const found = list.find((g) => g.description === ACCT_GIST_DESC);
    if (found) { acctSaveGist(found.id); return found.id; }
    page++;
  }
  return null;
}

async function acctReadGist(id) {
  const r = await ghFetch("/gists/" + id);
  if (!r.ok) return null;
  const g = await r.json();
  const f = g.files && g.files[ACCT_STATE_FILE];
  if (!f) return null;
  try { return JSON.parse(f.content); } catch (e) { return null; }
}

async function acctCreateGist(state) {
  const r = await ghFetch("/gists", {
    method: "POST",
    body: JSON.stringify({
      description: ACCT_GIST_DESC,
      public: false,
      files: { [ACCT_STATE_FILE]: { content: JSON.stringify({ schema: 1, syncedAt: Date.now(), state }) } },
    }),
  });
  if (!r.ok) return null;
  const g = await r.json();
  acctSaveGist(g.id);
  return g.id;
}

async function acctWriteGist(id, state) {
  const r = await ghFetch("/gists/" + id, {
    method: "PATCH",
    body: JSON.stringify({
      files: { [ACCT_STATE_FILE]: { content: JSON.stringify({ schema: 1, syncedAt: Date.now(), state }) } },
    }),
  });
  return r.ok;
}

// ---- merge ----
function acctMerge(remoteState) {
  if (!remoteState) return;
  const L = S, R = remoteState;
  // xp: max
  if (typeof R.xp === "number") S.xp = Math.max(S.xp || 0, R.xp);
  // viewed: union
  if (Array.isArray(R.viewed)) {
    const set = new Set(S.viewed || []);
    for (const id of R.viewed) set.add(id);
    S.viewed = [...set];
  }
  // ach: union with max tier
  if (R.ach) {
    if (!S.ach) S.ach = {};
    for (const k of Object.keys(R.ach)) {
      S.ach[k] = Math.max(S.ach[k] || 0, R.ach[k] || 0);
    }
  }
  if (R.badges2) {
    if (!S.badges2) S.badges2 = {};
    for (const k of Object.keys(R.badges2)) {
      S.badges2[k] = Math.max(S.badges2[k] || 0, R.badges2[k] || 0);
    }
  }
  // prog: per-quiz, keep higher score / more recent
  if (R.prog) {
    if (!S.prog) S.prog = {};
    for (const k of Object.keys(R.prog)) {
      const a = S.prog[k], b = R.prog[k];
      if (!a) { S.prog[k] = b; continue; }
      if ((b && b.score || 0) > (a.score || 0)) S.prog[k] = b;
    }
  }
  // days: union
  if (Array.isArray(R.days)) {
    const set = new Set(S.days || []);
    for (const d of R.days) set.add(d);
    S.days = [...set];
  }
  // daily: per date, keep more complete
  if (R.daily) {
    if (!S.daily) S.daily = {};
    for (const k of Object.keys(R.daily)) {
      if (!S.daily[k]) S.daily[k] = R.daily[k];
      else if ((R.daily[k].score || 0) > (S.daily[k].score || 0)) S.daily[k] = R.daily[k];
    }
  }
  // best, tot
  if (typeof R.best === "number") S.best = Math.max(S.best || 0, R.best);
  if (R.tot) {
    if (!S.tot) S.tot = { a: 0, c: 0 };
    S.tot.a = Math.max(S.tot.a || 0, R.tot.a || 0);
    S.tot.c = Math.max(S.tot.c || 0, R.tot.c || 0);
  }
  // sessions: concat + dedupe by ts, keep last 50
  if (Array.isArray(R.sessions)) {
    const seen = new Set();
    const merged = [];
    for (const s of [...(S.sessions || []), ...R.sessions]) {
      const key = (s && s.ts) || JSON.stringify(s);
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(s);
    }
    S.sessions = merged.slice(-50);
  }
  // settings: if remote newer, take remote (deep merge keys)
  if (R.settings && R.syncedAt && (!S._syncedAt || R.syncedAt > S._syncedAt)) {
    S.settings = Object.assign({}, S.settings, R.settings);
  }
  S._syncedAt = Math.max(S._syncedAt || 0, R.syncedAt || 0);
}

// ---- sync ----
async function acctSync(force) {
  if (!ACCT.token) return;
  if (ACCT.syncing) return;
  ACCT.syncing = true;
  acctSetStatus("syncing");
  try {
    let id = await acctFindGist();
    if (!id) {
      // create with current state
      await acctCreateGist(JSON.parse(JSON.stringify(S)));
      ACCT.lastSync = Date.now();
      acctSetStatus("synced");
      return;
    }
    const remote = await acctReadGist(id);
    if (remote && remote.state) {
      const before = JSON.stringify(S);
      acctMerge(remote.state);
      if (JSON.stringify(S) !== before) {
        if (typeof save === "function") save();
        if (typeof applyTheme === "function") applyTheme();
        if (typeof applyLanguageSetting === "function") applyLanguageSetting();
        if (typeof window.__M !== "undefined" && window.__M.sched) window.__M.sched();
      }
    }
    // push current (merged) state
    const ok = await acctWriteGist(id, JSON.parse(JSON.stringify(S)));
    ACCT.lastSync = Date.now();
    acctSetStatus(ok ? "synced" : "error");
  } catch (e) {
    console.warn("sync error", e);
    acctSetStatus("error");
  } finally {
    ACCT.syncing = false;
    acctUpdateUI();
  }
}

function acctScheduleSync() {
  if (!ACCT.token || !ACCT.autoSync || !ACCT.gistId) { ACCT.dirty = true; return; }
  ACCT.dirty = true;
  clearTimeout(ACCT._syncTimer);
  ACCT._syncTimer = setTimeout(() => { if (ACCT.dirty) acctSync(false); }, 2000);
}

function acctSetStatus(s) {
  const el = document.getElementById("acctStatus");
  if (!el) return;
  const map = { idle: "", syncing: "Syncing…", synced: "Synced", error: "Sync error", offline: "Offline" };
  el.textContent = map[s] || s;
  el.className = "acct-status " + s;
}

function acctUpdateUI() {
  const btn = document.getElementById("btnAccount");
  const lbl = document.getElementById("acctLbl");
  const av = document.getElementById("acctAvatar");
  if (!btn) return;
  if (ACCT.user) {
    btn.classList.add("logged");
    if (lbl) lbl.textContent = ACCT.user.login;
    if (av) { av.src = ACCT.user.avatar; av.hidden = false; }
  } else {
    btn.classList.remove("logged");
    if (lbl) lbl.textContent = "Sign in";
    if (av) av.hidden = true;
  }
}

function acctToast(msg) {
  try { if (typeof toast === "function") toast(msg); else console.log(msg); } catch (e) { console.log(msg); }
}

// ---- UI sheet ----
function acctOpenSheet() {
  if (!ACCT.user) { acctLogin(); return; }
  const top = `<div class="row-x"><h2 class="title">Account</h2><button class="x" data-close aria-label="Close">${(typeof I !== "undefined" ? I.x : "×")}</button></div>`;
  const body = `
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
      <img src="${ACCT.user.avatar}" alt="" style="width:48px;height:48px;border-radius:50%">
      <div><b>${ACCT.user.name}</b><div class="cap">@${ACCT.user.login}</div></div>
    </div>
    <div class="gap"></div>
    <div class="kv"><span>Status</span><b id="acctStatus">—</b></div>
    <div class="kv"><span>Last sync</span><b>${ACCT.lastSync ? new Date(ACCT.lastSync).toLocaleString() : "never"}</b></div>
    <div class="gap"></div>
    <button class="btn" id="acctSyncNow">Sync now</button>
    <label style="display:flex;align-items:center;gap:8px;margin-top:8px"><input type="checkbox" id="acctAuto" ${ACCT.autoSync ? "checked" : ""}> Auto-sync</label>
    <div class="gap"></div>
    <button class="btn ghost" id="acctSignOut">Sign out</button>
  `;
  if (typeof sheetOpen === "function") sheetOpen("account", top, body, { snap: "full" });
  setTimeout(() => {
    const sn = document.getElementById("acctSyncNow");
    if (sn) sn.onclick = () => acctSync(true);
    const so = document.getElementById("acctSignOut");
    if (so) so.onclick = () => { if (confirm("Sign out? Your data stays on this device.")) acctLogout(); };
    const cb = document.getElementById("acctAuto");
    if (cb) cb.onchange = () => {
      ACCT.autoSync = cb.checked;
      try { localStorage.setItem("geosynapse.acct.autosync", cb.checked ? "1" : "0"); } catch (e) {}
    };
    acctSetStatus(ACCT.dirty ? "syncing" : "synced");
  }, 50);
}

// ---- init ----
function acctInit() {
  acctLoad();
  acctUpdateUI();
  if (ACCT.token) {
    acctFetchUser().then((u) => {
      if (u) acctSync(true);
      else acctUpdateUI();
    });
  }
  // handle redirect fallback (fragment)
  if (location.hash.includes("gh_token=")) {
    const p = new URLSearchParams(location.hash.slice(1));
    const t = p.get("gh_token");
    const st = p.get("gh_state");
    const saved = (function () { try { return sessionStorage.getItem("geosynapse.oauth.state"); } catch (e) { return null; } })();
    if (t && st === saved) {
      history.replaceState(null, "", location.pathname + location.search);
      acctHandleToken(t);
    }
  }
  // auto-sync on online
  window.addEventListener("online", () => { if (ACCT.token && ACCT.dirty) acctSync(false); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && ACCT.token && ACCT.dirty) acctSync(false);
  });
}

// expose
window.ACCT = ACCT;
window.acctInit = acctInit;
window.acctLogin = acctLogin;
window.acctLogout = acctLogout;
window.acctOpenSheet = acctOpenSheet;
window.acctScheduleSync = acctScheduleSync;
window.acctSync = acctSync;