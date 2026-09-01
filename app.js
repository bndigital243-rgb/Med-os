// MED OS — app.js — V0.4
// Navigation, thème, profil, stockage des cours (IndexedDB), statistiques
// réelles basées sur des journaux d'activité structurés, module Oral complet.
// Le moteur d'extraction/génération à partir des PDF est dans study.js.
//
// CORRECTIFS V0.4 (par rapport aux retours de test) :
// - Le minuteur Oral se calcule désormais à partir du temps réel écoulé
//   (Date.now()), plus par simple décrément à chaque tick : il ne peut plus
//   dériver ni "accélérer".
// - Chaque séance Oral / Train / Flashcards est enregistrée individuellement
//   (sujet, durée prévue, durée réelle, score, date) dans un journal structuré,
//   au lieu d'un seul compteur cumulé — Progression affiche donc la bonne
//   donnée pour la bonne séance, plus une somme qui prêtait à confusion.
// - Un jeton de session protège contre les minuteurs "fantômes" si on quitte
//   l'onglet Oral pendant un enregistrement.

/* ---------------------------------------------------------------------
   ICONES (SVG inline)
--------------------------------------------------------------------- */
const ICONS = {
  home: '<path d="M4 12L12 4l8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 10v10h5v-6h2v6h5V10" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  mic: '<path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19 10v2a7 7 0 0 1-14 0v-2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="19" x2="12" y2="23" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="8" y1="23" x2="16" y2="23" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  "bar-chart": '<line x1="18" y1="20" x2="18" y2="10" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="12" y1="20" x2="12" y2="4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="6" y1="20" x2="6" y2="14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="7" r="4" fill="none" stroke="currentColor" stroke-width="2"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  "arrow-left": '<line x1="19" y1="12" x2="5" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><polyline points="12 19 5 12 12 5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="17 8 12 3 7 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="3" x2="12" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  trash: '<polyline points="3 6 5 6 21 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="15 3 21 3 21 9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="10" y1="14" x2="21" y2="3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><polyline points="14 2 14 8 20 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  sparkles: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6.5 6.5l1.8 1.8M15.7 15.7l1.8 1.8M6.5 17.5l1.8-1.8M15.7 8.3l1.8-1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  target: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
  square: '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>',
  layers: '<path d="M12 2 2 7l10 5 10-5-10-5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M2 17l10 5 10-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 12l10 5 10-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  check: '<polyline points="20 6 9 17 4 12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>',
  list: '<line x1="8" y1="6" x2="21" y2="6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="8" y1="12" x2="21" y2="12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><line x1="8" y1="18" x2="21" y2="18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="3.5" cy="6" r="1.2" fill="currentColor"/><circle cx="3.5" cy="12" r="1.2" fill="currentColor"/><circle cx="3.5" cy="18" r="1.2" fill="currentColor"/>',
  clock: '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/><polyline points="12 6 12 12 16 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  award: '<circle cx="12" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="2"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
  clipboard: '<rect x="5" y="4" width="14" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 2h6a1 1 0 0 1 1 1v2H8V3a1 1 0 0 1 1-1Z" fill="none" stroke="currentColor" stroke-width="2"/>',
};
function iconSVG(name) { return '<svg viewBox="0 0 24 24">' + (ICONS[name] || "") + "</svg>"; }
function renderIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = iconSVG(el.getAttribute("data-icon")); });
}

/* ---------------------------------------------------------------------
   ETAT LOCAL (localStorage)
--------------------------------------------------------------------- */
const store = {
  get(key, fallback) { const v = localStorage.getItem(key); return v === null ? fallback : v; },
  set(key, val) { localStorage.setItem(key, val); },
};
const state = {
  theme: store.get("medos_theme", "light"),
  name: store.get("medos_name", ""),
  level: store.get("medos_level", "B3"),
  university: store.get("medos_university", ""),
  filiere: store.get("medos_filiere", ""),
  reduceMotion: store.get("medos_reduce_motion", "0") === "1",
};

function applyTheme() {
  document.body.setAttribute("data-theme", state.theme);
  store.set("medos_theme", state.theme);
  const sw = document.getElementById("switch-theme");
  if (sw) sw.classList.toggle("on", state.theme === "dark");
}
function toggleTheme() { state.theme = state.theme === "light" ? "dark" : "light"; applyTheme(); }
function applyMotion() {
  document.body.classList.toggle("reduce-motion", state.reduceMotion);
  const sw = document.getElementById("switch-motion");
  if (sw) sw.classList.toggle("on", state.reduceMotion);
}

/* ---------------------------------------------------------------------
   JOURNAUX REELS (localStorage) — un enregistrement structuré par activité,
   pas seulement un compteur cumulé (correctif V0.4)
--------------------------------------------------------------------- */
function logActivity(type, label) {
  const log = JSON.parse(store.get("medos_activity_log", "[]"));
  log.unshift({ ts: Date.now(), type, label });
  store.set("medos_activity_log", JSON.stringify(log.slice(0, 30)));
}
function bumpCounter(key, by = 1) {
  const v = parseInt(store.get(key, "0"), 10) + by;
  store.set(key, String(v));
  return v;
}
function pushLog(key, entry) {
  const log = JSON.parse(store.get(key, "[]"));
  log.unshift(entry);
  store.set(key, JSON.stringify(log.slice(0, 50)));
}
function getLog(key) { return JSON.parse(store.get(key, "[]")); }
function recordWeakCategory(category) {
  if (!category) return;
  const map = JSON.parse(store.get("medos_weak_categories", "{}"));
  map[category] = (map[category] || 0) + 1;
  store.set("medos_weak_categories", JSON.stringify(map));
}

/* ---------------------------------------------------------------------
   NAVIGATION — pile retour pour les écrans profonds
--------------------------------------------------------------------- */
let navStack = [];
function goTo(screenId, opts = {}) {
  const current = document.querySelector(".screen.active");
  if (current && current.id === "screen-app" && document.querySelector('.tab-panel[data-tab="oral"]').classList.contains("active")) {
    leaveOralIfRecording();
  }
  if (opts.push && current) navStack.push(current.id.replace("screen-", ""));
  if (!opts.push && !opts.keepStack) navStack = [];
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById("screen-" + screenId).classList.add("active");
  window.scrollTo(0, 0);
  if (screenId === "profile") fillProfileScreen();
  if (screenId === "app") {
    document.getElementById("header-level").textContent = state.level + " • Médecine";
    document.getElementById("header-greeting").textContent = "Bonjour" + (state.name ? " " + state.name.split(" ")[0] : "") + " 👋";
    refreshHome();
  }
}
function goBack(fallback = "app") {
  const prev = navStack.pop() || fallback;
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById("screen-" + prev).classList.add("active");
  if (prev === "app") refreshHome();
}
function goToTab(tabId) {
  const wasOral = document.querySelector('.tab-panel[data-tab="oral"]').classList.contains("active");
  if (wasOral && tabId !== "oral") leaveOralIfRecording();
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
  document.querySelector('.tab-panel[data-tab="' + tabId + '"]').classList.add("active");
  document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
  document.querySelector('.nav-item[data-tab-btn="' + tabId + '"]').classList.add("active");
  if (tabId === "learn") refreshCourseList();
  if (tabId === "train") refreshTrainCourses();
  if (tabId === "progress") refreshProgress();
  if (tabId === "oral") renderOralIntro();
  if (tabId === "home") refreshHome();
}

document.addEventListener("click", (e) => {
  const navBtn = e.target.closest("[data-nav]");
  if (navBtn) goTo(navBtn.getAttribute("data-nav"));
  const backBtn = e.target.closest("[data-back]");
  if (backBtn) goBack();
  const tabBtn = e.target.closest("[data-tab-btn]");
  if (tabBtn) goToTab(tabBtn.getAttribute("data-tab-btn"));
  const gotoTab = e.target.closest("[data-goto-tab]");
  if (gotoTab) goToTab(gotoTab.getAttribute("data-goto-tab"));
  const themeBtn = e.target.closest("[data-action='toggle-theme']");
  if (themeBtn) toggleTheme();
  const quickBtn = e.target.closest("[data-quick]");
  if (quickBtn) handleQuickAction(quickBtn.getAttribute("data-quick"));
});

async function handleQuickAction(kind) {
  const courses = await getCourses();
  if (kind === "continue") {
    if (courses.length) { goTo("app"); goToTab("learn"); openCourseDetail(courses[0].id); }
    else { goTo("app"); goToTab("learn"); }
  } else if (kind === "train") {
    goTo("app"); goToTab("train");
  } else if (kind === "flashcards") {
    const ready = courses.filter((c) => c.status === "ready");
    if (ready.length === 1) { goTo("app"); startFlashcards(ready[0].id); }
    else { goTo("app"); goToTab("learn"); }
  } else if (kind === "oral") {
    goTo("app"); goToTab("oral");
  }
}

/* Chips niveau (onboarding + profil) */
document.querySelectorAll("[data-chip-group='level']").forEach((group) => {
  group.querySelectorAll(".chip").forEach((chip) => {
    if (chip.getAttribute("data-level") === state.level) chip.classList.add("active");
    chip.addEventListener("click", () => {
      group.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.level = chip.getAttribute("data-level");
      store.set("medos_level", state.level);
    });
  });
});
document.getElementById("university-input").addEventListener("input", (e) => { state.university = e.target.value; store.set("medos_university", state.university); });
document.getElementById("filiere-input").addEventListener("input", (e) => { state.filiere = e.target.value; store.set("medos_filiere", state.filiere); });
document.getElementById("ob-name").addEventListener("input", (e) => { state.name = e.target.value; store.set("medos_name", state.name); });

function fillProfileScreen() {
  document.getElementById("profile-name").value = state.name;
  document.getElementById("profile-university").value = state.university;
  document.getElementById("profile-filiere").value = state.filiere;
  applyTheme(); applyMotion();
}
document.getElementById("profile-name").addEventListener("input", (e) => { state.name = e.target.value; store.set("medos_name", state.name); });
document.getElementById("profile-university").addEventListener("input", (e) => { state.university = e.target.value; store.set("medos_university", state.university); });
document.getElementById("profile-filiere").addEventListener("input", (e) => { state.filiere = e.target.value; store.set("medos_filiere", state.filiere); });
document.getElementById("switch-motion").addEventListener("click", () => {
  state.reduceMotion = !state.reduceMotion; store.set("medos_reduce_motion", state.reduceMotion ? "1" : "0"); applyMotion();
});
document.getElementById("logout-btn").addEventListener("click", () => goTo("splash"));

/* ---------------------------------------------------------------------
   IndexedDB — stockage réel des PDF + résultats d'analyse
--------------------------------------------------------------------- */
const DB_NAME = "medos-db";
const STORE = "courses";
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function addCourse(file) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const req = tx.objectStore(STORE).add({ name: file.name, size: file.size, date: Date.now(), blob: file, status: "importing" });
    req.onsuccess = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
  });
}
async function getCourses() {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).getAll();
    req.onsuccess = () => resolve(req.result.sort((a, b) => b.date - a.date));
    req.onerror = () => reject(req.error);
  });
}
async function getCourse(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(id);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function updateCourse(id, patch) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    const store2 = tx.objectStore(STORE);
    const req = store2.get(id);
    req.onsuccess = () => {
      const rec = Object.assign({}, req.result, patch);
      store2.put(rec);
    };
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
async function deleteCourse(id) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
function formatSize(bytes) {
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " Ko";
  return (bytes / (1024 * 1024)).toFixed(1) + " Mo";
}
function formatDate(ts) {
  const d = new Date(ts), today = new Date();
  if (d.toDateString() === today.toDateString()) return "Importé aujourd'hui";
  return "Importé le " + d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}
function timeAgo(ts) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "à l'instant";
  if (s < 3600) return Math.floor(s / 60) + " min";
  if (s < 86400) return Math.floor(s / 3600) + " h";
  return Math.floor(s / 86400) + " j";
}

/* ---- Import PDF réel + analyse en arrière-plan (voir study.js) ---- */
const pdfInput = document.getElementById("pdf-input");
document.getElementById("import-btn").addEventListener("click", () => pdfInput.click());
pdfInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const id = await addCourse(file);
  pdfInput.value = "";
  refreshCourseList();
  logActivity("import", "Cours importé : " + file.name);
  analyzeCourse(id); // gère elle-même le statut et le rafraîchissement, avec timeout — ne bloque jamais
});

async function refreshCourseList() {
  const list = document.getElementById("course-list");
  const courses = await getCourses();
  if (courses.length === 0) {
    list.innerHTML = `<div class="card"><div class="empty-state">
      <div class="icon-circle" data-icon="file"></div>
      <p class="empty-title">Aucun cours importé pour le moment</p>
      <p class="empty-sub">Importe un premier PDF : MED OS en extrait le contenu pour générer résumé, fiche, flashcards et exercices.</p>
    </div></div>`;
    renderIcons(list);
    return;
  }
  list.innerHTML = '<div class="course-grid">' + courses.map((c) => {
    const info = statusInfo(c);
    return `
    <button class="course-card" data-open-course="${c.id}">
      <div class="file-icon" data-icon="file"></div>
      <div class="course-info">
        <p class="course-name">${escapeHTML(c.name)}</p>
        <p class="course-meta">PDF • ${formatSize(c.size)} • ${formatDate(c.date)}</p>
        <p class="course-status-line small ${info.cls}">${info.note}</p>
      </div>
      <div class="course-actions">
        <button data-open="${c.id}" data-icon="external" title="Ouvrir le PDF"></button>
        <button data-delete="${c.id}" data-icon="trash" title="Supprimer"></button>
      </div>
    </button>`;
  }).join("") + "</div>";
  renderIcons(list);
}
document.getElementById("course-list").addEventListener("click", async (e) => {
  const openBtn = e.target.closest("[data-open]");
  const delBtn = e.target.closest("[data-delete]");
  const cardBtn = e.target.closest("[data-open-course]");
  if (openBtn) {
    e.stopPropagation();
    const id = Number(openBtn.getAttribute("data-open"));
    const course = await getCourse(id);
    if (course) window.open(URL.createObjectURL(course.blob), "_blank");
    return;
  }
  if (delBtn) {
    e.stopPropagation();
    const id = Number(delBtn.getAttribute("data-delete"));
    await deleteCourse(id);
    refreshCourseList(); refreshTrainCourses(); refreshHome();
    return;
  }
  if (cardBtn) {
    openCourseDetail(Number(cardBtn.getAttribute("data-open-course")));
  }
});
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------------------------------------------------------------------
   TRAIN — sélecteur de cours (le moteur de session est dans study.js)
--------------------------------------------------------------------- */
async function refreshTrainCourses() {
  const select = document.getElementById("train-course");
  const courses = (await getCourses()).filter((c) => c.status === "ready");
  const launchBtn = document.getElementById("train-launch");
  if (courses.length === 0) {
    select.innerHTML = '<option value="">Aucun cours prêt</option>';
    launchBtn.disabled = true;
  } else {
    select.innerHTML = courses.map((c) => `<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("");
    launchBtn.disabled = false;
    if (window._trainPreselect) { select.value = window._trainPreselect; window._trainPreselect = null; }
  }
}

/* ---------------------------------------------------------------------
   ORAL — durée d'abord, tirage animé, préparation, micro réel, minuteur
   fiable (temps réel), reconnaissance vocale native si disponible.
--------------------------------------------------------------------- */
const ORAL_SUBJECTS = [
  "Otite", "Pneumonie", "Anémie", "Insuffisance cardiaque", "Diabète",
  "Paludisme", "Méningite", "Gastrite", "Asthme", "Hypertension artérielle",
  "Appendicite", "Tuberculose",
];
// Petite base de mots-clés de référence par sujet (associations courantes de cours,
// utilisée uniquement pour vérifier si la présentation les a mentionnés — ce n'est
// pas une validation médicale, juste un indicateur de couverture du sujet).
const SUBJECT_KEYWORDS = {
  "Otite": ["douleur", "fièvre", "oreille", "tympan", "audition", "antibiotique"],
  "Pneumonie": ["fièvre", "toux", "dyspnée", "crépitants", "radiographie", "antibiotique"],
  "Anémie": ["fatigue", "pâleur", "hémoglobine", "fer", "essoufflement"],
  "Insuffisance cardiaque": ["dyspnée", "œdème", "fatigue", "cœur", "diurétique"],
  "Diabète": ["glycémie", "insuline", "soif", "polyurie", "sucre"],
  "Paludisme": ["fièvre", "frissons", "moustique", "parasite", "antipaludique"],
  "Méningite": ["fièvre", "raideur", "céphalée", "vomissement", "ponction"],
  "Gastrite": ["douleur", "estomac", "nausée", "brûlure", "acidité"],
  "Asthme": ["essoufflement", "sifflement", "toux", "bronches", "inhalateur"],
  "Hypertension artérielle": ["tension", "céphalée", "cœur", "sel", "traitement"],
  "Appendicite": ["douleur", "fièvre", "abdomen", "chirurgie", "nausée"],
  "Tuberculose": ["toux", "fièvre", "sueurs", "poumon", "traitement"],
};

let oralDuration = 120;
let oralSeq = 0;
let activeOral = null; // { token, subject, targetSec, startTs, timerInt, mediaRecorder, chunks, stream, recognition, transcript }

function speechSupported() { return "webkitSpeechRecognition" in window || "SpeechRecognition" in window; }

function renderOralIntro() {
  const c = document.getElementById("oral-container");
  c.innerHTML = `
    <div class="oral-intro">
      <div class="icon-circle-lg" data-icon="mic"></div>
      <h2>Entraînement oral</h2>
      <p class="hint-sub">Teste ta capacité à présenter un sujet médical à l'oral, sans préparation.</p>
      <p class="drawing-label mt">Choisis ta durée</p>
      <div class="duration-row" id="duration-row">
        <button class="duration-chip" data-duration="60">1 min</button>
        <button class="duration-chip" data-duration="120">2 min</button>
        <button class="duration-chip" data-duration="300">5 min</button>
        <button class="duration-chip" data-duration="600">10 min</button>
      </div>
      <button class="btn-primary mt" id="draw-btn" style="max-width:260px">Lancer le tirage</button>
      ${speechSupported()
        ? '<span class="coming-soon good">Analyse automatique disponible sur cet appareil</span>'
        : '<span class="coming-soon">Analyse automatique indisponible sur ce navigateur (essaie Chrome)</span>'}
    </div>`;
  renderIcons(c);
  const row = document.getElementById("duration-row");
  row.querySelectorAll(".duration-chip").forEach((chip) => {
    if (Number(chip.getAttribute("data-duration")) === oralDuration) chip.classList.add("active");
    chip.addEventListener("click", () => {
      row.querySelectorAll(".duration-chip").forEach((x) => x.classList.remove("active"));
      chip.classList.add("active");
      oralDuration = Number(chip.getAttribute("data-duration"));
    });
  });
  document.getElementById("draw-btn").addEventListener("click", runDrawAnimation);
}

function runDrawAnimation() {
  const c = document.getElementById("oral-container");
  c.innerHTML = `<div class="drawing-box"><p class="drawing-label">Tirage en cours…</p><p class="drawing-word" id="drawing-word">${ORAL_SUBJECTS[0]}</p></div>`;
  const wordEl = document.getElementById("drawing-word");
  let i = 0, ticks = 0;
  const totalTicks = 24;
  const interval = setInterval(() => {
    i = (i + 1) % ORAL_SUBJECTS.length;
    wordEl.textContent = ORAL_SUBJECTS[i];
    ticks++;
    if (ticks >= totalTicks) {
      clearInterval(interval);
      const finalSubject = ORAL_SUBJECTS[Math.floor(Math.random() * ORAL_SUBJECTS.length)];
      wordEl.textContent = finalSubject;
      wordEl.classList.add("settled");
      setTimeout(() => runPrepCountdown(finalSubject), 500);
    }
  }, 55);
}

function runPrepCountdown(subject) {
  const c = document.getElementById("oral-container");
  let n = 3;
  c.innerHTML = `<div class="drawing-box"><p class="drawing-label">🎯 Sujet sélectionné : ${subject}</p><p class="drawing-word settled">Es-tu prête ?</p><p class="hint-sub" id="prep-count">Début dans ${n}…</p></div>`;
  const el = document.getElementById("prep-count");
  const int = setInterval(() => {
    n--;
    if (n <= 0) { clearInterval(int); renderOralSession(subject); return; }
    el.textContent = "Début dans " + n + "…";
  }, 700);
}

function renderOralSession(subject) {
  const c = document.getElementById("oral-container");
  c.innerHTML = `
    <div class="session-box">
      <p class="drawing-label">🎯 Sujet sélectionné</p>
      <p class="session-subject">${subject}</p>
      <p class="session-timer" id="session-timer">${formatTimer(oralDuration)}</p>
      <button class="record-btn" id="record-btn" data-icon="mic"></button>
      <p class="record-hint" id="record-hint">Appuie pour commencer l'enregistrement</p>
      <p class="mic-error" id="mic-error" style="display:none"></p>
    </div>`;
  renderIcons(c);
  document.getElementById("record-btn").addEventListener("click", () => startOralRecording(subject));
}
function formatTimer(s) { const m = Math.floor(Math.max(s, 0) / 60), sec = Math.max(s, 0) % 60; return String(m).padStart(2, "0") + ":" + String(sec).padStart(2, "0"); }

async function startOralRecording(subject) {
  const btn = document.getElementById("record-btn");
  const hint = document.getElementById("record-hint");
  const errEl = document.getElementById("mic-error");
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const token = ++oralSeq;
    activeOral = { token, subject, targetSec: oralDuration, startTs: Date.now(), timerInt: null, mediaRecorder: null, chunks: [], stream, recognition: null, transcript: "" };

    const rec = new MediaRecorder(stream);
    activeOral.mediaRecorder = rec;
    rec.ondataavailable = (e) => activeOral && activeOral.token === token && activeOral.chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (activeOral && activeOral.token === token) finishOralRecording(token);
    };
    rec.start();

    // Reconnaissance vocale native (réelle) si le navigateur la propose — sinon, on ne simule rien.
    if (speechSupported()) {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SR();
      recognition.lang = "fr-FR";
      recognition.continuous = true;
      recognition.interimResults = false;
      recognition.onresult = (ev) => {
        if (!activeOral || activeOral.token !== token) return;
        for (let i = ev.resultIndex; i < ev.results.length; i++) {
          if (ev.results[i].isFinal) activeOral.transcript += ev.results[i][0].transcript + " ";
        }
      };
      recognition.onerror = () => {}; // dégradation silencieuse : le minuteur/enregistrement audio restent valables
      try { recognition.start(); activeOral.recognition = recognition; } catch (e) {}
    }

    btn.classList.add("recording"); btn.setAttribute("data-icon", "square"); renderIcons(btn.parentElement);
    hint.textContent = "Enregistrement en cours… appuie pour arrêter";
    btn.onclick = () => stopOralRecording(token);

    // Minuteur basé sur le temps réel écoulé (Date.now()) : ne dérive jamais,
    // contrairement à un simple décompte par tick.
    activeOral.timerInt = setInterval(() => {
      if (!activeOral || activeOral.token !== token) return;
      const elapsed = Math.round((Date.now() - activeOral.startTs) / 1000);
      const remaining = activeOral.targetSec - elapsed;
      const el = document.getElementById("session-timer");
      if (el) el.textContent = formatTimer(remaining);
      if (remaining <= 0) stopOralRecording(token);
    }, 250);
  } catch (err) {
    errEl.style.display = "block";
    errEl.textContent = "Impossible d'accéder au micro. Vérifie les autorisations de ton navigateur.";
  }
}

function stopOralRecording(token) {
  if (!activeOral || activeOral.token !== token) return;
  if (activeOral.timerInt) { clearInterval(activeOral.timerInt); activeOral.timerInt = null; }
  if (activeOral.recognition) { try { activeOral.recognition.stop(); } catch (e) {} }
  if (activeOral.mediaRecorder && activeOral.mediaRecorder.state !== "inactive") activeOral.mediaRecorder.stop();
}

// Si on quitte l'onglet Oral pendant un enregistrement : on l'arrête proprement
// sans l'enregistrer comme séance terminée (évite les minuteurs fantômes).
function leaveOralIfRecording() {
  if (!activeOral) return;
  const token = activeOral.token;
  if (activeOral.timerInt) clearInterval(activeOral.timerInt);
  if (activeOral.recognition) { try { activeOral.recognition.stop(); } catch (e) {} }
  if (activeOral.mediaRecorder && activeOral.mediaRecorder.state !== "inactive") {
    activeOral.mediaRecorder.onstop = () => { if (activeOral) activeOral.stream.getTracks().forEach((t) => t.stop()); };
    activeOral.mediaRecorder.stop();
  } else if (activeOral.stream) {
    activeOral.stream.getTracks().forEach((t) => t.stop());
  }
  activeOral = null;
}

function finishOralRecording(token) {
  if (!activeOral || activeOral.token !== token) return;
  const { subject, targetSec, startTs, chunks, transcript } = activeOral;
  const elapsed = Math.round((Date.now() - startTs) / 1000);

  bumpCounter("medos_oral_sessions", 1);
  bumpCounter("medos_oral_seconds", elapsed);
  pushLog("medos_oral_log", { subject, targetSec, actualSec: elapsed, date: Date.now(), transcript: transcript ? transcript.trim() : "" });
  logActivity("oral", "Oral : " + subject + " — " + formatTimer(elapsed) + " / " + formatTimer(targetSec));

  const blob = new Blob(chunks, { type: "audio/webm" });
  const url = URL.createObjectURL(blob);
  const c = document.getElementById("oral-container");
  c.innerHTML = `
    <div class="result-box">
      <p class="drawing-label">Enregistrement terminé ✅</p>
      <p class="session-subject">${subject}</p>
      <p class="hint-sub">Temps réel utilisé : ${formatTimer(elapsed)} sur ${formatTimer(targetSec)} prévues</p>
      <audio controls src="${url}"></audio>
      <button class="btn-primary mt" id="see-feedback" style="max-width:260px">Voir mon feedback</button>
      <button class="btn-ghost" id="restart-oral">Recommencer</button>
    </div>`;
  document.getElementById("restart-oral").addEventListener("click", renderOralIntro);
  document.getElementById("see-feedback").addEventListener("click", () => renderOralFeedback(subject, elapsed, targetSec, transcript));
  activeOral = null;
}

function renderOralFeedback(subject, elapsedSec, targetSec, transcript) {
  const c = document.getElementById("oral-container");
  const ratio = elapsedSec / targetSec;
  let timeVerdict = "Durée bien maîtrisée.";
  if (ratio < 0.5) timeVerdict = "Présentation courte par rapport au temps prévu.";
  else if (ratio > 1.05) timeVerdict = "Temps légèrement dépassé.";

  let autoBlock = "";
  const clean = (transcript || "").trim();
  if (clean.length > 0) {
    const wordCount = clean.split(/\s+/).filter(Boolean).length;
    const refKeywords = SUBJECT_KEYWORDS[subject] || [];
    const lower = clean.toLowerCase();
    const mentioned = refKeywords.filter((k) => lower.includes(k));
    const missing = refKeywords.filter((k) => !lower.includes(k));
    autoBlock = `
      <span class="coming-soon good">Analyse automatique disponible</span>
      <div class="feedback-block">
        <p class="fb-label">Ce que tu as dit (transcription réelle)</p>
        <p class="fb-value transcript">${escapeHTML(clean)}</p>
      </div>
      <div class="feedback-block">
        <p class="fb-label">Volume de discours</p>
        <p class="fb-value">${wordCount} mots prononcés en ${formatTimer(elapsedSec)}.</p>
      </div>
      <div class="feedback-block">
        <p class="fb-label">Mots-clés associés au sujet (repère, pas une validation médicale)</p>
        <p class="fb-value">Mentionnés : ${mentioned.length ? escapeHTML(mentioned.join(", ")) : "aucun"}<br/>Pas repérés : ${missing.length ? escapeHTML(missing.join(", ")) : "—"}</p>
      </div>`;
  } else {
    autoBlock = `<span class="coming-soon">Transcription indisponible pour cette séance (navigateur non compatible ou micro refusé)</span>`;
  }

  c.innerHTML = `
    <div class="content" style="padding:4px 0">
      <p class="section-title" style="margin-bottom:10px">Feedback — ${subject}</p>

      <div class="feedback-block">
        <p class="fb-label">Temps utilisé (réel)</p>
        <p class="fb-value">${formatTimer(elapsedSec)} sur ${formatTimer(targetSec)} prévues — ${timeVerdict}</p>
      </div>

      ${autoBlock}

      <span class="coming-soon mt">Analyse IA avancée non disponible</span>
      <p class="hint-sub" style="margin-top:6px">La vérification approfondie du contenu médical (structure clinique complète, exactitude, éléments oubliés) demande une API IA qui n'est pas encore connectée à ce prototype.</p>

      <button class="btn-secondary mt" id="fb-restart">Nouveau tirage</button>
    </div>`;
  document.getElementById("fb-restart").addEventListener("click", renderOralIntro);
}

/* ---------------------------------------------------------------------
   PROGRESS — statistiques réelles à partir des journaux structurés
--------------------------------------------------------------------- */
async function refreshProgress() {
  const courses = await getCourses();
  const oralLog = getLog("medos_oral_log");
  const trainLog = getLog("medos_train_log");
  const fcLog = getLog("medos_flashcards_log");

  const oralSessions = oralLog.length;
  const oralSeconds = oralLog.reduce((a, s) => a + (s.actualSec || 0), 0);
  const trainSessions = trainLog.length;
  const qcmAnswered = trainLog.reduce((a, s) => a + (s.total || 0), 0);
  const qcmCorrect = trainLog.reduce((a, s) => a + (s.correct || 0), 0);
  const trainSeconds = trainLog.reduce((a, s) => a + (s.durationSec || 0), 0);
  const flashcardsReviewed = fcLog.reduce((a, s) => a + (s.total || 0), 0);
  const studyMinutes = Math.round((oralSeconds + trainSeconds) / 60);
  const avgScore = qcmAnswered > 0 ? Math.round((qcmCorrect / qcmAnswered) * 100) + " %" : "—";

  document.getElementById("progress-stats").innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><p class="stat-value">${courses.length}</p><p class="stat-label">Cours importés</p></div>
      <div class="stat-card"><p class="stat-value">${trainSessions}</p><p class="stat-label">Sessions Train</p></div>
      <div class="stat-card"><p class="stat-value">${qcmAnswered}</p><p class="stat-label">Questions répondues</p></div>
      <div class="stat-card"><p class="stat-value">${flashcardsReviewed}</p><p class="stat-label">Flashcards révisées</p></div>
      <div class="stat-card"><p class="stat-value">${oralSessions}</p><p class="stat-label">Présentations Oral</p></div>
      <div class="stat-card"><p class="stat-value">${studyMinutes} min</p><p class="stat-label">Temps d'étude (total)</p></div>
      <div class="stat-card"><p class="stat-value">${avgScore}</p><p class="stat-label">Score moyen (QCM)</p></div>
    </div>`;

  const emptyMsg = document.getElementById("progress-empty");
  emptyMsg.textContent = (courses.length === 0 && oralSessions === 0 && trainSessions === 0)
    ? "Aucune donnée pour le moment. Commence ton premier entraînement pour voir apparaître ta progression."
    : "";

  // Dernière séance de chaque type — répond directement à "quelle a été ma dernière séance ?"
  const lastBox = document.getElementById("progress-last");
  const lastCards = [];
  if (oralLog[0]) {
    const s = oralLog[0];
    lastCards.push(`<div class="last-card"><p class="last-title">Dernière présentation orale</p>
      <p class="last-detail">${escapeHTML(s.subject)} — ${formatTimer(s.actualSec)} utilisées sur ${formatTimer(s.targetSec)} prévues</p>
      <p class="hint-sub">${timeAgo(s.date)}</p></div>`);
  }
  if (trainLog[0]) {
    const s = trainLog[0];
    lastCards.push(`<div class="last-card"><p class="last-title">Dernière session Train</p>
      <p class="last-detail">${escapeHTML(s.courseName)} — ${s.correct}/${s.total} (${s.scorePct}%)</p>
      <p class="hint-sub">${timeAgo(s.date)}</p></div>`);
  }
  lastBox.innerHTML = lastCards.join("");

  // Par cours
  const perCourseBox = document.getElementById("progress-per-course");
  const activityMap = JSON.parse(store.get("medos_course_activity", "{}"));
  if (courses.length === 0) { perCourseBox.innerHTML = ""; }
  else {
    perCourseBox.innerHTML = '<p class="section-title">Par cours</p>' + courses.map((c) => {
      const n = activityMap[c.id] || 0;
      const pct = Math.min(100, n * 10);
      return `<div class="per-course-row"><p class="name">${escapeHTML(c.name)}</p>
        <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        <p class="hint-sub" style="margin-top:6px">${n} activité(s) réalisée(s)</p></div>`;
    }).join("");
  }

  const weak = JSON.parse(store.get("medos_weak_categories", "{}"));
  const weakEntries = Object.entries(weak).sort((a, b) => b[1] - a[1]);

  const log = JSON.parse(store.get("medos_activity_log", "[]"));
  const activityBox = document.getElementById("progress-activity");
  const activityTitle = document.getElementById("progress-activity-title");
  if (log.length === 0) { activityTitle.style.display = "none"; activityBox.innerHTML = ""; }
  else {
    activityTitle.style.display = "block";
    const iconFor = { import: "upload", oral: "mic", train: "zap", quiz: "check", flashcards: "layers" };
    activityBox.innerHTML = log.slice(0, 8).map((a) => `
      <div class="activity-item">
        <div class="a-icon" data-icon="${iconFor[a.type] || "sparkles"}"></div>
        <span>${escapeHTML(a.label)}</span>
        <span class="activity-time">${timeAgo(a.ts)}</span>
      </div>`).join("") +
      (weakEntries.length ? `<div class="engine-note mt">Domaine à renforcer : <strong>${escapeHTML(weakEntries[0][0])}</strong></div>` : "");
    renderIcons(activityBox);
  }
}

/* ---------------------------------------------------------------------
   HOME — dashboard réel
--------------------------------------------------------------------- */
async function refreshHome() {
  const courses = await getCourses();
  const oralLog = getLog("medos_oral_log");
  const trainLog = getLog("medos_train_log");
  const qcmAnswered = trainLog.reduce((a, s) => a + (s.total || 0), 0);
  const qcmCorrect = trainLog.reduce((a, s) => a + (s.correct || 0), 0);

  document.getElementById("home-progress-mini").innerHTML = `
    <div class="mini-stats">
      <div class="mini-stat"><b>${courses.length}</b><span>Cours</span></div>
      <div class="mini-stat"><b>${trainLog.length}</b><span>Sessions</span></div>
      <div class="mini-stat"><b>${oralLog.length}</b><span>Oral</span></div>
      <div class="mini-stat"><b>${qcmAnswered ? Math.round((qcmCorrect / qcmAnswered) * 100) + "%" : "—"}</b><span>Score moyen</span></div>
    </div>`;

  const weak = JSON.parse(store.get("medos_weak_categories", "{}"));
  const weakEntries = Object.entries(weak).sort((a, b) => b[1] - a[1]);
  const reco = document.getElementById("home-recommendation");
  if (weakEntries.length) {
    reco.innerHTML = `<div class="reco-card"><div class="reco-icon" data-icon="target"></div>
      <div><p class="reco-title">${escapeHTML(weakEntries[0][0])}</p>
      <p class="reco-sub">Plusieurs erreurs récentes sur ce thème — une session ciblée t'aiderait à progresser.</p></div></div>`;
  } else if (courses.length || oralLog.length || trainLog.length) {
    reco.innerHTML = `<div class="reco-card"><div class="reco-icon" data-icon="sparkles"></div>
      <div><p class="reco-title">Aucune lacune identifiée pour l'instant</p>
      <p class="reco-sub">Continue tes sessions pour affiner tes recommandations.</p></div></div>`;
  } else {
    reco.innerHTML = `<div class="reco-card"><div class="reco-icon" data-icon="sparkles"></div>
      <div><p class="reco-title">Aucune activité recommandée</p>
      <p class="reco-sub">Importe un cours ou lance un entraînement pour commencer.</p></div></div>`;
  }
  renderIcons(reco);
}

/* ---------------------------------------------------------------------
   SERVICE WORKER + INIT
--------------------------------------------------------------------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("sw.js").catch(() => {}); });
}
window.addEventListener("beforeunload", () => leaveOralIfRecording());
renderIcons();
applyTheme();
applyMotion();
renderOralIntro();
