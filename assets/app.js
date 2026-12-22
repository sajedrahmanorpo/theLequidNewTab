"use strict";

const KEY = "liquidnewtab:v1";
const ICONS = {
  briefcase: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="3"/><path d="M9 7V5a3 3 0 0 1 3-3 3 3 0 0 1 3 3v2M3 13h18"/></svg>',
  code: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>',
  pulse: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5S4 15.5 4 9.8A4.4 4.4 0 0 1 12 7a4.4 4.4 0 0 1 8 2.8c0 5.7-8 10.7-8 10.7Z"/><path d="M7 12h3l1.5-3 2 5L15 12h2"/></svg>',
  mic: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 5 5.5v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10v-5Z"/><path d="m9 11.5 2 2 4-4.5"/></svg>',
  grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  pencil: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1 1-4Z"/></svg>',
  trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></svg>'
};

const defaults = () => ({
  name: "Sajed",
  clock24: false,
  mode: "auto",
  bg: "deep-sea",
  blur: 18,
  tint: 14,
  engine: "google",
  animate: true,
  showTodo: true,
  showNote: true,
  wallpaper: "",
  note: "",
  todos: [],
  shortcuts: [
    { name: "Portfolio", url: "https://sajed-9qz.pages.dev/", icon: "briefcase" },
    { name: "GitHub", url: "https://github.com/sajedrahmanorpo", icon: "code" },
    { name: "Dr. Sweetener", url: "https://family-sugar-care.vercel.app/", icon: "pulse" },
    { name: "InterviewAI", url: "https://interviewai-iota-vert.vercel.app/", icon: "mic" },
    { name: "CadetCheck", url: "https://cadetcheck-bd.vercel.app/", icon: "shield" },
    { name: "SajedOS", url: "https://github.com/sajedrahmanorpo/SajedOS", icon: "grid" }
  ]
});

let state = defaults();
let editingIndex = -1;
const $ = (id) => document.getElementById(id);
const els = {};
["clock","dateLine","greeting","searchForm","searchInput","dock","todoWidget","noteWidget",
 "todoForm","todoInput","todoList","todoEmpty","todoCount","noteInput","noteSaved",
 "settingsBtn","settingsPanel","settingsClose","scrim","setName","setBlur","setTint",
 "blurOut","tintOut","setEngine","setAnimate","setTodo","setNote","wallpaperInput",
 "wallpaperRemove","wallpaper","resetBtn","shortcutModal","shortcutForm","shortcutTitle",
 "shortcutName","shortcutUrl","shortcutError","shortcutDelete","shortcutClose","bgCanvas"
].forEach((id) => { els[id] = $(id); });

const inExtension = typeof chrome !== "undefined" && chrome.storage && chrome.storage.local;
function load() {
  return new Promise((resolve) => {
    if (inExtension) {
      chrome.storage.local.get(KEY, (res) => resolve(res[KEY] || null));
    } else {
      try { resolve(JSON.parse(localStorage.getItem(KEY))); }
      catch { resolve(null); }
    }
  });
}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    if (inExtension) chrome.storage.local.set({ [KEY]: state });
    else {
      try { localStorage.setItem(KEY, JSON.stringify(state)); }
      catch { /* wallpaper too large for this browser store; keep the session usable */ }
    }
  }, 120);
}

/* ---------- appearance ---------- */
const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
function resolvedMode() {
  if (state.mode === "light" || state.mode === "dark") return state.mode;
  if (state.bg === "mist" || state.bg === "dawn") return "light";
  return darkQuery.matches ? "dark" : "dark";
}
function applyAppearance() {
  document.documentElement.dataset.mode = state.mode;
  document.documentElement.dataset.bg = state.bg;
  document.documentElement.dataset.resolved = resolvedMode();
  document.documentElement.style.setProperty("--glass-blur", state.blur + "px");
  document.documentElement.style.setProperty("--glass-tint", state.tint + "%");
  els.wallpaper.style.backgroundImage = state.wallpaper ? `url("${state.wallpaper}")` : "";
  els.wallpaper.classList.toggle("on", Boolean(state.wallpaper));
  els.wallpaperRemove.hidden = !state.wallpaper;
  els.todoWidget.hidden = !state.showTodo;
  els.noteWidget.hidden = !state.showNote;
  document.querySelectorAll("[data-clock]").forEach((b) =>
    b.setAttribute("aria-pressed", String((b.dataset.clock === "24") === state.clock24)));
  document.querySelectorAll("[data-mode]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.mode === state.mode)));
  document.querySelectorAll("[data-bg]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.bg === state.bg)));
}
darkQuery.addEventListener?.("change", applyAppearance);

/* ---------- clock ---------- */
function tick() {
  const now = new Date();
  let h = now.getHours();
  const m = String(now.getMinutes()).padStart(2, "0");
  if (!state.clock24) h = h % 12 || 12;
  els.clock.textContent = `${state.clock24 ? String(h).padStart(2, "0") : h}:${m}`;
  els.dateLine.textContent = now.toLocaleDateString(undefined, {
    weekday: "long", day: "numeric", month: "long"
  });
  const hour = now.getHours();
  const part = hour < 5 ? "Still up" : hour < 12 ? "Good morning"
    : hour < 17 ? "Good afternoon" : hour < 21 ? "Good evening" : "Good night";
  els.greeting.textContent = state.name ? `${part}, ${state.name}.` : `${part}.`;
}

/* ---------- search ---------- */
const ENGINES = {
  google: "https://www.google.com/search?q=",
  bing: "https://www.bing.com/search?q=",
  duckduckgo: "https://duckduckgo.com/?q="
};
function looksLikeUrl(text) {
  return /^https?:\/\//i.test(text) ||
    (/^[^\s]+\.[a-z]{2,}(\/\S*)?$/i.test(text) && !text.includes(" "));
}
els.searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const q = els.searchInput.value.trim();
  if (!q) return;
  const target = looksLikeUrl(q)
    ? (/^https?:\/\//i.test(q) ? q : "https://" + q)
    : ENGINES[state.engine] + encodeURIComponent(q);
  window.location.href = target;
});

/* ---------- shortcuts ---------- */
function renderDock() {
  els.dock.innerHTML = "";
  state.shortcuts.forEach((s, i) => {
    const wrap = document.createElement("div");
    wrap.className = "shortcut";
    const a = document.createElement("a");
    a.href = s.url;
    const tile = document.createElement("span");
    tile.className = "tile";
    if (s.icon && ICONS[s.icon]) tile.innerHTML = ICONS[s.icon];
    else tile.textContent = (s.name.trim()[0] || "?").toUpperCase();
    const name = document.createElement("span");
    name.className = "name";
    name.textContent = s.name;
    a.append(tile, name);
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "edit";
    edit.setAttribute("aria-label", `Edit ${s.name} shortcut`);
    edit.innerHTML = ICONS.pencil;
    edit.addEventListener("click", () => openShortcut(i));
    wrap.append(a, edit);
    els.dock.append(wrap);
  });
  const wrap = document.createElement("div");
  wrap.className = "shortcut";
  const add = document.createElement("a");
  add.href = "#";
  add.setAttribute("aria-label", "Add a shortcut");
  add.innerHTML = `<span class="tile add-tile">${ICONS.plus}</span><span class="name">Add</span>`;
  add.addEventListener("click", (e) => { e.preventDefault(); openShortcut(-1); });
  wrap.append(add);
  els.dock.append(wrap);
}

/* ---------- panels ---------- */
let lastFocus = null;
function showPanel(panel) {
  lastFocus = document.activeElement;
  els.scrim.hidden = false;
  panel.hidden = false;
  panel.querySelector("input,button,select,textarea")?.focus();
}
function hidePanels() {
  els.scrim.hidden = true;
  els.settingsPanel.hidden = true;
  els.shortcutModal.hidden = true;
  lastFocus?.focus?.();
}
els.settingsBtn.addEventListener("click", () => { syncSettings(); showPanel(els.settingsPanel); });
els.settingsClose.addEventListener("click", hidePanels);
els.shortcutClose.addEventListener("click", hidePanels);
els.scrim.addEventListener("click", hidePanels);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hidePanels();
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "");
  if (e.key === "/" && !typing) { e.preventDefault(); els.searchInput.focus(); }
});

function openShortcut(index) {
  editingIndex = index;
  const s = index >= 0 ? state.shortcuts[index] : null;
  els.shortcutTitle.textContent = s ? "Edit shortcut" : "Add shortcut";
  els.shortcutName.value = s ? s.name : "";
  els.shortcutUrl.value = s ? s.url : "";
  els.shortcutDelete.hidden = !s;
  els.shortcutError.hidden = true;
  showPanel(els.shortcutModal);
  els.shortcutName.focus();
}
els.shortcutForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = els.shortcutName.value.trim();
  let url = els.shortcutUrl.value.trim();
  if (!name || !url) return;
  if (!/^https?:\/\//i.test(url)) url = "https://" + url;
  let parsed;
  try { parsed = new URL(url); } catch { parsed = null; }
  if (!parsed || !parsed.hostname.includes(".")) {
    els.shortcutError.textContent = "That website does not look right. Try something like youtube.com.";
    els.shortcutError.hidden = false;
    return;
  }
  const entry = { name, url: parsed.href };
  if (editingIndex >= 0) entry.icon = state.shortcuts[editingIndex].icon || "";
  if (editingIndex >= 0) state.shortcuts[editingIndex] = entry;
  else state.shortcuts.push(entry);
  save(); renderDock(); hidePanels();
});
els.shortcutDelete.addEventListener("click", () => {
  if (editingIndex < 0) return;
  state.shortcuts.splice(editingIndex, 1);
  save(); renderDock(); hidePanels();
});

/* ---------- to-do + note ---------- */
function renderTodos() {
  els.todoList.innerHTML = "";
  state.todos.forEach((todo, i) => {
    const li = document.createElement("li");
    if (todo.done) li.className = "done";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = todo.done;
    box.setAttribute("aria-label", `Mark “${todo.text}” as done`);
    box.addEventListener("change", () => { todo.done = box.checked; save(); renderTodos(); });
    const span = document.createElement("span");
    span.textContent = todo.text;
    const del = document.createElement("button");
    del.type = "button";
    del.className = "todo-del";
    del.setAttribute("aria-label", `Delete “${todo.text}”`);
    del.innerHTML = ICONS.trash;
    del.addEventListener("click", () => { state.todos.splice(i, 1); save(); renderTodos(); });
    li.append(box, span, del);
    els.todoList.append(li);
  });
  const open = state.todos.filter((t) => !t.done).length;
  els.todoCount.textContent = state.todos.length ? `${open} open` : "";
  els.todoEmpty.hidden = state.todos.length > 0;
}
els.todoForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = els.todoInput.value.trim();
  if (!text) return;
  state.todos.unshift({ text, done: false });
  els.todoInput.value = "";
  save(); renderTodos();
});
els.noteInput.addEventListener("input", () => {
  state.note = els.noteInput.value;
  els.noteSaved.textContent = "Saved";
  save();
});

/* ---------- settings ---------- */
function syncSettings() {
  els.setName.value = state.name;
  els.setBlur.value = state.blur;
  els.setTint.value = state.tint;
  els.blurOut.textContent = state.blur + "px";
  els.tintOut.textContent = state.tint + "%";
  els.setEngine.value = state.engine;
  els.setAnimate.checked = state.animate;
  els.setTodo.checked = state.showTodo;
  els.setNote.checked = state.showNote;
  applyAppearance();
}
els.setName.addEventListener("input", () => { state.name = els.setName.value.trim(); save(); tick(); });
document.querySelectorAll("[data-clock]").forEach((b) => b.addEventListener("click", () => {
  state.clock24 = b.dataset.clock === "24"; save(); applyAppearance(); tick();
}));
document.querySelectorAll("[data-mode]").forEach((b) => b.addEventListener("click", () => {
  state.mode = b.dataset.mode; save(); applyAppearance(); startBg();
}));
document.querySelectorAll("[data-bg]").forEach((b) => b.addEventListener("click", () => {
  state.bg = b.dataset.bg;
  state.mode = (state.bg === "mist" || state.bg === "dawn") ? "light" : "dark";
  save(); applyAppearance(); startBg();
}));
els.setBlur.addEventListener("input", () => {
  state.blur = Number(els.setBlur.value); els.blurOut.textContent = state.blur + "px"; save(); applyAppearance();
});
els.setTint.addEventListener("input", () => {
  state.tint = Number(els.setTint.value); els.tintOut.textContent = state.tint + "%"; save(); applyAppearance();
});
els.setEngine.addEventListener("change", () => { state.engine = els.setEngine.value; save(); });
els.setAnimate.addEventListener("change", () => { state.animate = els.setAnimate.checked; save(); startBg(); });
els.setTodo.addEventListener("change", () => { state.showTodo = els.setTodo.checked; save(); applyAppearance(); });
els.setNote.addEventListener("change", () => { state.showNote = els.setNote.checked; save(); applyAppearance(); });
els.wallpaperRemove.addEventListener("click", () => {
  state.wallpaper = ""; els.wallpaperInput.value = ""; save(); applyAppearance();
});
els.wallpaperInput.addEventListener("change", () => {
  const file = els.wallpaperInput.files[0];
  if (!file) return;
  const img = new Image();
  img.onload = () => {
    const scale = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = Math.round(img.width * scale);
    c.height = Math.round(img.height * scale);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    state.wallpaper = c.toDataURL("image/jpeg", 0.82);
    URL.revokeObjectURL(img.src);
    save(); applyAppearance();
  };
  img.src = URL.createObjectURL(file);
});
els.resetBtn.addEventListener("click", () => {
  if (!window.confirm("Reset LequidGlass? Shortcuts, tasks, note and settings will go back to the start.")) return;
  state = defaults();
  save(); syncSettings(); renderDock(); renderTodos();
  els.noteInput.value = ""; tick(); startBg(); hidePanels();
});

/* ---------- animated liquid background ---------- */
const PALETTES = {
  "deep-sea": { base: ["#0a4a56", "#062832"], blobs: ["#14b8a6", "#0e7c86", "#2dd4bf", "#0b5e6b"], glow: "#a7f3ea", alpha: .9 },
  "mist":     { base: ["#f8fcfa", "#d9f4ec"], blobs: ["#9be8d8", "#c2f4e7", "#7fe0cd", "#ecfdf7"], glow: "#ffffff", alpha: .32 },
  "dawn":     { base: ["#fff8ec", "#f8e3c2"], blobs: ["#ffc48f", "#a5e6d2", "#ffd9a8", "#7fd8bd"], glow: "#fffdf6", alpha: .48 },
  "graphite": { base: ["#1d2b33", "#0d151a"], blobs: ["#3d7a86", "#2a5563", "#57a3ad", "#22424e"], glow: "#cfe8ec", alpha: .85 }
};
const ctx = els.bgCanvas.getContext("2d");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let blobs = [], raf = 0, mouse = { x: .5, y: .42 };
function seedBlobs() {
  const p = PALETTES[state.bg] || PALETTES["deep-sea"];
  blobs = p.blobs.map((color, i) => ({
    color,
    x: [.22, .78, .62, .34][i], y: [.3, .24, .8, .74][i],
    r: [.46, .4, .5, .36][i],
    phase: i * 1.7, speed: .00016 + i * .00004
  }));
}
function drawBg(t) {
  const w = els.bgCanvas.width, h = els.bgCanvas.height;
  const p = PALETTES[state.bg] || PALETTES["deep-sea"];
  const baseGrad = ctx.createLinearGradient(0, 0, w * .35, h);
  baseGrad.addColorStop(0, p.base[0]);
  baseGrad.addColorStop(1, p.base[1]);
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);
  const unit = Math.max(w, h);
  for (const b of blobs) {
    const drift = state.animate && !reduced ? 1 : 0;
    const x = (b.x + Math.sin(t * b.speed + b.phase) * .07 * drift + (mouse.x - .5) * .035) * w;
    const y = (b.y + Math.cos(t * b.speed * 1.2 + b.phase) * .07 * drift + (mouse.y - .5) * .035) * h;
    const r = b.r * unit;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, b.color);
    g.addColorStop(1, "transparent");
    ctx.globalAlpha = p.alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  const light = ctx.createRadialGradient(w * .5, -h * .25, 0, w * .5, -h * .25, h * .95);
  light.addColorStop(0, p.glow);
  light.addColorStop(1, "transparent");
  ctx.globalAlpha = .34;
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, w, h);
  ctx.globalAlpha = 1;
}
function loop(t) {
  drawBg(t);
  if (state.animate && !reduced && !document.hidden) raf = requestAnimationFrame(loop);
}
function startBg() {
  cancelAnimationFrame(raf);
  seedBlobs();
  drawBg(performance.now());
  if (state.animate && !reduced) raf = requestAnimationFrame(loop);
}
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  els.bgCanvas.width = Math.round(innerWidth * dpr);
  els.bgCanvas.height = Math.round(innerHeight * dpr);
  drawBg(performance.now());
}
window.addEventListener("resize", resize);
window.addEventListener("pointermove", (e) => {
  mouse = { x: e.clientX / innerWidth, y: e.clientY / innerHeight };
  if (!state.animate || reduced) drawBg(performance.now());
}, { passive: true });
document.addEventListener("visibilitychange", () => { if (!document.hidden) startBg(); });

/* ---------- boot ---------- */
(async () => {
  const saved = await load();
  if (saved && typeof saved === "object") state = { ...defaults(), ...saved };
  els.noteInput.value = state.note || "";
  applyAppearance();
  renderDock();
  renderTodos();
  tick();
  setInterval(tick, 10000);
  resize();
  startBg();
  els.searchInput.focus({ preventScroll: true });
})();
