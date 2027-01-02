import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

import {
  normalizeOpponentName,
  parseEspnEventsToFixtures,
  extractCalendarDates,
  mergePreservingUnfetchedCompetitions
} from "../scripts/fetch-fixtures.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, "..");

const INDEX_HTML = fs.readFileSync(path.join(ROOT_DIR, "index.html"), "utf8");
const STYLES_CSS = fs.readFileSync(path.join(ROOT_DIR, "styles.css"), "utf8");
const APP_JS = fs.readFileSync(path.join(ROOT_DIR, "app.js"), "utf8");
const SW_JS = fs.readFileSync(path.join(ROOT_DIR, "sw.js"), "utf8");
const AGENTS_MD = fs.readFileSync(path.join(ROOT_DIR, "AGENTS.md"), "utf8");
const FIXTURES_JSON = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, "fixtures.json"), "utf8"));

/**
 * Lightweight deterministic browser + DOM + Supabase mock harness that loads
 * the real index.html elements and runs the real app.js without touching live
 * network services or Supabase tables.
 */
function createAppTestHarness(options = {}) {
  const alerts = [];
  const confirms = [];
  const pushCalls = [];
  const supabaseWrites = [];
  const consoleErrors = [];
  const uncaughtErrors = [];
  const realtimeChannels = [];
  const removedRealtimeChannels = [];
  const swMessageListeners = [];
  const activeIntervals = new Map();
  let nextIntervalId = 100;
  let forcePushError = options.forcePushError || null;
  let confirmResult = true;

  class MockClassList {
    constructor(el) {
      this._el = el;
      this._set = new Set();
    }
    _syncFromString(str) {
      this._set = new Set(String(str || "").split(/\s+/).filter(Boolean));
    }
    add(...cls) { cls.forEach((c) => c && this._set.add(c)); }
    remove(...cls) { cls.forEach((c) => this._set.delete(c)); }
    contains(c) { return this._set.has(c); }
    toggle(c, force) {
      if (force === undefined) {
        if (this._set.has(c)) { this._set.delete(c); return false; }
        this._set.add(c); return true;
      }
      if (force) this._set.add(c); else this._set.delete(c);
      return !!force;
    }
  }

  const elementsById = new Map();

  class MockElement {
    constructor(tagName = "div", id = "") {
      this.tagName = String(tagName).toUpperCase();
      this.id = id;
      this.value = "";
      this.textContent = "";
      this._innerHTML = "";
      this.style = { display: "", cssText: "", width: "", background: "", color: "", overflow: "" };
      this.disabled = false;
      this.checked = false;
      this.selected = false;
      this.src = "";
      this.files = [];
      this.children = [];
      this.parentNode = null;
      this.attributes = {};
      this.dataset = {};
      this.listeners = {};
      this.classList = new MockClassList(this);
      this._className = "";
      this.scrollTop = 0;
      this.scrollHeight = 100;
      this.clientHeight = 100;
      this.width = 0;
      this.height = 0;
    }
    get className() { return this._className; }
    set className(val) {
      this._className = String(val || "");
      this.classList._syncFromString(this._className);
    }
    get options() {
      const opts = [];
      const walk = (nodes) => {
        for (const n of nodes) {
          if (n.tagName === "OPTION") opts.push(n);
          if (n.children && n.children.length) walk(n.children);
        }
      };
      walk(this.children);
      return opts;
    }
    setAttribute(name, val) {
      this.attributes[name] = String(val);
      if (name === "id") {
        this.id = String(val);
        elementsById.set(this.id, this);
      } else if (name === "class") {
        this.className = String(val);
      } else if (name === "value") {
        this.value = String(val);
      } else if (name === "disabled") {
        this.disabled = true;
      } else if (name === "checked") {
        this.checked = true;
      }
    }
    removeAttribute(name) {
      delete this.attributes[name];
      if (name === "disabled") this.disabled = false;
      if (name === "checked") this.checked = false;
    }
    getAttribute(name) {
      if (name === "value" && this.value !== undefined) return this.value;
      return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null;
    }
    appendChild(child) {
      if (!child) return child;
      child.parentNode = this;
      this.children.push(child);
      if (child.id) elementsById.set(child.id, child);
      if (this.tagName === "SELECT" && child.tagName === "OPTION") {
        if (child.selected || this.value === "") this.value = child.value;
      }
      if (this.tagName === "SELECT" && child.tagName === "OPTGROUP") {
        const firstOpt = child.children.find((c) => c.tagName === "OPTION" && c.selected) || child.children.find((c) => c.tagName === "OPTION");
        if (firstOpt && (firstOpt.selected || this.value === "")) this.value = firstOpt.value;
      }
      return child;
    }
    insertBefore(newNode, refNode) {
      newNode.parentNode = this;
      const idx = this.children.indexOf(refNode);
      if (idx >= 0) this.children.splice(idx, 0, newNode);
      else this.children.push(newNode);
      if (newNode.id) elementsById.set(newNode.id, newNode);
      return newNode;
    }
    remove() {
      if (this.parentNode) {
        const i = this.parentNode.children.indexOf(this);
        if (i >= 0) this.parentNode.children.splice(i, 1);
      }
    }
    addEventListener(evt, fn) {
      if (!this.listeners[evt]) this.listeners[evt] = [];
      this.listeners[evt].push(fn);
    }
    dispatchEvent(evt) {
      const list = this.listeners[evt.type] || [];
      list.forEach((fn) => fn(evt));
    }
    click() {
      this._clicked = (this._clicked || 0) + 1;
      if (typeof this.onclick === "function") this.onclick();
    }
    focus() {}
    closest() { return null; }
    insertAdjacentHTML(_pos, html) {
      this.innerHTML = this._innerHTML + String(html || "");
    }
    get innerHTML() { return this._innerHTML; }
    set innerHTML(html) {
      this._innerHTML = String(html || "");
      this.children = [];
      // Parse dynamic <input ...> elements so tests can interact with rendered checkboxes/inputs
      const inputRe = /<input\b([^>]*)\/?>/gi;
      let m;
      while ((m = inputRe.exec(this._innerHTML)) !== null) {
        const attrsStr = m[1];
        const inp = new MockElement("input");
        const attrRe = /([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
        let am;
        while ((am = attrRe.exec(attrsStr)) !== null) {
          inp.setAttribute(am[1], am[2] !== undefined ? am[2] : am[3]);
        }
        if (/\bchecked\b/i.test(attrsStr)) inp.checked = true;
        if (/\bdisabled\b/i.test(attrsStr)) inp.disabled = true;
        inp.parentNode = this;
        this.children.push(inp);
        if (inp.id) elementsById.set(inp.id, inp);
      }
      // Also capture <select id='...'> rendered dynamically
      const selRe = /<select\b([^>]*)>/gi;
      while ((m = selRe.exec(this._innerHTML)) !== null) {
        const attrsStr = m[1];
        const sel = new MockElement("select");
        const attrRe = /([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
        let am;
        while ((am = attrRe.exec(attrsStr)) !== null) {
          sel.setAttribute(am[1], am[2] !== undefined ? am[2] : am[3]);
        }
        sel.parentNode = this;
        this.children.push(sel);
        if (sel.id) elementsById.set(sel.id, sel);
      }
      // Also capture <div id='...'> (e.g. #active-dm-feed) rendered dynamically
      const divIdRe = /<div\b([^>]*\bid\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*)>/gi;
      while ((m = divIdRe.exec(this._innerHTML)) !== null) {
        const attrsStr = m[1];
        const divEl = new MockElement("div");
        const attrRe = /([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
        let am;
        while ((am = attrRe.exec(attrsStr)) !== null) {
          divEl.setAttribute(am[1], am[2] !== undefined ? am[2] : am[3]);
        }
        divEl.parentNode = this;
        this.children.push(divEl);
        if (divEl.id) elementsById.set(divEl.id, divEl);
      }
    }
    getContext(type) {
      if (this.tagName === "CANVAS" && type === "2d") {
        const self = this;
        return {
          clearRect() {},
          drawImage(img, x, y, w, h) {
            self._lastDraw = { img, x, y, w, h };
          }
        };
      }
      return null;
    }
    toDataURL(mime) {
      if (mime === "image/webp") return "data:image/webp;base64,UklGRkAAAABXRUJQVlA4WAoAAAAQAAAADwAADwAAQUxQSAwAAAARBxAR/Q9ERP8DAABWUDggGAAAABQBAJ0BKgEAAQAAAP4AAA3AAP7mtQAAAA==";
      return "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
    }
  }

  // Pre-seed every element with an id from index.html
  const tagWithIdRe = /<([a-zA-Z0-9]+)\b([^>]*\bid=["']([^"']+)["'][^>]*)>/gi;
  let match;
  while ((match = tagWithIdRe.exec(INDEX_HTML)) !== null) {
    const tag = match[1];
    const attrsStr = match[2];
    const id = match[3];
    const el = new MockElement(tag, id);
    const attrRe = /([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
    let am;
    while ((am = attrRe.exec(attrsStr)) !== null) {
      el.setAttribute(am[1], am[2] !== undefined ? am[2] : am[3]);
    }
    elementsById.set(id, el);
  }

  // Ensure common view classes exist on seeded sections
  for (const [id, el] of elementsById.entries()) {
    if (id.startsWith("view-") && !el.classList.contains("tab-view")) {
      el.classList.add("tab-view");
    }
  }

  const storageMap = new Map(Object.entries(options.initialLocalStorage || {}));
  const localStorageMock = {
    getItem(k) { return storageMap.has(k) ? storageMap.get(k) : null; },
    setItem(k, v) { storageMap.set(k, String(v)); },
    removeItem(k) { storageMap.delete(k); },
    clear() { storageMap.clear(); }
  };

  const sessionMap = new Map(Object.entries(options.initialSessionStorage || {}));
  const sessionStorageMock = {
    getItem(k) { return sessionMap.has(k) ? sessionMap.get(k) : null; },
    setItem(k, v) { sessionMap.set(k, String(v)); },
    removeItem(k) { sessionMap.delete(k); },
    clear() { sessionMap.clear(); }
  };

  // Recursive querySelectorAll over elementsById & their dynamic children
  function collectAllElements() {
    const seen = new Set();
    const all = [];
    const visit = (el) => {
      if (!el || seen.has(el)) return;
      seen.add(el);
      all.push(el);
      if (el.children) el.children.forEach(visit);
    };
    for (const el of elementsById.values()) visit(el);
    return all;
  }

  const docEl = new MockElement("html", "__html");
  docEl.style._vars = {};
  docEl.style.setProperty = (k, v) => { docEl.style._vars[k] = String(v); };
  docEl.style.getPropertyValue = (k) => docEl.style._vars[k] || "";

  const docMock = {
    visibilityState: "visible",
    body: new MockElement("body", "__body"),
    documentElement: docEl,
    getElementById(id) {
      return elementsById.get(id) || null;
    },
    createElement(tag) {
      return new MockElement(tag);
    },
    querySelectorAll(selector) {
      const all = collectAllElements();
      if (selector === ".away-party-member-cb") {
        return all.filter((e) => e.classList.contains("away-party-member-cb"));
      }
      if (selector === ".away-party-member-cb:checked") {
        return all.filter((e) => e.classList.contains("away-party-member-cb") && e.checked);
      }
      if (selector === ".tab-view") {
        return all.filter((e) => e.classList.contains("tab-view"));
      }
      if (selector === ".nav-btn") {
        return all.filter((e) => e.classList.contains("nav-btn"));
      }
      if (selector === ".admin-pane") {
        return all.filter((e) => e.classList.contains("admin-pane"));
      }
      if (selector === ".admin-subtab") {
        return all.filter((e) => e.classList.contains("admin-subtab"));
      }
      if (selector.startsWith(".")) {
        const cls = selector.slice(1);
        return all.filter((e) => e.classList.contains(cls));
      }
      return [];
    },
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    },
    addEventListener(evt, fn) {
      if (!docMock._listeners[evt]) docMock._listeners[evt] = [];
      docMock._listeners[evt].push(fn);
    },
    _listeners: {}
  };

  function makeQueryChain(tableName) {
    const chain = {
      select() { return chain; },
      eq() { return chain; },
      order() { return chain; },
      limit() { return chain; },
      single() { return Promise.resolve({ data: null, error: null }); },
      maybeSingle() { return Promise.resolve({ data: null, error: null }); },
      upsert(rows) {
        supabaseWrites.push({ table: tableName, op: "upsert", rows });
        return Promise.resolve({ data: rows, error: null });
      },
      insert(rows) {
        supabaseWrites.push({ table: tableName, op: "insert", rows });
        return Promise.resolve({ data: rows, error: null });
      },
      update(payload) {
        supabaseWrites.push({ table: tableName, op: "update", payload });
        return chain;
      },
      delete() {
        supabaseWrites.push({ table: tableName, op: "delete" });
        return chain;
      },
      then(resolve) {
        return Promise.resolve({ data: [], error: null }).then(resolve);
      }
    };
    return chain;
  }

  const supabaseClientMock = {
    from(table) { return makeQueryChain(table); },
    functions: {
      async invoke(fnName, opts) {
        pushCalls.push({ fnName, body: opts && opts.body ? opts.body : null });
        if (forcePushError) {
          return { data: null, error: { message: forcePushError } };
        }
        return { data: { ok: true }, error: null };
      }
    },
    auth: {
      async signUp({ email }) {
        return { data: { user: { id: "sb-user-" + Date.now(), email } }, error: null };
      },
      async signInWithPassword({ email }) {
        return { data: { user: { id: "sb-user-login", email } }, error: null };
      },
      async signOut() { return { error: null }; },
      async getSession() { return { data: { session: null }, error: null }; }
    },
    channel(name) {
      const ch = {
        name: String(name || "unnamed"),
        callbacks: [],
        on(evt, filter, cb) {
          ch.callbacks.push({ evt, filter, cb });
          return ch;
        },
        subscribe() {
          ch.subscribed = true;
          return ch;
        }
      };
      realtimeChannels.push(ch);
      return ch;
    },
    removeChannel(ch) {
      removedRealtimeChannels.push(ch);
    }
  };

  class MockFileReader {
    readAsDataURL(file) {
      this.result = (file && file._mockDataUrl) || "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
      if (typeof this.onload === "function") {
        this.onload({ target: { result: this.result } });
      }
    }
  }

  class MockImage {
    constructor() {
      this.naturalWidth = 800;
      this.naturalHeight = 400;
      this.width = 800;
      this.height = 400;
    }
    set src(val) {
      this._src = val;
      if (typeof this.onload === "function") {
        this.onload();
      }
    }
    get src() { return this._src; }
  }

  const sandbox = {
    console: {
      log() {},
      warn() {},
      error(...args) { consoleErrors.push(args); }
    },
    document: docMock,
    localStorage: localStorageMock,
    sessionStorage: sessionStorageMock,
    navigator: {
      userAgent: "Mozilla/5.0 (Node Test Harness)",
      onLine: true,
      clipboard: { writeText: async () => {} },
      serviceWorker: {
        addEventListener(evt, fn) {
          if (evt === "message") swMessageListeners.push(fn);
        },
        getRegistration: async () => null,
        ready: Promise.resolve({ pushManager: { getSubscription: async () => null } })
      }
    },
    addEventListener(evt, fn) {
      if (!sandbox._listeners[evt]) sandbox._listeners[evt] = [];
      sandbox._listeners[evt].push(fn);
    },
    removeEventListener() {},
    _listeners: {},
    location: { href: "https://coxhoe.test/", search: "", hash: "", reload() { sandbox._reloaded = true; } },
    alert(msg) { alerts.push(String(msg)); },
    confirm(msg) { confirms.push(String(msg)); return confirmResult; },
    prompt() { return "1234"; },
    setTimeout(fn) { return 1; },
    clearTimeout() {},
    setInterval(fn, ms) {
      const id = ++nextIntervalId;
      activeIntervals.set(id, { fn, ms });
      return id;
    },
    clearInterval(id) {
      activeIntervals.delete(id);
    },
    URL: { createObjectURL() { return "blob:mock"; }, revokeObjectURL() {} },
    Blob: class MockBlob { constructor(parts, opts) { this.parts = parts; this.opts = opts; } },
    FileReader: MockFileReader,
    Image: MockImage,
    matchMedia(query) {
      const pref = options.prefersColorScheme || "dark";
      const q = String(query || "");
      const matches = (q.includes("prefers-color-scheme: light") && pref === "light") ||
        (q.includes("prefers-color-scheme: dark") && pref === "dark");
      return { matches, media: q, addListener() {}, removeListener() {} };
    },
    Notification: { permission: "default", requestPermission: async () => "granted" },
    supabase: { createClient: () => supabaseClientMock },
    fetch: async (url) => {
      if (String(url).includes("fixtures.json")) {
        return {
          ok: true,
          status: 200,
          json: async () => FIXTURES_JSON
        };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    },
    Date,
    Math,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Promise,
    Set,
    Map,
    Uint8Array,
    parseInt,
    parseFloat,
    isNaN,
    encodeURIComponent,
    decodeURIComponent,
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
    btoa: (s) => Buffer.from(s, "binary").toString("base64")
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  try {
    vm.runInContext(APP_JS, ctx, { filename: "app.js" });
  } catch (e) {
    uncaughtErrors.push(e);
  }

  // Expose appState & key internals for white-box assertions
  const getState = () => vm.runInContext("appState", ctx);
  const setForcePushError = (err) => { forcePushError = err; };

  // Seed deterministic test members & approved family link (no live Supabase DB touched)
  if (uncaughtErrors.length === 0) {
    const st = getState();
    st.users = [
      {
        name: "Graham (Secretary)",
        memberNo: "ADMIN-01",
        email: "admin@coxhoe.test",
        role: "admin",
        category: "Adult",
        dob: "1978-04-12",
        balance: 100.00,
        membershipStatus: "active",
        membershipSeason: "2026/27",
        validUntil: "2027-07-31",
        safeguardingStatus: "approved"
      },
      {
        name: "Gary Miller",
        memberNo: "SAFC-101",
        email: "gary@coxhoe.test",
        role: "member",
        category: "Adult",
        dob: "1985-06-15",
        balance: 100.00,
        membershipStatus: "active",
        membershipSeason: "2026/27",
        validUntil: "2027-07-31",
        safeguardingStatus: "approved"
      },
      {
        name: "Phoebe Miller",
        memberNo: "SAFC-102",
        email: "phoebe@coxhoe.test",
        role: "member",
        category: "Child",
        dob: "2015-03-20",
        balance: 0.00,
        membershipStatus: "active",
        membershipSeason: "2026/27",
        validUntil: "2027-07-31",
        safeguardingStatus: "approved",
        linkedGuardian: "Gary Miller"
      },
      {
        name: "Dave Smith",
        memberNo: "SAFC-103",
        email: "dave@coxhoe.test",
        role: "member",
        category: "Adult",
        dob: "1990-11-02",
        balance: 80.00,
        membershipStatus: "active",
        membershipSeason: "2026/27",
        validUntil: "2027-07-31",
        safeguardingStatus: "approved"
      }
    ];
    st.friendsAndFamily = [
      { id: 1, owner: "Gary Miller", targetName: "Phoebe Miller", relation: "Child", type: "Child", status: "approved" },
      { id: 2, owner: "Phoebe Miller", targetName: "Gary Miller", relation: "Parent", type: "Adult", status: "approved" }
    ];
  }

  const setConfirmResult = (val) => { confirmResult = !!val; };

  return {
    window: sandbox,
    document: docMock,
    localStorage: localStorageMock,
    sessionStorage: sessionStorageMock,
    ctx,
    getState,
    alerts,
    confirms,
    pushCalls,
    supabaseWrites,
    consoleErrors,
    uncaughtErrors,
    realtimeChannels,
    removedRealtimeChannels,
    swMessageListeners,
    activeIntervals,
    setForcePushError,
    setConfirmResult
  };
}

// =========================================================================
// TEST 1: APP LOAD, ZERO UNCAUGHT JS ERRORS, SW CACHE BUMP & AGENTS.MD
// =========================================================================
test("1. App loads with zero uncaught JS errors, sw.js is v30, and AGENTS.md contains all non-negotiable rules", () => {
  const h = createAppTestHarness();
  assert.equal(h.uncaughtErrors.length, 0, "Expected zero uncaught JS errors on app load: " + (h.uncaughtErrors[0] && h.uncaughtErrors[0].stack));
  assert.ok(h.getState(), "appState should be initialized");
  assert.match(SW_JS, /CACHE_VERSION\s*=\s*['"]coxhoe-safc-v30['"]/, "sw.js must be bumped to coxhoe-safc-v30");
  assert.match(AGENTS_MD, /SAFC-/, "AGENTS.md must document U18 invite codes");
  assert.match(AGENTS_MD, /manualBusOverride|Manual Admin Bus Reassignment/i, "AGENTS.md must document manual bus reassignment");
  assert.match(AGENTS_MD, /Capacity Enforcement/i, "AGENTS.md must document manual move capacity enforcement");
  assert.match(AGENTS_MD, /U18 Family Separation Warning/i, "AGENTS.md must document U18 family separation warning");
  assert.match(AGENTS_MD, /Annual Membership Status/i, "AGENTS.md must document Profile Annual Membership Status");
  assert.match(AGENTS_MD, /\+£5\.00 per seat surcharge|\+£5/i, "AGENTS.md must document +£5 Home Bus surcharge");
  assert.match(AGENTS_MD, /data-theme="light" \| "dark" \| "glass"|Surface Theme/i, "AGENTS.md must document light/dark/glass surface themes");
  assert.match(AGENTS_MD, /1986-patrick-away.*1994-avec-gk.*2026-hummel-elvis/s, "AGENTS.md must document all 10 preserved historic SAFC strips");
  assert.match(AGENTS_MD, /Vertical Scrolling & Bottom-Nav Clearance/i, "AGENTS.md must document scrollability and bottom-nav clearance");
  assert.match(AGENTS_MD, /Real-Time Open Private DMs/i, "AGENTS.md must document live real-time open Private DMs");
  assert.match(AGENTS_MD, /Live Auto-Saving S \/ M \/ L Text Scaling/i, "AGENTS.md must document live auto-saving S/M/L scaling");
  assert.match(AGENTS_MD, /Home Dashboard Hygiene/i, "AGENTS.md must document Home countdown removal & unpaid-only Action Required");
  assert.match(AGENTS_MD, /Admin Bank\/Cash Wallet Credit Allocation/i, "AGENTS.md must document unique-ID Admin credit dropdown");
  assert.match(AGENTS_MD, /npm test/, "AGENTS.md must enforce mandatory npm test");
});

// =========================================================================
// TEST 2: U18 SAFEGUARDING (INVITE CODE, GDPR REGISTRATION, LOCK & UNLOCK)
// =========================================================================
test("2. U18 Safeguarding: parent invite code generator, GDPR validation, holding screen lock, and admin unlock", async () => {
  const h = createAppTestHarness();
  const state = h.getState();

  // Verify index.html has GDPR-compliant invite code input with no autofill
  assert.match(INDEX_HTML, /id="reg-guardian-code"[^>]*autocomplete="off"/i, "reg-guardian-code must have autocomplete=off");
  assert.match(INDEX_HTML, /id="u18-holding-screen"/, "u18-holding-screen overlay must exist in index.html");

  // Log in as Adult parent (Gary Miller)
  const parent = state.users.find((u) => u.name === "Gary Miller");
  assert.ok(parent, "Seed adult member Gary Miller must exist");
  h.window.setUserSession(parent.name, "member");

  // Generate child invite code
  await h.window.generateChildInviteCode();
  assert.equal(state.childInviteCodes.length, 1, "Should create 1 child invite code");
  const codeObj = state.childInviteCodes[0];
  assert.match(codeObj.code, /^SAFC-[A-HJ-NP-Z2-9]{4}$/, "Code must match SAFC-XXXX without O, 0, I, 1");
  assert.equal(codeObj.parentName, "Gary Miller");
  assert.equal(codeObj.usedBy, null);

  // Under-18 user should NOT be allowed to generate a child invite code
  const junior = state.users.find((u) => u.name === "Phoebe Miller");
  h.window.setUserSession(junior.name, "member");
  h.alerts.length = 0;
  await h.window.generateChildInviteCode();
  assert.equal(state.childInviteCodes.length, 1, "Junior must not generate a child invite code");
  assert.ok(h.alerts.some((a) => /adult/i.test(a)), "Junior should receive adult-only alert");

  // Test U18 registration with INVALID code -> blocked
  h.window.handleLogout();
  const setVal = (id, v) => { const el = h.document.getElementById(id); if (el) el.value = v; };
  setVal("reg-first-name", "Tommy");
  setVal("reg-last-name", "Junior");
  setVal("reg-password", "SecretPass123!");
  setVal("reg-password-confirm", "SecretPass123!");
  setVal("reg-email", "tommy.junior@example.com");
  setVal("reg-dob", "2014-05-10");
  setVal("reg-phone", "07123456789");
  setVal("reg-emergency-name", "Gary Miller");
  setVal("reg-emergency-phone", "07987654321");
  setVal("reg-guardian-code", "SAFC-ZZZZ");

  // Mark email verification state as verified in sandbox
  h.window._pendingEmailVerification = { email: "tommy.junior@example.com", verified: true };
  h.alerts.length = 0;
  await h.window.handleMemberRegistration();
  assert.ok(h.alerts.some((a) => /invalid|used/i.test(a)), "Invalid invite code must alert and stop registration. Alerts: " + h.alerts.join(" | "));
  assert.equal(state.users.some((u) => u.name === "Tommy Junior"), false, "Tommy Junior must not be created with invalid code");

  // Now register with the VALID invite code
  setVal("reg-guardian-code", codeObj.code);
  h.alerts.length = 0;
  await h.window.handleMemberRegistration();

  const newChild = state.users.find((u) => u.name === "Tommy Junior");
  assert.ok(newChild, "Tommy Junior must be created with valid invite code");
  assert.equal(newChild.safeguardingStatus, "pending", "New U18 account must start with safeguardingStatus = pending");
  assert.equal(newChild.linkedGuardian, "Gary Miller");
  assert.equal(codeObj.usedBy, "Tommy Junior", "Invite code must be marked usedBy child");

  const pendingReq = state.pendingLinkRequests.find((r) => r.targetName === "Tommy Junior");
  assert.ok(pendingReq, "Pending U18 Safeguarding request must be added");
  assert.equal(pendingReq.requester, "Gary Miller");
  assert.equal(pendingReq.type, "U18 Safeguarding");

  // Holding screen MUST lock Tommy Junior out of app tabs
  h.window.setUserSession(newChild.name, "member");
  const isLocked = h.window.enforceU18HoldingScreen();
  assert.equal(isLocked, true, "enforceU18HoldingScreen must return true for pending U18");
  assert.equal(h.document.getElementById("u18-holding-screen").style.display, "flex");
  assert.equal(h.document.getElementById("u18-holding-guardian-name").textContent, "Gary Miller");

  // Admin approves the safeguarding link -> unlocks Tommy Junior & sends push
  const admin = state.users.find((u) => u.role === "admin");
  h.window.setUserSession(admin.name, "admin");
  h.pushCalls.length = 0;
  await h.window.adminApproveLink(pendingReq.id);
  assert.equal(newChild.safeguardingStatus, "approved", "Admin approval must unlock safeguardingStatus to approved");
  assert.ok(h.pushCalls.some((p) => p.body.targetMemberName === "Gary Miller"), "Push sent to parent");
  assert.ok(h.pushCalls.some((p) => p.body.targetMemberName === "Tommy Junior"), "Push sent to unlocked child");

  // Verify holding screen hides for approved U18
  h.window.setUserSession(newChild.name, "member");
  assert.equal(h.window.enforceU18HoldingScreen(), false, "Approved U18 must not be locked");
  assert.equal(h.document.getElementById("u18-holding-screen").style.display, "none");
});

// =========================================================================
// TEST 3: CLUB CREST UPLOAD (CANVAS RESIZE, DOM PREVIEW UPDATE & SYNC)
// =========================================================================
test("3. Club Crest Upload: resets input, resizes via 300x300 canvas, updates all DOM crests, and syncs to Supabase", async () => {
  const h = createAppTestHarness();
  const state = h.getState();
  const admin = state.users.find((u) => u.role === "admin");
  h.window.setUserSession(admin.name, "admin");

  const fileInput = h.document.getElementById("admin-crest-file-input");
  assert.ok(fileInput, "admin-crest-file-input must exist in index.html");
  fileInput.value = "C:\\fakepath\\crest.png";
  h.window.triggerClubCrestPicker();
  assert.equal(fileInput.value, "", "triggerClubCrestPicker must reset input value so re-selecting same file works");

  h.supabaseWrites.length = 0;
  h.alerts.length = 0;
  const fakeFile = { name: "club-crest.png", type: "image/png", size: 51200 };
  await h.window.handleClubCrestUpload({ target: { files: [fakeFile], value: "club-crest.png" } });

  const savedCrest = state.clubIdentity.crestLogoUrl || state.clubIdentity.logoUrl;
  assert.ok(savedCrest, "clubIdentity.crestLogoUrl must be set");
  assert.match(savedCrest, /^data:image\/(webp|png);base64,/, "Crest must be stored as compressed WebP or PNG data URL");

  // Verify all crest <img> elements were updated immediately
  for (const imgId of ["header-club-crest", "login-club-crest", "pass-club-crest"]) {
    const imgEl = h.document.getElementById(imgId);
    if (imgEl) {
      assert.equal(imgEl.src, savedCrest, `${imgId} must update immediately`);
    }
  }
  assert.ok(h.supabaseWrites.some((w) => w.table === "club_state"), "Club crest must sync to Supabase club_state");
});

// =========================================================================
// TEST 4: AUTOMATED FIXTURES (HOME + AWAY, FA CUP MIDDLESBROUGH, DEDUP, 3H HIDE)
// =========================================================================
test("4. Fixtures: Home & Away across all competitions, FA Cup vs Middlesbrough present, normalized/deduplicated, past >3h hidden", async () => {
  // Validate fixtures.json directly
  const fixtureList = Array.isArray(FIXTURES_JSON) ? FIXTURES_JSON : (FIXTURES_JSON.fixtures || []);
  assert.ok(Array.isArray(fixtureList) && fixtureList.length >= 10, "fixtures.json must contain upcoming fixtures");
  const homeFixtures = fixtureList.filter((f) => f.isHome === true || f.homeAway === "home");
  const awayFixtures = fixtureList.filter((f) => f.isHome === false || f.homeAway === "away");
  assert.ok(homeFixtures.length > 0, "fixtures.json must include Home fixtures");
  assert.ok(awayFixtures.length > 0, "fixtures.json must include Away fixtures");

  const faCupBoro = homeFixtures.find((f) => f.opponent === "Middlesbrough" && /FA Cup/i.test(f.competition));
  assert.ok(faCupBoro, "fixtures.json must include FA Cup Home match vs Middlesbrough");

  // No duplicates by (homeAway + normalized opponent + kickoff date)
  const seenKeys = new Set();
  for (const f of fixtureList) {
    const k = `${f.homeAway}|${f.opponent.toLowerCase()}|${f.competition.toLowerCase()}|${String(f.kickoffIso).slice(0, 10)}`;
    assert.equal(seenKeys.has(k), false, `Duplicate fixture detected in fixtures.json: ${k}`);
    seenKeys.add(k);
  }

  // Validate fetch-fixtures.mjs parser & normalization
  assert.equal(normalizeOpponentName("Tottenham Hotspur FC"), "Tottenham");
  assert.equal(normalizeOpponentName("Spurs"), "Tottenham");
  assert.equal(normalizeOpponentName("C Palace"), "Crystal Palace");
  assert.equal(normalizeOpponentName("Manchester City"), "Man City");
  assert.equal(normalizeOpponentName("Manchester United AFC"), "Man Utd");

  const parsed = parseEspnEventsToFixtures([
    {
      id: "e1",
      date: "2027-01-09T12:15Z",
      competitions: [{
        venue: { fullName: "Stadium of Light" },
        competitors: [
          { homeAway: "home", team: { id: "366", displayName: "Sunderland AFC" } },
          { homeAway: "away", team: { id: "369", displayName: "Middlesbrough FC" } }
        ]
      }]
    },
    {
      id: "e2",
      date: "2027-01-24T14:00Z",
      competitions: [{
        venue: { fullName: "Tottenham Hotspur Stadium" },
        competitors: [
          { homeAway: "home", team: { id: "367", displayName: "Tottenham Hotspur" } },
          { homeAway: "away", team: { id: "366", displayName: "Sunderland" } }
        ]
      }]
    }
  ], "FA Cup", new Date("2026-12-29T12:00:00Z"));
  assert.equal(parsed.length, 2, "Parser must keep both Home and Away fixtures");
  assert.equal(parsed[0].isHome, true);
  assert.equal(parsed[0].opponent, "Middlesbrough");
  assert.equal(parsed[1].isHome, false);
  assert.equal(parsed[1].opponent, "Tottenham");

  // Validate app.js deduplication (preserving bookings) & 3-hour past hiding for BOTH Home & Away
  const h = createAppTestHarness();
  const state = h.getState();
  const admin = state.users.find((u) => u.role === "admin");
  h.window.setUserSession(admin.name, "admin");

  const pastIso = new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(); // 5 hours ago
  const futureIso = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(); // 3 days ahead

  state.homeMatches = [
    { id: "H-PAST", opponent: "Past Home FC", competition: "Premier League", date: "2026-01-01", kickoffIso: pastIso, bookingStatus: "open", buses: [{ busId: 1, title: "Bus 1", capacity: 53, adminReservedSeats: 0, stops: [{ name: "Coxhoe Londis Shop", time: "12:00" }] }] },
    { id: "H-DUP-1", opponent: "Spurs", competition: "Premier League", date: "2027-02-01", kickoffIso: futureIso, bookingStatus: "open", buses: [{ busId: 1, title: "Bus 1", capacity: 53, adminReservedSeats: 0, stops: [{ name: "Coxhoe Londis Shop", time: "12:00" }] }] },
    { id: "H-DUP-2", opponent: "Tottenham Hotspur", competition: "Premier League", date: "2027-02-01", kickoffIso: futureIso, bookingStatus: "draft", buses: [{ busId: 1, title: "Bus 1", capacity: 53, adminReservedSeats: 0, stops: [{ name: "Coxhoe Londis Shop", time: "12:00" }] }] }
  ];
  state.bookings = [
    { id: 1001, matchId: "H-PAST", busId: 1, name: "Gary Miller", stop: "Coxhoe Londis Shop", adults: 1, juniors: 0, total: 12 },
    { id: 1002, matchId: "H-DUP-2", busId: 1, name: "Gary Miller", stop: "Coxhoe Londis Shop", adults: 1, juniors: 0, total: 12 }
  ];
  state.awayFixtures = [
    { id: "A-PAST", opponent: "Past Away FC", competition: "Premier League", date: "2026-01-01", kickoffIso: pastIso, status: "Open", allocation: 20, packagePrice: 45 }
  ];
  state.awayRegistrations = [
    { id: "eoi-old", fixtureId: "A-PAST", memberName: "Gary Miller", allocated: true, paid: true }
  ];

  await h.window.syncLiveSAFCFixtures();

  // Duplicate Spurs/Tottenham merged into one, and booking 1002 preserved and remapped!
  const tottenhamMatches = state.homeMatches.filter((m) => m.opponent === "Tottenham" && String(m.kickoffIso).slice(0, 10) === futureIso.slice(0, 10));
  assert.equal(tottenhamMatches.length, 1, "Duplicate Spurs/Tottenham Hotspur must be merged");
  const preservedBooking = state.bookings.find((b) => b.id === 1002);
  assert.ok(preservedBooking, "Booking on merged duplicate fixture must be preserved");
  assert.equal(preservedBooking.matchId, tottenhamMatches[0].id, "Booking matchId must remap to surviving fixture");

  // Past >3h fixtures hidden from Member Home & Away selects, while historical records stay intact
  vm.runInContext("renderBusBookingView(); renderMemberAwayView();", h.ctx);
  const homeSelect = h.document.getElementById("member-home-fixture-select");
  const awaySelect = h.document.getElementById("member-away-game-select");
  assert.equal(homeSelect.options.some((o) => o.value === "H-PAST"), false, "Past Home match (>3h) must be hidden from member Home Bus list");
  assert.equal(awaySelect.options.some((o) => o.value === "A-PAST"), false, "Past Away match (>3h) must be hidden from member Away EOI list");
  assert.ok(state.bookings.some((b) => b.id === 1001), "Past Home booking record must NOT be deleted");
  assert.ok(state.awayRegistrations.some((r) => r.id === "eoi-old"), "Past Away EOI record must NOT be deleted");
});

// =========================================================================
// TEST 5: SMART HOME BUS ALLOCATOR, RESERVED SEATS, FREE BUS & MANUAL REASSIGNMENT
// =========================================================================
test("5. Smart Home Bus Allocator: village lock, Coxhoe preference/overflow, 24h auto-trigger, reserved seats, Free Bus £0, and manual reassignment persistence", async () => {
  const h = createAppTestHarness();
  const state = h.getState();

  const admin = state.users.find((u) => u.role === "admin");
  const gary = state.users.find((u) => u.name === "Gary Miller");
  gary.balance = 100;

  // Create a 2-bus match: Bus 1 cap 5 (1 admin reserved => 4 public seats), Bus 2 Coxhoe-only cap 3 (0 reserved => 3 public seats)
  const in20HoursIso = new Date(Date.now() + 20 * 60 * 60 * 1000).toISOString();
  const match = {
    id: "H-ALLOC-TEST",
    opponent: "Middlesbrough",
    competition: "FA Cup",
    date: "2027-01-09",
    kickoffIso: in20HoursIso,
    bookingStatus: "open",
    autoAllocatedAt24h: false,
    buses: [
      {
        busId: 1, title: "Bus 1", subtitle: "All Villages & Coxhoe",
        capacity: 5, adminReservedSeats: 1, reservedSeatsFree: true,
        isFreeBus: false, adultFare: 12, juniorFare: 8, coxhoeOnly: false,
        stops: [{ name: "Cassop Dene View", time: "10:30" }, { name: "Coxhoe Londis Shop", time: "10:45" }]
      },
      {
        busId: 2, title: "Bus 2", subtitle: "Coxhoe Express",
        capacity: 3, adminReservedSeats: 0, reservedSeatsFree: false,
        isFreeBus: false, adultFare: 12, juniorFare: 8, coxhoeOnly: true,
        stops: [{ name: "Coxhoe Londis Shop", time: "10:45" }]
      }
    ]
  };
  state.homeMatches = [match];
  state.selectedHomeMatchId = match.id;
  state.bookings = [
    // Village passenger from Cassop (even if they had busPreference "2", MUST be forced to Bus 1!)
    { id: 201, matchId: match.id, busId: 2, busPreference: "2", name: "Cassop Member", bookedBy: "Cassop Member", stop: "Cassop Dene View", adults: 1, juniors: 0, total: 12, isAdminReserved: false, manualBusOverride: false },
    // Linked family (Parent Gary + U18 Child Phoebe) from Coxhoe preferring Bus 1
    { id: 202, matchId: match.id, busId: 2, busPreference: "1", name: "Gary Miller", bookedBy: "Gary Miller", stop: "Coxhoe Londis Shop", adults: 1, juniors: 0, total: 12, isAdminReserved: false, manualBusOverride: false },
    { id: 203, matchId: match.id, busId: 2, busPreference: "1", name: "Phoebe Miller", bookedBy: "Gary Miller", stop: "Coxhoe Londis Shop", adults: 0, juniors: 1, total: 8, isAdminReserved: false, manualBusOverride: false },
    // Coxhoe member preferring Bus 1 (fills 4th and final public seat on Bus 1)
    { id: 204, matchId: match.id, busId: 2, busPreference: "1", name: "Coxhoe Pref1", bookedBy: "Coxhoe Pref1", stop: "Coxhoe Londis Shop", adults: 1, juniors: 0, total: 12, isAdminReserved: false, manualBusOverride: false },
    // Additional Coxhoe member preferring Bus 1 -> Bus 1 public capacity (4) is FULL, so MUST overflow to Bus 2!
    { id: 205, matchId: match.id, busId: 1, busPreference: "1", name: "Coxhoe Overflow", bookedBy: "Coxhoe Overflow", stop: "Coxhoe Londis Shop", adults: 1, juniors: 0, total: 12, isAdminReserved: false, manualBusOverride: false }
  ];

  // 5a. Verify Public Capacity Math (Bus 1 public = 5 - 1 = 4, Bus 2 public = 3, Total public = 7, Reserved = 1)
  const stats = vm.runInContext(`getMatchPoolCapacityStats(appState.homeMatches[0])`, h.ctx);
  assert.equal(stats.bus1PublicCap, 4, "Bus 1 public capacity must equal capacity - adminReservedSeats");
  assert.equal(stats.totalPublicCap, 7);
  assert.equal(stats.remainingReservedSeats, 1);

  // 5b. Test 24-hour Automatic Allocator trigger
  h.pushCalls.length = 0;
  const ranAny = await h.window.checkAuto24HourBusAllocations();
  assert.equal(ranAny, true, "checkAuto24HourBusAllocations must automatically trigger within 24h of kickoff");
  assert.ok(match.autoAllocatedAt24h, "match.autoAllocatedAt24h timestamp must be recorded");

  const bCassop = state.bookings.find((b) => b.id === 201);
  const bGary = state.bookings.find((b) => b.id === 202);
  const bPhoebe = state.bookings.find((b) => b.id === 203);
  const bPref1 = state.bookings.find((b) => b.id === 204);
  const bOverflow = state.bookings.find((b) => b.id === 205);

  assert.equal(bCassop.busId, 1, "Cassop village passenger MUST be forced onto Bus 1");
  assert.equal(bGary.busId, 1, "Gary (Coxhoe, Pref Bus 1) assigned to Bus 1");
  assert.equal(bPhoebe.busId, bGary.busId, "Linked family member Phoebe MUST stay on same bus as Gary");
  assert.equal(bPref1.busId, 1, "4th public seat on Bus 1 honors Coxhoe Pref Bus 1");
  assert.equal(bOverflow.busId, 2, "5th passenger (Coxhoe) MUST overflow to Bus 2 when Bus 1 public seats are full");

  // 5c. Test Capacity Enforcement: fill Bus 1's remaining village seats (2 village bookings), then confirm 3rd village booking is BLOCKED while Coxhoe booking still SUCCEEDS via Bus 2!
  const capMatch = {
    id: "H-CAP-TEST",
    opponent: "Leeds",
    competition: "Premier League",
    date: "2027-02-14",
    kickoffIso: new Date(Date.now() + 96 * 60 * 60 * 1000).toISOString(),
    bookingStatus: "open",
    buses: [
      { busId: 1, title: "Bus 1", capacity: 2, adminReservedSeats: 0, isFreeBus: false, adultFare: 12, juniorFare: 8, stops: [{ name: "Cassop Dene View", time: "12:00" }, { name: "Coxhoe Londis Shop", time: "12:15" }] },
      { busId: 2, title: "Bus 2", capacity: 2, adminReservedSeats: 0, isFreeBus: false, adultFare: 12, juniorFare: 8, coxhoeOnly: true, stops: [{ name: "Coxhoe Londis Shop", time: "12:15" }] }
    ]
  };
  state.homeMatches.push(capMatch);
  state.selectedHomeMatchId = capMatch.id;
  state.bookings.push(
    { id: 301, matchId: capMatch.id, busId: 1, name: "Villager 1", stop: "Cassop Dene View", adults: 1, juniors: 0, total: 12 },
    { id: 302, matchId: capMatch.id, busId: 1, name: "Villager 2", stop: "Cassop Dene View", adults: 1, juniors: 0, total: 12 }
  );

  h.window.setUserSession(gary.name, "member");
  h.window.pullLatestCloudStateNow = async () => {};
  h.window.verifyWalletSpendAuthorization = () => true;
  vm.runInContext("renderBusBookingView();", h.ctx);
  h.document.getElementById("booking-stop").value = "Cassop Dene View";
  h.alerts.length = 0;
  await h.window.openBookingModal();
  assert.ok(h.alerts.some((a) => /Bus 1 village seats are full/i.test(a)), "Non-Coxhoe village booking must be blocked when Bus 1 public seats are full");
  assert.equal(state.bookings.some((b) => b.matchId === capMatch.id && b.name === "Gary Miller"), false);

  // Switch pickup to Coxhoe -> MUST succeed onto Bus 2!
  h.document.getElementById("booking-stop").value = "Coxhoe Londis Shop";
  h.alerts.length = 0;
  await h.window.openBookingModal();
  const garyCapBooking = state.bookings.find((b) => b.matchId === capMatch.id && b.name === "Gary Miller");
  assert.ok(garyCapBooking, "Coxhoe booking must succeed when Bus 2 still has public seats");
  assert.equal(garyCapBooking.busId, 2);

  // 5d. Test Free Bus Mode (£0 bypass even when member has £0 balance and without wallet PIN auth)
  const freeMatch = {
    id: "H-FREE-TEST",
    opponent: "Burnley",
    competition: "Premier League",
    date: "2027-03-01",
    kickoffIso: new Date(Date.now() + 120 * 60 * 60 * 1000).toISOString(),
    bookingStatus: "open",
    buses: [
      { busId: 1, title: "Bus 1", capacity: 10, adminReservedSeats: 0, isFreeBus: true, adultFare: 12, juniorFare: 8, stops: [{ name: "Coxhoe Londis Shop", time: "12:00" }] }
    ]
  };
  state.homeMatches.push(freeMatch);
  state.selectedHomeMatchId = freeMatch.id;
  gary.balance = 0;
  let pinCalled = false;
  h.window.verifyWalletSpendAuthorization = () => { pinCalled = true; return false; };
  vm.runInContext("renderBusBookingView();", h.ctx);
  assert.match(h.document.getElementById("travel-coach-price-pill").textContent, /FREE/i, "Free Bus must clearly badge FREE in UI");
  await h.window.openBookingModal();
  const freeBooking = state.bookings.find((b) => b.matchId === freeMatch.id && b.name === "Gary Miller");
  assert.ok(freeBooking, "Free Bus must allow booking with £0 wallet balance");
  assert.equal(freeBooking.total, 0, "Free Bus booking fare must be £0");
  assert.equal(pinCalled, false, "Free Bus must bypass wallet spend authorization");

  // 5e. Test Admin Reserved Seat booking (Free mode)
  h.window.setUserSession(admin.name, "admin");
  state.selectedHomeMatchId = match.id;
  admin.balance = 0;
  vm.runInContext("renderBusBookingView();", h.ctx);
  assert.equal(h.document.getElementById("booking-admin-reserved-group").style.display, "block", "Admin should see Reserved Seat checkbox");
  h.document.getElementById("booking-use-admin-reserved").checked = true;
  h.document.getElementById("booking-stop").value = "Coxhoe Londis Shop";
  await h.window.openBookingModal();
  const adminResBooking = state.bookings.find((b) => b.matchId === match.id && b.isAdminReserved === true);
  assert.ok(adminResBooking, "Admin must be able to book into Admin Reserved seat");
  assert.equal(adminResBooking.total, 0, "Reserved seat with reservedSeatsFree=true must be £0");

  // 5f. Test Manual Admin Bus Reassignment (Add-on to Part 3)
  h.pushCalls.length = 0;
  h.supabaseWrites.length = 0;
  await h.window.adminReassignBookingBus(204, 2); // Move Coxhoe Pref1 from Bus 1 -> Bus 2
  assert.equal(bPref1.busId, 2, "Manual admin reassignment must move passenger to Bus 2");
  assert.equal(bPref1.manualBusOverride, true, "Manual reassignment must set manualBusOverride = true");
  assert.ok(h.supabaseWrites.some((w) => w.table === "club_state"), "Manual reassignment must persist to Supabase");
  assert.ok(h.pushCalls.some((p) => p.body.targetMemberName === "Coxhoe Pref1" && /Bus Assignment Updated/i.test(p.body.title)), "Manual reassignment must trigger push notification");

  // Re-run Smart Allocator -> MUST NOT overwrite manualBusOverride!
  h.window.runSmartBusAllocator(match.id, false);
  assert.equal(bPref1.busId, 2, "Re-running allocator must NOT overwrite manually reassigned passenger");
  assert.equal(bPref1.manualBusOverride, true);
});

// =========================================================================
// TEST 6: AWAY MATCH EOI AUTOFILL PRESERVATION & INDIVIDUAL ADMIN GROUPING
// =========================================================================
test("6. Away EOI: autofill preserves ticked family members (Phoebe), Treat as a group checkbox, and Admin individual rows with shared Group wrapper", () => {
  const h = createAppTestHarness();
  const state = h.getState();

  const gary = state.users.find((u) => u.name === "Gary Miller");
  h.window.setUserSession(gary.name, "member");

  const awayFix = {
    id: "A-TEST-01",
    opponent: "Arsenal",
    competition: "Premier League",
    date: "2027-02-20",
    time: "15:00",
    kickoffIso: new Date(Date.now() + 100 * 60 * 60 * 1000).toISOString(),
    allocation: 20,
    packagePrice: 45,
    status: "Open"
  };
  state.awayFixtures = [awayFix];
  state.awayRegistrations = [];

  vm.runInContext("renderMemberAwayView();", h.ctx);

  // Tick Phoebe Miller (linked family member)
  const cbsBefore = h.document.querySelectorAll(".away-party-member-cb");
  const phoebeCb = cbsBefore.find((cb) => cb.getAttribute("data-name") === "Phoebe Miller");
  assert.ok(phoebeCb, "Linked family member Phoebe Miller must be rendered");
  phoebeCb.checked = true;
  h.window.toggleAwayPartyCheckbox(phoebeCb);

  // Tick "Treat us as a group"
  const grpCb = h.document.getElementById("away-treat-as-group-cb");
  assert.ok(grpCb, "Treat us as a group checkbox must exist");
  grpCb.checked = true;
  h.window.toggleAwayTreatAsGroup(true);

  // Add another branch member via autofill -> Phoebe MUST STAY TICKED!
  h.window.selectAwayExtraMember("Dave Smith", "Adult");

  const cbsAfter = h.document.querySelectorAll(".away-party-member-cb");
  const phoebeAfter = cbsAfter.find((cb) => cb.getAttribute("data-name") === "Phoebe Miller");
  const daveAfter = cbsAfter.find((cb) => cb.getAttribute("data-name") === "Dave Smith");
  assert.equal(phoebeAfter.checked, true, "Autofill MUST preserve Phoebe Miller's ticked checkbox");
  assert.equal(daveAfter.checked, true, "Added autofill member Dave Smith must be ticked");
  assert.equal(h.document.getElementById("away-treat-as-group-cb").checked, true, "Treat us as a group checkbox must remain checked after autofill");

  // Submit Away EOI
  h.window.registerAwayInterest(awayFix.id);

  const regs = state.awayRegistrations.filter((r) => r.fixtureId === awayFix.id);
  assert.equal(regs.length, 3, "Each selected applicant must have their own individual EOI registration record");
  assert.ok(regs.every((r) => r.treatAsGroup === true && r.groupId), "All 3 records must share treatAsGroup=true and a groupId");
  assert.equal(new Set(regs.map((r) => r.groupId)).size, 1, "All 3 members must share the exact same groupId");

  // Switch to Admin Panel Away EOI view
  const admin = state.users.find((u) => u.role === "admin");
  h.window.setUserSession(admin.name, "admin");
  h.window.renderAdminAwayFixture();

  const adminHtml = h.document.getElementById("admin-away-fixture-manager").innerHTML;
  assert.match(adminHtml, /away-eoi-group-box/, "Admin view must visually group linked group members in a shared container");
  assert.match(adminHtml, /Group Request/, "Admin view must show a Group badge");
  const rowMatches = adminHtml.match(/class='away-eoi-member-row'/g) || [];
  assert.equal(rowMatches.length, 3, "Admin view must display 3 individual member rows");
  const succButtons = adminHtml.match(/data-action='notify-successful'/g) || [];
  const unsuccButtons = adminHtml.match(/data-action='notify-unsuccessful'/g) || [];
  assert.equal(succButtons.length, 3, "Every individual member row must have its own Notify Successful button");
  assert.equal(unsuccButtons.length, 3, "Every individual member row must have its own Notify Unsuccessful button");

  // Mark Gary Successful and Dave Unsuccessful independently
  const garyReg = regs.find((r) => r.memberName === "Gary Miller");
  const daveReg = regs.find((r) => r.memberName === "Dave Smith");
  h.pushCalls.length = 0;
  h.window.adminSetAwayMemberOutcome(awayFix.id, garyReg.id, "successful");
  h.window.adminSetAwayMemberOutcome(awayFix.id, daveReg.id, "unsuccessful");

  assert.equal(garyReg.allocated, true);
  assert.equal(garyReg.outcome, "successful");
  assert.equal(daveReg.allocated, false);
  assert.equal(daveReg.outcome, "unsuccessful");
  assert.ok(h.pushCalls.some((p) => p.body.targetMemberName === "Gary Miller" && /Successful/i.test(p.body.title)));
  assert.ok(h.pushCalls.some((p) => p.body.targetMemberName === "Dave Smith" && /Unsuccessful/i.test(p.body.title)));
});

// =========================================================================
// TEST 7: FULL PUSH NOTIFICATION AUDIT & ERROR LOGGING
// =========================================================================
test("7. Push Notification Audit: triggers sendBackgroundPushNotification across all events and logs errors via console.error", async () => {
  const h = createAppTestHarness();
  const state = h.getState();
  const admin = state.users.find((u) => u.role === "admin");
  const gary = state.users.find((u) => u.name === "Gary Miller");

  h.window.setUserSession(admin.name, "admin");
  h.pushCalls.length = 0;

  // 1. Bus Open & Bus Close
  const m = {
    id: "H-PUSH-1", opponent: "Fulham", competition: "Premier League", date: "2027-03-10",
    kickoffIso: new Date(Date.now() + 96 * 60 * 60 * 1000).toISOString(),
    bookingStatus: "draft",
    buses: [{ busId: 1, title: "Bus 1", capacity: 53, adminReservedSeats: 0, isFreeBus: false, adultFare: 12, juniorFare: 8, stops: [{ name: "Coxhoe Londis Shop", time: "12:00" }] }]
  };
  state.homeMatches = [m];
  state.selectedHomeMatchId = m.id;
  h.window.adminToggleBookingStatus(m.id); // Open
  h.window.adminToggleBookingStatus(m.id); // Close
  assert.ok(h.pushCalls.some((p) => p.body.title.startsWith("🚌 Home Bus Now Open")), "Bus Open must trigger push");
  assert.ok(h.pushCalls.some((p) => p.body.title.startsWith("🚌 Home Bus Closed")), "Bus Close must trigger push");

  // 2. Seat Cancel & Refund (Paid AND Free)
  state.bookings = [
    { id: 501, matchId: m.id, busId: 1, name: "Gary Miller", bookedBy: "Gary Miller", stop: "Coxhoe Londis Shop", adults: 1, juniors: 0, total: 12 },
    { id: 502, matchId: m.id, busId: 1, name: "Gary Miller", bookedBy: "Gary Miller", stop: "Coxhoe Londis Shop", adults: 1, juniors: 0, total: 0 }
  ];
  h.window.cancelMyBooking(501);
  h.window.cancelMyBooking(502);
  assert.ok(h.pushCalls.some((p) => /Coach Refund/i.test(p.body.title) && p.body.targetMemberName === "Gary Miller"), "Paid cancel must trigger refund push");
  assert.ok(h.pushCalls.some((p) => /Coach Seat Cancelled/i.test(p.body.title) && p.body.targetMemberName === "Gary Miller"), "Free cancel must trigger cancellation push");

  // 3. Helpdesk Reply (Admin -> Member)
  state.helpdeskTickets = [{ id: "TICK-777", member: "Gary Miller", topic: "Coach", status: "open", messages: [], internalNotes: [] }];
  h.window.openMailboxThreadModal("TICK-777");
  h.document.getElementById("public-reply-input").value = "Your seat is sorted!";
  await h.window.submitPublicReply("TICK-777");
  assert.ok(h.pushCalls.some((p) => /Helpdesk Reply/i.test(p.body.title) && p.body.targetMemberName === "Gary Miller"), "Admin Helpdesk reply must trigger push to member");

  // 4. Direct Message
  h.window.setUserSession(gary.name, "member");
  h.window._activeDMRecipient = admin.name;
  vm.runInContext("renderDirectMessagesView();", h.ctx);
  h.document.getElementById("dm-message-input").value = "See you at Londis!";
  await h.window.sendDirectMessage();
  assert.ok(h.pushCalls.some((p) => p.body.channel === "privateDms" && p.body.targetMemberName === admin.name), "Direct Message must trigger push");

  // 5. Announcement / Broadcast
  h.window.setUserSession(admin.name, "admin");
  h.document.getElementById("admin-news-title").value = "Matchday Update";
  h.document.getElementById("admin-news-body").value = "Coach leaves 15 mins early!";
  await h.window.adminPostAnnouncement();
  assert.ok(h.pushCalls.some((p) => /Matchday Update/.test(p.body.title)), "Admin announcement must trigger broadcast push");

  // 6. Push Error Logging via console.error
  h.consoleErrors.length = 0;
  h.setForcePushError("Edge function timeout");
  const ok = await h.window.sendBackgroundPushNotification({ title: "Fail Test", body: "Testing error log" });
  assert.equal(ok, false, "Failed push invoke must return false");
  assert.ok(h.consoleErrors.length > 0, "Failed push invoke must log error cleanly via console.error");
});

// =========================================================================
// TEST 8: LOGIN INPUT DISABLING, AUTOCOMPLETE HYGIENE & ADMIN BOTTOM NAV TAB
// =========================================================================
test("8. Auth Form Hygiene & Admin Bottom Nav: login inputs disabled when logged in, autocomplete=off on chat/helpdesk, #nav-admin visible only for admins", () => {
  const h = createAppTestHarness();
  const state = h.getState();

  const admin = state.users.find((u) => u.role === "admin");
  const member = state.users.find((u) => u.role !== "admin" && !/Child|Junior/i.test(u.category || ""));
  const loginIds = ["login-username", "login-password-input", "quick-unlock-pin-input", "reg-password", "reg-password-confirm"];

  // Log in as standard member -> login inputs disabled, #nav-admin HIDDEN
  h.window.setUserSession(member.name, "member");
  for (const id of loginIds) {
    assert.equal(h.document.getElementById(id).disabled, true, `${id} must be disabled while logged in`);
  }
  assert.equal(h.document.getElementById("nav-admin").style.display, "none", "#nav-admin must be hidden for non-admin members");

  // Log in as admin -> login inputs disabled, #nav-admin VISIBLE, top #admin-bar HIDDEN (no duplicate Admin button)
  h.window.setUserSession(admin.name, "admin");
  assert.equal(h.document.getElementById("nav-admin").style.display, "flex", "#nav-admin must be visible for admins");
  assert.equal(h.document.getElementById("admin-bar").style.display, "none", "Duplicate top-bar #admin-bar must stay hidden for standard admin view");
  assert.equal(h.document.getElementById("admin-bar").innerHTML, "", "Duplicate top-bar #admin-bar must not render a second Admin Panel button");
  assert.equal((INDEX_HTML.match(/openAdminDrawer\(\)/g) || []).length, 1, "index.html must contain only ONE openAdminDrawer() button (exclusively in bottom nav #nav-admin)");

  // Log out -> login inputs RE-ENABLED, #nav-admin HIDDEN
  h.window.handleLogout();
  for (const id of loginIds) {
    assert.equal(h.document.getElementById(id).disabled, false, `${id} must be re-enabled on logout`);
  }
  assert.equal(h.document.getElementById("nav-admin").style.display, "none", "#nav-admin must be hidden on logout");

  // Static & dynamic autocomplete="off" verification
  assert.match(INDEX_HTML, /id="bus-chat-input"[^>]*autocomplete="off"/i, "bus-chat-input must have autocomplete=off");
  assert.match(INDEX_HTML, /id="helpdesk-query"[^>]*autocomplete="off"/i, "helpdesk-query must have autocomplete=off");
  assert.match(APP_JS, /id='dm-message-input'[^>]*autocomplete='off'/i, "dm-message-input must have autocomplete=off");
  assert.match(APP_JS, /id='public-reply-input'[^>]*autocomplete='off'/i, "public-reply-input must have autocomplete=off");
  assert.match(APP_JS, /id='admin-internal-note-input'[^>]*autocomplete='off'/i, "admin-internal-note-input must have autocomplete=off");
});

// =========================================================================
// TEST 9: MANUAL BUS REASSIGNMENT GUARDS (CAPACITY BLOCK & U18 SEPARATION WARNING)
// =========================================================================
test("9. Manual Bus Reassignment: blocks over-capacity moves and triggers U18 family separation safeguarding warning", async () => {
  const h = createAppTestHarness();
  const state = h.getState();
  const admin = state.users.find((u) => u.role === "admin");
  h.window.setUserSession(admin.name, "admin");

  const match = {
    id: "H-REASSIGN-GUARDS",
    opponent: "Middlesbrough",
    competition: "FA Cup",
    date: "Sat 9 Jan 2027",
    kickoffIso: "2027-01-09T12:15:00Z",
    bookingStatus: "open",
    buses: [
      { busId: 1, title: "Bus 1", capacity: 1, adminReservedSeats: 0, isFreeBus: false, adultFare: 12, juniorFare: 8, stops: [{ name: "Coxhoe Londis Shop", time: "10:30" }] },
      { busId: 2, title: "Bus 2", capacity: 3, adminReservedSeats: 0, isFreeBus: false, adultFare: 12, juniorFare: 8, coxhoeOnly: true, stops: [{ name: "Coxhoe Londis Shop", time: "10:30" }] }
    ]
  };
  state.homeMatches = [match];
  state.selectedHomeMatchId = match.id;
  state.bookings = [
    { id: 901, matchId: match.id, busId: 1, name: "Dave Smith", bookedBy: "Dave Smith", stop: "Coxhoe Londis Shop", adults: 1, juniors: 0, total: 12 },
    { id: 902, matchId: match.id, busId: 2, name: "Gary Miller", bookedBy: "Gary Miller", stop: "Coxhoe Londis Shop", adults: 1, juniors: 0, total: 12 },
    { id: 903, matchId: match.id, busId: 2, name: "Phoebe Miller", bookedBy: "Gary Miller", stop: "Coxhoe Londis Shop", adults: 0, juniors: 1, total: 8 }
  ];

  // (a) Over-capacity manual move: Bus 1 capacity is 1 and already has Dave Smith (1/1) -> moving Gary to Bus 1 MUST be blocked
  h.alerts.length = 0;
  h.pushCalls.length = 0;
  const blockedResult = await h.window.adminReassignBookingBus(902, 1);
  assert.equal(blockedResult, false, "Over-capacity manual move must return false");
  assert.equal(state.bookings.find((b) => b.id === 902).busId, 2, "Passenger must stay on Bus 2 when Bus 1 is full");
  assert.ok(h.alerts.some((a) => a.includes("Cannot move passenger: Bus 1 is at full capacity (1/1).")), "Clear full-capacity alert must be shown");
  assert.equal(h.pushCalls.length, 0, "Blocked move must not dispatch a push notification");

  // Expand Bus 1 capacity to 3 so we can test U18 family separation warning
  match.buses[0].capacity = 3;

  // (b1) U18 separation warning — moving U18 child Phoebe away from linked adult Gary when admin clicks CANCEL -> move cancelled!
  h.confirms.length = 0;
  h.setConfirmResult(false);
  const cancelledChildMove = await h.window.adminReassignBookingBus(903, 1);
  assert.equal(cancelledChildMove, false, "Cancelling U18 separation confirmation must abort the move");
  assert.equal(state.bookings.find((b) => b.id === 903).busId, 2, "Phoebe must remain on Bus 2 with Gary when admin cancels");
  assert.ok(h.confirms.some((c) => /Safeguarding Warning.*separate U18 member Phoebe Miller from their linked adult Gary Miller/i.test(c)), "Must show clear U18 safeguarding separation warning");

  // (b2) U18 separation warning — moving adult Gary away from linked U18 child Phoebe when admin clicks CONFIRM -> move succeeds!
  h.confirms.length = 0;
  h.pushCalls.length = 0;
  h.setConfirmResult(true);
  const confirmedAdultMove = await h.window.adminReassignBookingBus(902, 1);
  assert.equal(confirmedAdultMove, true, "Explicitly confirming U18 separation warning must complete the move");
  assert.equal(state.bookings.find((b) => b.id === 902).busId, 1, "Gary should move to Bus 1 after explicit confirmation");
  assert.equal(state.bookings.find((b) => b.id === 902).manualBusOverride, true);
  assert.ok(h.confirms.some((c) => /Safeguarding Warning.*separate U18 member Phoebe Miller from their linked adult Gary Miller/i.test(c)), "Moving adult away from U18 child must also trigger safeguarding warning");
  assert.ok(h.pushCalls.some((p) => /Bus Assignment Updated/i.test(p.body.title)), "Confirmed move must dispatch push notification");
});

// =========================================================================
// TEST 10: BUS OPEN/CLOSE BROADCAST PUSH, AWAY MEMBER+GUARDIAN/SUBMITTER PUSH & FA CUP CLOUD PRESERVATION
// =========================================================================
test("10. Push Dispatch & FA Cup Persistence: Bus Open/Close broadcasts including admin, Away notifies member + guardian/submitter deduplicated, and cloud sync preserves FA Cup Middlesbrough", async () => {
  const h = createAppTestHarness();
  const state = h.getState();
  const admin = state.users.find((u) => u.role === "admin");
  h.window.setUserSession(admin.name, "admin");

  // (a) Bus Open & Close push dispatch -> broadcasts to ALL subscribed members including admin (excludeMemberName: null)
  const busMatch = {
    id: "H-FA-414",
    opponent: "Middlesbrough",
    competition: "FA Cup",
    date: "Sat 9 Jan 2027",
    kickoffIso: "2027-01-09T12:15:00Z",
    bookingStatus: "draft",
    buses: [{ busId: 1, title: "Bus 1", capacity: 53, adminReservedSeats: 0, isFreeBus: false, adultFare: 12, juniorFare: 8, stops: [{ name: "Coxhoe Londis Shop", time: "10:30" }] }]
  };
  state.homeMatches = [busMatch];
  state.selectedHomeMatchId = busMatch.id;
  h.pushCalls.length = 0;

  h.window.adminToggleBookingStatus(busMatch.id); // Open
  h.window.adminToggleBookingStatus(busMatch.id); // Close

  const openPush = h.pushCalls.find((p) => p.body.title.startsWith("🚌 Home Bus Now Open"));
  const closePush = h.pushCalls.find((p) => p.body.title.startsWith("🚌 Home Bus Closed"));
  assert.ok(openPush, "Bus Open must invoke send-push");
  assert.ok(closePush, "Bus Close must invoke send-push");
  assert.equal(openPush.body.channel, "homeBusOpenClose");
  assert.equal(openPush.body.targetMemberName, null, "Bus Open must target all subscribed members");
  assert.equal(openPush.body.excludeMemberName, null, "Bus Open must NOT exclude the admin's own device");
  assert.equal(closePush.body.channel, "homeBusOpenClose");
  assert.equal(closePush.body.targetMemberName, null, "Bus Close must target all subscribed members");
  assert.equal(closePush.body.excludeMemberName, null, "Bus Close must NOT exclude the admin's own device");

  // (b) Away Ticket Successful & Unsuccessful push dispatch:
  // Case 1: U18 child Phoebe Miller (linkedGuardian: Gary Miller) registered as part of a group by Dave Smith -> notifies ALL 3 (Phoebe, Gary, Dave)
  const awayFix = {
    id: "A-PUSH-01",
    opponent: "Chelsea",
    competition: "Premier League",
    date: "Sat 16 Jan 2027",
    kickoffIso: "2027-01-16T15:00:00Z",
    allocation: 20,
    packagePrice: 45,
    status: "Open"
  };
  state.awayFixtures = [awayFix];
  state.awayRegistrations = [
    {
      id: "eoi-phoebe-group",
      fixtureId: awayFix.id,
      memberName: "Phoebe Miller",
      memberType: "Child",
      submittedBy: "Dave Smith",
      groupId: "GRP-999",
      treatAsGroup: true,
      allocated: false,
      outcome: "pending",
      paid: false,
      individualized: true
    }
  ];

  h.pushCalls.length = 0;
  h.window.adminSetAwayMemberOutcome(awayFix.id, "eoi-phoebe-group", "successful");
  const succTargets = h.pushCalls.filter((p) => p.body.channel === "awayAllocated").map((p) => p.body.targetMemberName);
  assert.deepEqual(succTargets, ["Phoebe Miller", "Gary Miller", "Dave Smith"], "Successful must notify individual member, linked guardian, and group submitter");

  // Case 2: U18 child Phoebe Miller submitted by her own guardian Gary Miller -> deduplicated to 2 targets (Phoebe, Gary — NO duplicate to Gary!)
  state.awayRegistrations[0].submittedBy = "Gary Miller";
  h.pushCalls.length = 0;
  h.window.adminSetAwayMemberOutcome(awayFix.id, "eoi-phoebe-group", "unsuccessful");
  const unsuccTargets = h.pushCalls.filter((p) => p.body.channel === "awayUnsuccessful").map((p) => p.body.targetMemberName);
  assert.deepEqual(unsuccTargets, ["Phoebe Miller", "Gary Miller"], "Unsuccessful must deduplicate when linked guardian and submitter are the same person");

  // (c) FA Cup calendar helper, cup preservation helper, and cloud-sync preservation of Middlesbrough FA Cup
  const calDates = extractCalendarDates(
    { leagues: [{ calendar: ["2027-01-09T08:00Z", "2026-01-01T08:00Z"] }] },
    new Date("2026-12-29T12:00:00Z").getTime()
  );
  assert.deepEqual(calDates, ["20270109"], "extractCalendarDates must extract upcoming YYYYMMDD cup matchdays");

  const preservedCup = mergePreservingUnfetchedCompetitions(
    [{ id: "H-412", opponent: "Hull City", competition: "Premier League", isHome: true, homeAway: "home", kickoffIso: "2027-01-02T15:00:00Z", dateDisplay: "Sat 2 Jan 2027", timeDisplay: "15:00", venue: "Stadium of Light" }],
    FIXTURES_JSON,
    new Date("2026-12-29T12:00:00Z").getTime()
  );
  assert.ok(preservedCup.some((f) => f.opponent === "Middlesbrough" && f.competition === "FA Cup"), "mergePreservingUnfetchedCompetitions must keep FA Cup vs Middlesbrough if cup feed returns empty");

  // Simulate older Supabase cloud state that lacked Middlesbrough FA Cup -> applyIncomingCloudState must retain it!
  await h.window.syncLiveSAFCFixtures();
  vm.runInContext(`applyIncomingCloudState({ _syncTs: Date.now() + 1000, homeMatches: [{ id: "H-412", opponent: "Hull City", competition: "Premier League", date: "Sat 2 Jan 2027", kickoffIso: "2027-01-02T15:00:00Z", bookingStatus: "open", buses: [] }] }, true);`, h.ctx);
  assert.ok(
    state.homeMatches.some((m) => m.opponent === "Middlesbrough" && /FA Cup/i.test(m.competition)),
    "applyIncomingCloudState must merge cached fixtures.json so older Supabase state never wipes FA Cup vs Middlesbrough"
  );
});

// =========================================================================
// TEST 11: PROFILE ANNUAL MEMBERSHIP STATUS, +£5 HOME BUS SURCHARGE & AWAY EOI GATING
// =========================================================================
test("11. Membership Status & Gating: Profile displays Paid/Active vs Unpaid/Inactive, Home Bus adds +£5 surcharge when unpaid (preserving Free Bus £0), and Away EOI blocks non-active members", async () => {
  const h = createAppTestHarness();
  const state = h.getState();

  const matchPaid = {
    id: "H-MEM-PAID",
    opponent: "Coventry City",
    competition: "Premier League",
    date: "Sun 24 Jan 2027",
    kickoffIso: "2027-01-24T14:00:00Z",
    bookingStatus: "open",
    buses: [{ busId: 1, title: "Bus 1", capacity: 49, adminReservedSeats: 0, isFreeBus: false, adultFare: 12, juniorFare: 8, stops: [{ name: "Coxhoe Londis Shop", time: "12:00" }] }]
  };
  const matchFree = {
    id: "H-MEM-FREE",
    opponent: "Levski Sofia",
    competition: "UEFA Europa League",
    date: "Thu 28 Jan 2027",
    kickoffIso: "2027-01-28T20:00:00Z",
    bookingStatus: "open",
    buses: [{ busId: 1, title: "Bus 1", capacity: 49, adminReservedSeats: 0, isFreeBus: true, adultFare: 12, juniorFare: 8, stops: [{ name: "Coxhoe Londis Shop", time: "18:00" }] }]
  };
  const awayFix = {
    id: "A-MEM-GATE",
    opponent: "Chelsea",
    competition: "Premier League",
    date: "Sat 16 Jan 2027",
    kickoffIso: "2027-01-16T15:00:00Z",
    allocation: 20,
    packagePrice: 45,
    status: "Open"
  };

  state.homeMatches = [matchPaid, matchFree];
  state.selectedHomeMatchId = matchPaid.id;
  state.awayFixtures = [awayFix];
  state.awayRegistrations = [];
  state.bookings = [];
  state.duesConfig.activeSeason = "2026/27";
  state.duesConfig.enforceDuesGate = true;

  // (a) Active Paid Member (Gary Miller) -> Profile shows PAID • ACTIVE & standard £12 Home Bus fare
  const gary = state.users.find((u) => u.name === "Gary Miller");
  gary.membershipStatus = "active";
  gary.membershipSeason = "2026/27";
  gary.balance = 50.00;
  h.window.setUserSession(gary.name, "member");

  assert.match(h.document.getElementById("profile-membership-season").textContent, /2026\/27/, "Profile must show current season");
  assert.match(h.document.getElementById("profile-membership-pill").textContent, /PAID.*ACTIVE/i, "Active member must show PAID • ACTIVE pill");
  assert.equal(h.document.getElementById("profile-membership-renew-btn").style.display, "none", "Renew button hidden for active paid members");
  assert.match(h.document.getElementById("party-total-fare-text").innerHTML, /£12\.00/, "Paid member sees standard £12.00 Home Bus fare");

  // (b) Unpaid / Inactive Member (Dave Smith) -> Profile shows UNPAID • INACTIVE, Home Bus adds +£5 surcharge (£12 + £5 = £17), Away EOI is locked
  const dave = state.users.find((u) => u.name === "Dave Smith");
  dave.membershipStatus = "lapsed";
  dave.balance = 50.00;
  h.window.setUserSession(dave.name, "member");

  assert.match(h.document.getElementById("profile-membership-pill").textContent, /UNPAID.*INACTIVE/i, "Unpaid member must show UNPAID • INACTIVE pill");
  assert.equal(h.document.getElementById("profile-membership-renew-btn").style.display, "inline-flex", "Renew button shown for unpaid adult member");
  assert.match(h.document.getElementById("party-surcharge-notice").innerHTML, /\+£5\.00/, "Booking sheet must surface +£5 non-member surcharge");
  assert.match(h.document.getElementById("party-total-fare-text").innerHTML, /£17\.00/, "Unpaid member must be quoted £17.00 (£12 + £5 surcharge)");

  // Complete paid Home Bus booking as unpaid member -> £17.00 deducted!
  await h.window.openBookingModal();
  assert.equal(dave.balance, 33.00, "Unpaid member wallet must be charged £17.00 (£12 base + £5 surcharge)");
  const davePaidBooking = state.bookings.find((b) => b.matchId === matchPaid.id && b.name === "Dave Smith");
  assert.ok(davePaidBooking, "Unpaid member must still be allowed to book Home Bus with surcharge");
  assert.equal(davePaidBooking.total, 17.00);
  assert.equal(davePaidBooking.nonMemberSurcharge, 5.00);

  // (c) Free Reward Bus preserves £0.00 even for unpaid/inactive members
  state.selectedHomeMatchId = matchFree.id;
  h.window.refreshAllViews();
  await h.window.openBookingModal();
  assert.equal(dave.balance, 33.00, "Free Reward Bus must remain £0.00 with zero surcharge deducted");
  const daveFreeBooking = state.bookings.find((b) => b.matchId === matchFree.id && b.name === "Dave Smith");
  assert.ok(daveFreeBooking && daveFreeBooking.total === 0 && daveFreeBooking.isFreeBusBooking === true);

  // (d) Away EOI is locked for unpaid/inactive member with clear notice + Profile quick link, and registerAwayInterest blocks registration
  const awayCardHtml = h.document.getElementById("member-away-status-card").innerHTML;
  assert.match(awayCardHtml, /away-eoi-membership-locked/, "Away EOI card must display locked banner for non-active member");
  assert.match(awayCardHtml, /window\.openProfileView\(\)/, "Away EOI locked banner must provide quick link to Profile");

  h.alerts.length = 0;
  h.window.registerAwayInterest(awayFix.id);
  assert.equal(state.awayRegistrations.length, 0, "Unpaid/inactive member must be blocked from registering Away EOI");
  assert.ok(h.alerts.some((a) => /Active Paid Membership Required/i.test(a)), "Blocked Away EOI must alert member clearly");
});

// =========================================================================
// TEST 12: 3 SURFACE THEMES (LIGHT/DARK/GLASS) + ALL 10 PRESERVED HISTORIC SAFC STRIPS
// =========================================================================
test("12. Themes & Historic Strips: auto-detects prefers-color-scheme, supports light/dark/glass, and preserves all 10 historic SAFC strips with persistence", () => {
  const EXPECTED_STRIPS = [
    "1990-vaux-home",
    "1990-vaux-away",
    "1986-patrick-away",
    "1992-fa-cup-away",
    "1994-avec-gk",
    "1998-lambtons-away",
    "2000-reg-vardy",
    "2023-stealth-third",
    "2024-mining-heritage",
    "2026-hummel-elvis"
  ];

  // (a) Auto-detect prefers-color-scheme: light when no saved preference exists
  const hLightAuto = createAppTestHarness({ prefersColorScheme: "light" });
  assert.equal(hLightAuto.document.documentElement.getAttribute("data-theme"), "light", "First load with prefers-color-scheme: light must default to light");
  assert.equal(hLightAuto.document.documentElement.getAttribute("data-strip"), "1990-vaux-home", "Default historic strip must stay 1990-vaux-home");

  // (b) Auto-detect prefers-color-scheme: dark when no saved preference exists
  const hDarkAuto = createAppTestHarness({ prefersColorScheme: "dark" });
  assert.equal(hDarkAuto.document.documentElement.getAttribute("data-theme"), "dark", "First load with prefers-color-scheme: dark must default to dark");

  // (c) Verify all 10 historic strips exist in SAFC_KIT_THEMES and in index.html selector, and persist alongside light/dark/glass
  const kitKeys = Object.keys(hDarkAuto.window.SAFC_KIT_THEMES || {});
  assert.deepEqual(kitKeys, EXPECTED_STRIPS, "All 10 historic SAFC strip keys must be preserved");
  for (const key of EXPECTED_STRIPS) {
    assert.ok(INDEX_HTML.includes(`value="${key}"`), `index.html strip picker must include option ${key}`);
  }

  for (const mode of ["light", "dark", "glass"]) {
    hDarkAuto.window.setSurfaceTheme(mode);
    assert.equal(hDarkAuto.document.documentElement.getAttribute("data-theme"), mode, `data-theme must switch to ${mode}`);
    assert.equal(hDarkAuto.localStorage.getItem("safc_surface_theme"), mode, `safc_surface_theme must persist ${mode}`);

    for (const strip of EXPECTED_STRIPS) {
      hDarkAuto.window.handleThemeSelectChange(strip);
      assert.equal(hDarkAuto.document.documentElement.getAttribute("data-strip"), strip, `data-strip must switch to ${strip} in ${mode} mode`);
      assert.equal(hDarkAuto.localStorage.getItem("safc_active_theme"), strip, `safc_active_theme must persist ${strip}`);
      assert.ok(hDarkAuto.document.documentElement.style.getPropertyValue("--safc-red"), `CSS --safc-red must be set for ${strip}`);
      assert.ok(hDarkAuto.document.documentElement.style.getPropertyValue("--strip-primary-fg"), `Contrast-safe --strip-primary-fg must be set for ${strip}`);
    }
  }

  // Bright yellow & neon lime strips must use dark foreground text on primary fills
  hDarkAuto.window.handleThemeSelectChange("1986-patrick-away");
  assert.equal(hDarkAuto.document.documentElement.style.getPropertyValue("--strip-primary-fg"), "#0f172a", "Canary Yellow strip must use dark foreground text");
  hDarkAuto.window.handleThemeSelectChange("1994-avec-gk");
  assert.equal(hDarkAuto.document.documentElement.style.getPropertyValue("--strip-primary-fg"), "#0f172a", "Neon Lime GK strip must use dark foreground text");

  // (d) Reloading with saved localStorage restores BOTH surface theme and historic strip
  const hRestored = createAppTestHarness({
    prefersColorScheme: "light",
    initialLocalStorage: {
      safc_surface_theme: "glass",
      safc_active_theme: "1986-patrick-away"
    }
  });
  assert.equal(hRestored.document.documentElement.getAttribute("data-theme"), "glass", "Saved glass surface theme must restore over prefers-color-scheme");
  assert.equal(hRestored.document.documentElement.getAttribute("data-strip"), "1986-patrick-away", "Saved historic strip must restore");
});

// =========================================================================
// TEST 13: v28 NAVIGATION ARCHITECTURE, TRAVEL SUB-TAB MEMORY & NO QR PASS
// =========================================================================
test("13. v28 Navigation & UX: Top header has Comms + Profile only (no QR pass, no top Admin), Bottom nav has 3/4 tabs, Travel remembers sub-tab, and U18 lock hides header actions", () => {
  const h = createAppTestHarness();
  const state = h.getState();

  // No QR code pass anywhere in index.html
  assert.doesNotMatch(INDEX_HTML, /qr-code|qrcode|digital qr/i, "No QR code / digital QR pass may be added");

  // Bottom bar contains ONLY Home, Travel, Cards, Admin (no Comms/Profile in bottom bar)
  assert.ok(h.document.getElementById("nav-home"), "#nav-home must exist");
  assert.ok(h.document.getElementById("nav-travel"), "#nav-travel must exist");
  assert.ok(h.document.getElementById("nav-fundraiser"), "#nav-fundraiser must exist");
  assert.ok(h.document.getElementById("nav-admin"), "#nav-admin must exist");
  assert.equal(h.document.getElementById("nav-comms"), null, "Comms must live in top header, not bottom bar");
  assert.equal(h.document.getElementById("nav-profile"), null, "Profile must live in top header, not bottom bar");

  // Top header has Comms + Profile buttons
  assert.ok(h.document.getElementById("header-comms-btn"), "#header-comms-btn must exist");
  assert.ok(h.document.getElementById("header-profile-btn"), "#header-profile-btn must exist");

  // Log in as standard member -> header actions visible with initials, bottom Admin hidden
  const gary = state.users.find((u) => u.name === "Gary Miller");
  h.window.setUserSession(gary.name, "member");
  assert.equal(h.document.getElementById("header-actions").style.display, "flex");
  assert.equal(h.document.getElementById("header-profile-initials").textContent, "GM");
  assert.equal(h.document.getElementById("nav-admin").style.display, "none");

  // Travel segmented sub-tab remembers last viewed sub-tab in sessionStorage
  h.window.openTravelView("away");
  assert.equal(h.sessionStorage.getItem("safc_travel_subtab"), "away", "Travel sub-tab must persist in sessionStorage");
  assert.equal(h.document.getElementById("travel-pane-away").style.display, "block");
  assert.equal(h.document.getElementById("travel-pane-home").style.display, "none");

  // Navigate away to Home and back to Travel -> remembers 'away'
  h.window.switchTab("view-hud", h.document.getElementById("nav-home"));
  h.window.switchTab("view-travel", h.document.getElementById("nav-travel"));
  assert.equal(h.document.getElementById("travel-pane-away").style.display, "block", "Returning to Travel must restore remembered Away EOI sub-tab");

  // Comms Hub 3-way toggle (Announcements | Messages | Helpdesk)
  h.window.openCommsView("news");
  assert.equal(h.document.getElementById("comms-sub-news").style.display, "block");
  h.window.switchCommsSubTab("messages");
  assert.equal(h.document.getElementById("comms-sub-messages").style.display, "block");
  assert.equal(h.document.getElementById("comms-sub-news").style.display, "none");
  h.window.switchCommsSubTab("desk");
  assert.equal(h.document.getElementById("comms-sub-desk").style.display, "block");

  // Bottom sheets open & close cleanly
  h.window.openBottomSheet("sheet-home-bus-booking");
  assert.equal(h.document.getElementById("sheet-home-bus-booking").style.display, "flex");
  h.window.closeBottomSheet("sheet-home-bus-booking");
  assert.equal(h.document.getElementById("sheet-home-bus-booking").style.display, "none");

  // U18 Pending Safeguarding lock hides BOTH bottom nav AND top header actions
  const phoebe = state.users.find((u) => u.name === "Phoebe Miller");
  phoebe.safeguardingStatus = "pending";
  h.window.setUserSession(phoebe.name, "member");
  assert.equal(h.document.getElementById("u18-holding-screen").style.display, "flex");
  assert.equal(h.document.getElementById("bottom-bar").style.display, "none");
  assert.equal(h.document.getElementById("header-actions").style.display, "none", "Locked U18 holding screen must also hide header Comms/Profile actions");
});

// =========================================================================
// TEST 14: v29 SCROLLABILITY IN ADMIN, PROFILE SETTINGS & BOTTOM SHEETS
// =========================================================================
test("14. v29 Scrollability: Admin & Settings drawers open with display:flex, clear body scroll lock on close/tab switch, and styles.css enforces min-height:0 + overflow-y:auto + bottom clearance", () => {
  const h = createAppTestHarness();
  const state = h.getState();

  // Verify CSS enforces flex-column drawers, min-height:0, vertical touch scrolling, overscroll containment, and bottom-nav clearance
  assert.match(STYLES_CSS, /#admin-drawer:not\(\.hidden\),\s*#settings-drawer:not\(\.hidden\)\s*\{[^}]*display:\s*flex\s*!important/s, "Visible Admin and Settings drawers must stay display:flex");
  assert.match(STYLES_CSS, /#admin-drawer\s*>\s*\.drawer-content,\s*#settings-drawer\s*>\s*\.drawer-content\s*\{[^}]*min-height:\s*0;[^}]*overflow-y:\s*auto;[^}]*-webkit-overflow-scrolling:\s*touch;[^}]*overscroll-behavior:\s*contain;/s, "Drawer scroll containers must have min-height:0, overflow-y:auto, touch scrolling, and overscroll-behavior:contain");
  assert.match(STYLES_CSS, /#admin-drawer\s*>\s*\.drawer-content,\s*#settings-drawer\s*>\s*\.drawer-content\s*\{[^}]*padding:[^;]*calc\(112px \+ env\(safe-area-inset-bottom/s, "Drawer scroll containers must clear the fixed bottom nav bar");
  assert.match(STYLES_CSS, /\.tab-view\s*\{[^}]*padding:[^;]*calc\(1(?:04|12|16|20)px \+ env\(safe-area-inset-bottom/s, "Full-page views must clear the fixed bottom nav bar");
  assert.match(STYLES_CSS, /\.modal-sheet,\s*\.bottom-sheet\s*\{[^}]*min-height:\s*0;[^}]*overflow-y:\s*auto;[^}]*overscroll-behavior:\s*contain;/s, "Bottom sheets and modals must scroll vertically with overscroll-behavior:contain");

  // Log in as Admin and open Admin drawer -> must set display:'flex' (NEVER 'block') and lock body scroll
  const admin = state.users.find((u) => u.role === "admin");
  h.window.setUserSession(admin.name, "admin");
  h.window.openAdminDrawer();
  const adminDrawer = h.document.getElementById("admin-drawer");
  assert.equal(adminDrawer.style.display, "flex", "openAdminDrawer must set display:flex so .drawer-content scrolls");
  assert.equal(h.document.body.style.overflow, "hidden", "Body scroll lock should engage while Admin drawer is open");

  // Switching to Buses subtab renders bus controls + Add Bus inside scrollable Admin drawer
  h.window.switchAdminTool("buses");
  assert.equal(h.document.getElementById("admin-pane-buses").style.display, "block", "Admin Buses pane must be active");
  assert.match(INDEX_HTML, /id="admin-match-buses-container"/, "Admin Buses container must exist");
  assert.match(INDEX_HTML, /adminAddBusToSelectedMatch|\+ Add Bus/i, "Add Bus control must be present in Admin Buses pane");

  // Closing Admin drawer must restore body scroll cleanly
  h.window.closeAdminDrawer();
  assert.equal(adminDrawer.style.display, "none");
  assert.equal(h.document.body.style.overflow, "", "closeAdminDrawer must clear body scroll lock");

  // Opening Profile -> App Settings drawer must set display:'flex' and lock body scroll
  h.window.openSettingsDrawer();
  const settingsDrawer = h.document.getElementById("settings-drawer");
  assert.equal(settingsDrawer.style.display, "flex", "openSettingsDrawer must set display:flex so Settings scrolls");
  assert.equal(h.document.body.style.overflow, "hidden", "Body scroll lock should engage while Settings drawer is open");

  // Switching main tabs while a drawer/sheet is open must close overlays and clear body scroll lock
  h.window.openBottomSheet("sheet-home-bus-booking");
  h.window.switchTab("view-travel", h.document.getElementById("nav-travel"));
  assert.equal(h.document.getElementById("sheet-home-bus-booking").style.display, "none", "switchTab must close bottom sheets");
  assert.equal(h.document.getElementById("settings-drawer").style.display, "none", "switchTab must close Settings drawer");
  assert.equal(h.document.body.style.overflow, "", "switchTab must leave body scroll cleanly unlocked");
});

// =========================================================================
// TEST 15: v29 REAL-TIME PRIVATE DMs IN COMMS (WHATSAPP-STYLE LIVE UPDATES)
// =========================================================================
test("15. v29 Real-Time Private DMs: open DM thread subscribes to Realtime + 4s poll + SW push bridge, updates DOM live with zero duplicates & draft preservation, and cleans up on leave", () => {
  const h = createAppTestHarness();
  const state = h.getState();

  // Verify sw.js broadcasts PUSH_RECEIVED via postMessage to open clients
  assert.match(SW_JS, /type:\s*['"]PUSH_RECEIVED['"]/, "sw.js push handler must broadcast PUSH_RECEIVED to open clients");
  assert.match(SW_JS, /client\.postMessage/, "sw.js must postMessage to window clients on incoming push");

  // Log in as Gary Miller and open Comms -> Messages -> Private DMs with Dave Smith
  const gary = state.users.find((u) => u.name === "Gary Miller");
  h.window.setUserSession(gary.name, "member");
  state.directMessages = [
    { id: "dm-init-1", from: "Dave Smith", to: "Gary Miller", text: "What time is the bus leaving?", time: "10:00", timestamp: Date.now() - 60000 }
  ];

  h.window.openCommsView("messages");
  h.window._activeDMRecipient = "Dave Smith";
  h.window.switchCommsSubTab("dm");

  // Verify Realtime channel and 4-second visible fallback poll started
  const dmChannels = h.realtimeChannels.filter((c) => c.name.startsWith("dm-live-thread-"));
  assert.ok(dmChannels.length >= 1, "Opening Private DM thread must subscribe to dedicated Supabase Realtime channel");
  assert.ok([...h.activeIntervals.values()].some((t) => t.ms === 4000), "Opening visible Private DM thread must start 4-second fallback poll");

  // Simulate user typing a draft message in #dm-message-input
  const draftInput = h.document.getElementById("dm-message-input");
  assert.ok(draftInput, "#dm-message-input must be mounted in open DM thread");
  draftInput.value = "Draft reply in progress...";

  // Dispatch simulated Service Worker PUSH_RECEIVED event with a new DM from Dave Smith
  assert.ok(h.swMessageListeners.length >= 1, "app.js must register a navigator.serviceWorker message listener");
  const incomingPushPayload = {
    type: "PUSH_RECEIVED",
    channel: "privateDms",
    title: "💬 Message from Dave Smith",
    body: "See you at Coxhoe Londis at 10:45!",
    targetTab: "view-comms",
    sender: "Dave Smith",
    dmMessage: {
      id: "dm-live-99",
      from: "Dave Smith",
      to: "Gary Miller",
      text: "See you at Coxhoe Londis at 10:45!",
      time: "10:05",
      timestamp: Date.now()
    }
  };
  h.swMessageListeners.forEach((fn) => fn({ data: incomingPushPayload }));

  const feedEl = h.document.getElementById("active-dm-feed");
  assert.ok(feedEl, "#active-dm-feed must exist");
  assert.match(feedEl.innerHTML, /See you at Coxhoe Londis at 10:45!/, "Incoming SW push DM must render live inside #active-dm-feed without leaving the thread");
  assert.equal(h.document.getElementById("dm-message-input").value, "Draft reply in progress...", "Live incoming DM update must NOT wipe the user's typed draft");

  // Dispatch the exact same message again (duplicate push / cloud sync overlap) -> MUST NOT duplicate!
  h.window.handleIncomingDirectMessageEvent(incomingPushPayload);
  const occurrences = (feedEl.innerHTML.match(/See you at Coxhoe Londis at 10:45!/g) || []).length;
  assert.equal(occurrences, 1, "Duplicate DM deliveries must be deduplicated cleanly");
  assert.equal(state.directMessages.filter((m) => m.id === "dm-live-99").length, 1, "appState.directMessages must contain only one copy of dm-live-99");

  // Leaving the DM tab / switching to Home must clean up Realtime channel and clear the 4s fallback poll
  h.window.switchTab("view-hud", h.document.getElementById("nav-home"));
  assert.ok(h.removedRealtimeChannels.length >= 1, "Leaving DM thread must remove the dedicated Supabase Realtime channel");
  assert.equal([...h.activeIntervals.values()].some((t) => t.ms === 4000), false, "Leaving DM thread must clear the 4s fallback poll interval");
});

// =========================================================================
// TEST 16: v29 READABLE BASE TEXT & LIVE AUTO-SAVING S / M / L SCALING
// =========================================================================
test("16. v29 Typography & Scaling: Small/Medium/Large scales html[data-font-size] via rem (including Settings), applies live, auto-saves, and restores across reload", () => {
  // Verify styles.css defines distinct root font-size steps & rem scaling for body, Settings, and DM bubbles
  assert.match(STYLES_CSS, /html\[data-font-size="small"\][^{]*\{\s*font-size:\s*14\.5px;/s, "Small scale must set root font-size: 14.5px");
  assert.match(STYLES_CSS, /html\[data-font-size="medium"\][^{]*\{\s*font-size:\s*16px;/s, "Medium scale must set root font-size: 16px");
  assert.match(STYLES_CSS, /html\[data-font-size="large"\][^{]*\{\s*font-size:\s*19px;/s, "Large scale must set root font-size: 19px");
  assert.match(STYLES_CSS, /\.dm-msg-bubble\s*\{[^}]*font-size:\s*0\.96875rem;/s, "DM bubbles must use readable ~15.5px rem typography");
  assert.match(INDEX_HTML, /id="ui-size-autosave-note"/, "App Settings must show inline Saved automatically note next to S/M/L selector");
  assert.match(INDEX_HTML, /data-font-size/, "index.html pre-paint bootstrap must restore data-font-size before render");

  const h = createAppTestHarness();
  assert.equal(h.document.documentElement.getAttribute("data-font-size"), "medium", "Default font size must be medium");
  assert.equal(h.document.documentElement.getAttribute("data-ui-size"), "medium", "data-ui-size must mirror data-font-size");

  // Tap Large -> applies immediately, updates Settings badge + autosave note + aria-pressed, and persists to localStorage
  h.window.setAppUISize("large");
  assert.equal(h.document.documentElement.getAttribute("data-font-size"), "large");
  assert.equal(h.document.documentElement.getAttribute("data-ui-size"), "large");
  assert.equal(h.document.getElementById("ui-size-badge").textContent, "Large");
  assert.match(h.document.getElementById("ui-size-autosave-note").textContent, /Saved automatically/i);
  assert.equal(h.document.getElementById("size-btn-large").getAttribute("aria-pressed"), "true");
  assert.equal(h.document.getElementById("size-btn-medium").getAttribute("aria-pressed"), "false");
  assert.equal(h.localStorage.getItem("safc_font_size"), "large");
  assert.equal(h.localStorage.getItem("safc_ui_size"), "large");

  // Tap Small -> applies immediately and auto-saves
  h.window.setAppUISize("small");
  assert.equal(h.document.documentElement.getAttribute("data-font-size"), "small");
  assert.equal(h.document.getElementById("ui-size-badge").textContent, "Small");
  assert.equal(h.localStorage.getItem("safc_font_size"), "small");

  // Simulate full reload with persisted 'large' preference -> restores immediately on boot
  const hReloaded = createAppTestHarness({
    initialLocalStorage: { safc_font_size: "large" }
  });
  assert.equal(hReloaded.document.documentElement.getAttribute("data-font-size"), "large", "Persisted large font size must restore on reload");
  assert.equal(hReloaded.document.documentElement.getAttribute("data-ui-size"), "large");
  assert.equal(hReloaded.document.getElementById("ui-size-badge").textContent, "Large");
});

// =========================================================================
// TEST 17: v30 HEADER PROFILE BUTTON, HOME CLEAN-UP, NO COUNTDOWN & TYPO FIX
// =========================================================================
test("17. v30 Header & Home Hygiene: Comms + Profile avatar buttons stay visible across all tabs, Profile opens cleanly, bottom member strip & countdown box removed, Cassop Dene View fixed", () => {
  // Repo typo check: zero occurrences of 'Cassop Dene VIew' in app.js or index.html
  assert.doesNotMatch(APP_JS, /Cassop Dene VIew/, "Cassop Dene VIew typo must be fixed in app.js");
  assert.doesNotMatch(INDEX_HTML, /Cassop Dene VIew/, "Cassop Dene VIew typo must not appear in index.html");

  // Countdown box & duplicate Home bottom member strip must be absent from index.html
  assert.doesNotMatch(INDEX_HTML, /id="hud-countdown-box"|id="hud-countdown-text"|id="hud-countdown-stop"/, "Home bus departure countdown box must be removed");
  assert.doesNotMatch(INDEX_HTML, /class="card member-strip-card"|id="hud-member-name"|id="hud-subs-badge"/, "Duplicate Profile/Membership strip card must be removed from bottom of Home");
  assert.match(INDEX_HTML, /id="hud-weather-box"/, "Match Weather tile must remain in Next Home Bus card");
  assert.match(INDEX_HTML, /id="hud-pickup-line"/, "Concise pickup line must exist in Next Home Bus card");

  const h = createAppTestHarness();
  const state = h.getState();
  const admin = state.users.find((u) => u.role === "admin");

  // Even if duesAndPass module flag is toggled false, top-right Profile button MUST stay visible
  state.modules.duesAndPass = false;
  h.window.setUserSession(admin.name, "admin");

  const hdrComms = h.document.getElementById("header-comms-btn");
  const hdrProfile = h.document.getElementById("header-profile-btn");
  const hdrActions = h.document.getElementById("header-actions");
  assert.ok(hdrComms && hdrProfile && hdrActions, "Header Comms & Profile buttons must exist");
  assert.equal(hdrActions.style.display, "flex");
  assert.equal(hdrComms.style.display, "inline-flex", "Comms button must stay visible");
  assert.equal(hdrProfile.style.display, "inline-flex", "Profile button must stay visible even when duesAndPass module is false");
  assert.equal(h.document.getElementById("header-profile-initials").textContent, "GS", "Profile button must show member initials fallback");

  // Zero ticking 1000ms countdown setInterval loops created on Home render
  assert.equal([...h.activeIntervals.values()].some((t) => t.ms === 1000), false, "No 1000ms bus countdown interval may be running");
  assert.equal(h.document.getElementById("hud-countdown-box"), null, "#hud-countdown-box must not exist");
  assert.match(h.document.getElementById("hud-pickup-line").textContent, /Pickup: Cassop Dene View • 12:15/, "Concise pickup line must render with fixed Cassop Dene View spelling");

  // Tapping Profile from Travel, Cards, and open Admin drawer must open #view-profile cleanly
  h.window.openTravelView("home");
  assert.equal(hdrProfile.style.display, "inline-flex", "Profile button stays visible on Travel tab");
  h.window.openProfileView();
  assert.equal(h.document.getElementById("view-profile").classList.contains("active"), true, "Profile opens from Travel tab");

  h.window.switchTab("view-fundraising", h.document.getElementById("nav-fundraiser"));
  assert.equal(hdrProfile.style.display, "inline-flex", "Profile button stays visible on Cards tab");
  h.window.openProfileView();
  assert.equal(h.document.getElementById("view-profile").classList.contains("active"), true, "Profile opens from Cards tab");

  h.window.openAdminDrawer();
  assert.equal(h.document.getElementById("admin-drawer").style.display, "flex");
  h.window.openProfileView();
  assert.equal(h.document.getElementById("admin-drawer").style.display, "none", "Opening Profile from Admin closes Admin drawer");
  assert.equal(h.document.getElementById("view-profile").classList.contains("active"), true, "Profile opens from Admin tab");
});

// =========================================================================
// TEST 18: v30 HOME "ACTION REQUIRED" RESTRICTED TO UNPAID ITEMS ONLY
// =========================================================================
test("18. v30 Action Required Banner: hidden when membership, buses & allocated away tickets are paid/free, and shows/clears for each of the 3 unpaid cases", () => {
  const h = createAppTestHarness();
  const state = h.getState();

  const gary = state.users.find((u) => u.name === "Gary Miller");
  gary.membershipStatus = "active";

  const matchPaid = {
    id: "H-ACT-1",
    opponent: "Middlesbrough",
    competition: "FA Cup",
    date: "2027-01-09",
    time: "12:15",
    kickoffIso: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
    bookingStatus: "open",
    buses: [{ busId: 1, title: "Bus 1", capacity: 53, adminReservedSeats: 0, isFreeBus: false, adultFare: 12, juniorFare: 8, stops: [{ name: "Cassop Dene View", time: "10:15" }] }]
  };
  const awayFix = {
    id: "A-ACT-1",
    opponent: "Chelsea",
    competition: "Premier League",
    date: "2027-01-16",
    time: "15:00",
    kickoffIso: new Date(Date.now() + 120 * 60 * 60 * 1000).toISOString(),
    allocation: 20,
    packagePrice: 45,
    status: "Open"
  };
  state.homeMatches = [matchPaid];
  state.awayFixtures = [awayFix];

  // Baseline: Active paid membership + paid bus + £0 free bus (even with paid:false) + PAID allocated away ticket -> Action Required MUST BE HIDDEN!
  state.bookings = [
    { id: 901, matchId: matchPaid.id, busId: 1, name: "Gary Miller", bookedBy: "Gary Miller", stop: "Cassop Dene View", adults: 1, juniors: 0, total: 12, paid: true },
    { id: 902, matchId: matchPaid.id, busId: 1, name: "Gary Miller", bookedBy: "Gary Miller", stop: "Cassop Dene View", adults: 1, juniors: 0, total: 0, paid: false, isFreeBusBooking: true }
  ];
  state.awayRegistrations = [
    { id: "eoi-paid-1", fixtureId: awayFix.id, memberName: "Gary Miller", submittedBy: "Gary Miller", allocated: true, paid: true, individualized: true }
  ];

  h.window.setUserSession(gary.name, "member");
  const box = h.document.getElementById("hud-actions-box");
  const list = h.document.getElementById("hud-actions-list");
  assert.equal(box.style.display, "none", "ACTION REQUIRED must be hidden when membership, paid/free bus bookings, and allocated away tickets are all settled");
  assert.equal(list.innerHTML, "");

  // Case 1: Unpaid Home Bus seat (> £0) -> shows Action Required, View jumps to Travel -> Home Bus, clears when marked paid
  state.bookings[0].paid = false;
  h.window.renderHUDView();
  assert.equal(box.style.display, "block", "ACTION REQUIRED must show for unpaid Home Bus seat (> £0)");
  assert.match(list.innerHTML, /Home Bus Payment Due/i);
  assert.match(list.innerHTML, /openHomeBusMatchFromAction/);
  h.window.openHomeBusMatchFromAction(matchPaid.id);
  assert.equal(h.document.getElementById("view-travel").classList.contains("active"), true);
  assert.equal(h.document.getElementById("travel-pane-home").style.display, "block");
  state.bookings[0].paid = true;
  h.window.renderHUDView();
  assert.equal(box.style.display, "none", "ACTION REQUIRED must clear immediately once Home Bus seat is marked paid");

  // Case 2: Unpaid Allocated Away Ticket -> shows Action Required, View jumps to Travel -> Away EOI, clears when marked paid
  state.awayRegistrations[0].paid = false;
  h.window.renderHUDView();
  assert.equal(box.style.display, "block", "ACTION REQUIRED must show for unpaid allocated Away Ticket");
  assert.match(list.innerHTML, /Away Ticket Payment Due/i);
  assert.match(list.innerHTML, /openAwayFixtureFromAction/);
  h.window.openAwayFixtureFromAction(awayFix.id);
  assert.equal(h.document.getElementById("view-travel").classList.contains("active"), true);
  assert.equal(h.document.getElementById("travel-pane-away").style.display, "block");
  state.awayRegistrations[0].paid = true;
  h.window.renderHUDView();
  assert.equal(box.style.display, "none", "ACTION REQUIRED must clear immediately once Away Ticket is marked paid");

  // Case 3: Unpaid Current-Season Annual Membership -> shows Action Required, View jumps to Profile, clears when active
  gary.membershipStatus = "lapsed";
  h.window.renderHUDView();
  assert.equal(box.style.display, "block", "ACTION REQUIRED must show for unpaid current-season membership");
  assert.match(list.innerHTML, /Annual Membership Unpaid/i);
  assert.match(list.innerHTML, /window\.openProfileView\(\)/);
  gary.membershipStatus = "active";
  h.window.renderHUDView();
  assert.equal(box.style.display, "none", "ACTION REQUIRED must clear immediately once membership is marked active/paid");
});

// =========================================================================
// TEST 19: v30 ADMIN BANK/CASH CREDIT UNIQUE-ID MEMBER DROPDOWN
// =========================================================================
test("19. v30 Admin Bank/Cash Credit: uses alphabetical unique-ID dropdown, blocks empty selection, and disambiguates members sharing identical names", async () => {
  const h = createAppTestHarness();
  const state = h.getState();

  // Seed two members with the EXACT same full name but distinct unique IDs and nicknames
  state.users.push(
    { id: "mem-dup-1", name: "John Smith", nickname: "Smudge", memberNo: "COX-201", email: "john1@coxhoe.test", role: "member", category: "Adult", dob: "1980-01-01", balance: 10.00, membershipStatus: "active", safeguardingStatus: "approved" },
    { id: "mem-dup-2", name: "John Smith", nickname: "Big John", memberNo: "COX-202", email: "john2@coxhoe.test", role: "member", category: "Adult", dob: "1982-02-02", balance: 5.00, membershipStatus: "active", safeguardingStatus: "approved" }
  );

  const admin = state.users.find((u) => u.role === "admin");
  h.window.setUserSession(admin.name, "admin");
  h.window.openAdminDrawer();
  h.window.switchAdminTool("treasury");

  const sel = h.document.getElementById("admin-credit-member-select");
  const amtInput = h.document.getElementById("admin-credit-amount");
  const noteInput = h.document.getElementById("admin-credit-note");
  assert.ok(sel && amtInput && noteInput, "Admin credit dropdown & inputs must exist in DOM");

  // Placeholder is disabled with empty value, and member options are sorted alphabetically with disambiguated labels
  assert.equal(sel.options[0].value, "", "First option must be empty placeholder");
  assert.equal(sel.options[0].disabled, true, "Placeholder option must be disabled");
  assert.match(sel.options[0].textContent, /Select a member/i);

  const memberOpts = sel.options.slice(1);
  const labels = memberOpts.map((o) => o.textContent);
  const sortedNames = memberOpts.map((o) => o.textContent.split(" — ")[0].split(" (")[0].toLowerCase());
  assert.deepEqual(sortedNames, [...sortedNames].sort(), "Dropdown options must be sorted alphabetically by name");
  assert.ok(labels.some((l) => l.includes("John Smith (Smudge) — #COX-201")), "Must display disambiguated nickname & memberNo for first John Smith");
  assert.ok(labels.some((l) => l.includes("John Smith (Big John) — #COX-202")), "Must display disambiguated nickname & memberNo for second John Smith");

  // Reject submission with no member selected (placeholder "")
  sel.value = "";
  amtInput.value = "25.00";
  h.alerts.length = 0;
  const rejectedEmpty = await h.window.adminManualWalletCredit();
  assert.equal(rejectedEmpty, false, "Must reject credit submission when no member ID is selected");
  assert.ok(h.alerts.some((a) => /select an existing member/i.test(a)));

  // Reject typed name string (not a valid unique member ID!)
  sel.value = "John Smith";
  const rejectedName = await h.window.adminManualWalletCredit();
  assert.equal(rejectedName, false, "Must NOT match by typed member name string");

  // Select exact unique ID for second John Smith ("mem-dup-2") and credit £25.00
  sel.value = "mem-dup-2";
  amtInput.value = "25.00";
  noteInput.value = "Bank Transfer Ref 992";
  h.alerts.length = 0;
  h.pushCalls.length = 0;
  const ok = await h.window.adminManualWalletCredit();
  assert.equal(ok, true, "Valid unique member ID credit must succeed");

  const john1 = state.users.find((u) => u.id === "mem-dup-1");
  const john2 = state.users.find((u) => u.id === "mem-dup-2");
  assert.equal(john1.balance, 10.00, "Other member sharing same name MUST NOT be credited");
  assert.equal(john2.balance, 30.00, "Exact selected member ID MUST be credited £25.00 (5 -> 30)");
  assert.ok(h.pushCalls.some((p) => p.body.channel === "duesAndWallet" && /£25\.00/.test(p.body.title)), "Push notification must fire on manual wallet credit");

  // Adding a new member and refreshing keeps dropdown synced automatically
  state.users.push({ id: "mem-new-9", name: "Alice Brown", memberNo: "COX-209", role: "member", category: "Adult", dob: "1991-05-05", balance: 0, membershipStatus: "active" });
  h.window.refreshAllViews();
  assert.equal(sel.options[1].value, "mem-new-9", "Newly added member Alice Brown must appear first alphabetically in dropdown");
});



