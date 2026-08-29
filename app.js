// MED OS — V0.2 (web/PWA, sans framework)
// Règle du projet : aucune fonctionnalité n'est simulée. Ce qui n'est pas
// réellement branché (analyse IA, transcription) est explicitement indiqué.

/* ---------------------------------------------------------------------
   ICONES (SVG inline, sans dépendance externe)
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
};
function iconSVG(name) {
  return '<svg viewBox="0 0 24 24">' + (ICONS[name] || "") + "</svg>";
}
function renderIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach((el) => {
    el.innerHTML = iconSVG(el.getAttribute("data-icon"));
  });
}

/* ---------------------------------------------------------------------
   ETAT LOCAL (localStorage) — thème, profil, compteurs réels
--------------------------------------------------------------------- */
const store = {
  get(key, fallback) {
    const v = localStorage.getItem(key);
    return v === null ? fallback : v;
  },
  set(key, val) { localStorage.setItem(key, val); },
};

const state = {
  theme: store.get("medos_theme", "light"),
  level: store.get("medos_level", "B3"),
  university: store.get("medos_university", ""),
  filiere: store.get("medos_filiere", ""),
  reduceMotion: store.get("medos_reduce_motion", "0") === "1",
};

function applyTheme() {
  document.body.setAttribute("data-theme", state.theme);
  store.set("medos_theme", state.theme);
  document.querySelectorAll("[data-action='toggle-theme'][data-icon]").forEach((btn) => {
    btn.setAttribute("data-icon", state.theme === "dark" ? "sparkles" : "moon");
    renderIcons(btn.parentElement);
  });
  const sw = document.getElementById("switch-theme");
  if (sw) sw.classList.toggle("on", state.theme === "dark");
}
function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  applyTheme();
}
function applyMotion() {
  document.body.classList.toggle("reduce-motion", state.reduceMotion);
  const sw = document.getElementById("switch-motion");
  if (sw) sw.classList.toggle("on", state.reduceMotion);
}

/* ---------------------------------------------------------------------
   NAVIGATION ECRANS + ONGLETS
--------------------------------------------------------------------- */
function goTo(screenId) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById("screen-" + screenId).classList.add("active");
  if (screenId === "profile") fillProfileScreen();
  if (screenId === "app") {
    document.getElementById("header-level").textContent = state.level + " • Médecine";
    refreshHome();
  }
}
function goToTab(tabId) {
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
  const tabBtn = e.target.closest("[data-tab-btn]");
  if (tabBtn) goToTab(tabBtn.getAttribute("data-tab-btn"));
  const gotoTab = e.target.closest("[data-goto-tab]");
  if (gotoTab) goToTab(gotoTab.getAttribute("data-goto-tab"));
  const themeBtn = e.target.closest("[data-action='toggle-theme']");
  if (themeBtn) toggleTheme();
});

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
document.getElementById("university-input").addEventListener("input", (e) => {
  state.university = e.target.value; store.set("medos_university", state.university);
});
document.getElementById("filiere-input").addEventListener("input", (e) => {
  state.filiere = e.target.value; store.set("medos_filiere", state.filiere);
});

function fillProfileScreen() {
  document.getElementById("profile-university").value = state.university;
  document.getElementById("profile-filiere").value = state.filiere;
  applyTheme();
  applyMotion();
}
document.getElementById("profile-university").addEventListener("input", (e) => {
  state.university = e.target.value; store.set("medos_university", state.university);
});
document.getElementById("profile-filiere").addEventListener("input", (e) => {
  state.filiere = e.target.value; store.set("medos_filiere", state.filiere);
});
document.getElementById("switch-motion").addEventListener("click", () => {
  state.reduceMotion = !state.reduceMotion;
  store.set("medos_reduce_motion", state.reduceMotion ? "1" : "0");
  applyMotion();
});
document.getElementById("logout-btn").addEventListener("click", () => goTo("splash"));

/* ---------------------------------------------------------------------
   IndexedDB — stockage réel des PDF importés
--------------------------------------------------------------------- */
const DB_NAME = "medos-db";
const STORE = "courses";
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function addCourse(file) {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).add({ name: file.name, size: file.size, date: Date.now(), blob: file });
    tx.oncomplete = () => resolve();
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
  const d = new Date(ts);
  const today = new Date();
  const sameDay = d.toDateString() === today.toDateString();
  if (sameDay) return "Importé aujourd'hui";
  return "Importé le " + d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

/* ---- Import PDF réel ---- */
const pdfInput = document.getElementById("pdf-input");
document.getElementById("import-btn").addEventListener("click", () => pdfInput.click());
pdfInput.addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  await addCourse(file);
  pdfInput.value = "";
  refreshCourseList();
});

async function refreshCourseList() {
  const list = document.getElementById("course-list");
  const courses = await getCourses();
  if (courses.length === 0) {
    list.innerHTML = `<div class="card"><div class="empty-state">
      <div class="icon-circle" data-icon="file"></div>
      <p class="empty-title">Aucun cours importé pour le moment</p>
      <p class="empty-sub">Une fois l'import branché à l'analyse IA, tes cours et leurs notions classées (essentiel / important / complémentaire) apparaîtront ici.</p>
    </div></div>`;
    renderIcons(list);
    return;
  }
  list.innerHTML = '<div class="course-grid">' + courses.map((c) => `
    <div class="course-card" data-course-id="${c.id}">
      <div class="file-icon" data-icon="file"></div>
      <div class="course-info">
        <p class="course-name">${escapeHTML(c.name)}</p>
        <p class="course-meta">PDF • ${formatSize(c.size)} • ${formatDate(c.date)}</p>
      </div>
      <div class="course-actions">
        <button data-open="${c.id}" data-icon="external" title="Ouvrir"></button>
        <button data-delete="${c.id}" data-icon="trash" title="Supprimer"></button>
      </div>
    </div>`).join("") + "</div>";
  renderIcons(list);
}
document.getElementById("course-list").addEventListener("click", async (e) => {
  const openBtn = e.target.closest("[data-open]");
  const delBtn = e.target.closest("[data-delete]");
  if (openBtn) {
    const id = Number(openBtn.getAttribute("data-open"));
    const course = await getCourse(id);
    if (course) window.open(URL.createObjectURL(course.blob), "_blank");
  }
  if (delBtn) {
    const id = Number(delBtn.getAttribute("data-delete"));
    await deleteCourse(id);
    refreshCourseList();
    refreshTrainCourses();
    refreshHome();
  }
});
function escapeHTML(s) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/* ---------------------------------------------------------------------
   TRAIN — structure réelle, pas de fausses questions
--------------------------------------------------------------------- */
async function refreshTrainCourses() {
  const select = document.getElementById("train-course");
  const courses = await getCourses();
  const launchBtn = document.getElementById("train-launch");
  if (courses.length === 0) {
    select.innerHTML = '<option value="">Aucun cours importé</option>';
    launchBtn.disabled = true;
  } else {
    select.innerHTML = courses.map((c) => `<option value="${c.id}">${escapeHTML(c.name)}</option>`).join("");
    launchBtn.disabled = false;
  }
}
document.getElementById("train-launch").addEventListener("click", () => {
  document.getElementById("train-message").textContent =
    "L'analyse automatique de tes cours sera disponible prochainement — reviens ici une fois cette fonctionnalité activée.";
});

/* ---------------------------------------------------------------------
   ORAL — tirage aléatoire animé + minuteur configurable + micro réel
--------------------------------------------------------------------- */
const ORAL_SUBJECTS = [
  "Otite", "Pneumonie", "Anémie", "Insuffisance cardiaque", "Diabète",
  "Paludisme", "Méningite", "Gastrite", "Asthme", "Hypertension artérielle",
  "Appendicite", "Tuberculose",
];
let oralDuration = 120; // secondes, défaut 2 min
let mediaRecorder = null, audioChunks = [], recordTimerInt = null, recordSecondsLeft = 0;
let recordStartTs = 0;

function renderOralIntro() {
  const c = document.getElementById("oral-container");
  c.innerHTML = `
    <div class="oral-intro">
      <div class="icon-circle-lg" data-icon="mic"></div>
      <h2>Entraînement oral</h2>
      <p class="hint-sub">Teste ta capacité à présenter un sujet médical à l'oral.</p>
      <div class="duration-row" id="duration-row">
        <button class="duration-chip" data-duration="120">2 min</button>
        <button class="duration-chip" data-duration="300">5 min</button>
        <button class="duration-chip" data-duration="600">10 min</button>
      </div>
      <button class="btn-primary mt" id="draw-btn" style="max-width:260px">Lancer un sujet</button>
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
  c.innerHTML = `
    <div class="drawing-box">
      <p class="drawing-label">Tirage en cours…</p>
      <p class="drawing-word" id="drawing-word">${ORAL_SUBJECTS[0]}</p>
    </div>`;
  const wordEl = document.getElementById("drawing-word");
  let i = 0, ticks = 0;
  const totalTicks = 22;
  const interval = setInterval(() => {
    i = (i + 1) % ORAL_SUBJECTS.length;
    wordEl.textContent = ORAL_SUBJECTS[i];
    ticks++;
    if (ticks >= totalTicks) {
      clearInterval(interval);
      const finalSubject = ORAL_SUBJECTS[Math.floor(Math.random() * ORAL_SUBJECTS.length)];
      wordEl.textContent = finalSubject;
      wordEl.classList.add("settled");
      setTimeout(() => renderOralSession(finalSubject), 500);
    }
  }, 60);
}

function renderOralSession(subject) {
  recordSecondsLeft = oralDuration;
  const c = document.getElementById("oral-container");
  c.innerHTML = `
    <div class="session-box">
      <p class="drawing-label">🎯 Sujet sélectionné</p>
      <p class="session-subject">${subject}</p>
      <p class="session-timer" id="session-timer">${formatTimer(recordSecondsLeft)}</p>
      <button class="record-btn" id="record-btn" data-icon="mic"></button>
      <p class="record-hint" id="record-hint">Appuie pour commencer l'enregistrement</p>
      <p class="mic-error" id="mic-error" style="display:none"></p>
    </div>`;
  renderIcons(c);
  document.getElementById("record-btn").addEventListener("click", () => startOralRecording(subject));
}

function formatTimer(s) {
  const m = Math.floor(s / 60), sec = s % 60;
  return String(m).padStart(2, "0") + ":" + String(sec).padStart(2, "0");
}

async function startOralRecording(subject) {
  const btn = document.getElementById("record-btn");
  const hint = document.getElementById("record-hint");
  const errEl = document.getElementById("mic-error");
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = (e) => audioChunks.push(e.data);
    mediaRecorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      finishOralRecording(subject);
    };
    mediaRecorder.start();
    recordStartTs = Date.now();
    btn.classList.add("recording");
    btn.setAttribute("data-icon", "square");
    renderIcons(btn.parentElement);
    hint.textContent = "Enregistrement en cours… appuie pour arrêter";
    btn.onclick = () => stopOralRecording();

    recordTimerInt = setInterval(() => {
      recordSecondsLeft--;
      document.getElementById("session-timer").textContent = formatTimer(Math.max(recordSecondsLeft, 0));
      if (recordSecondsLeft <= 0) stopOralRecording();
    }, 1000);
  } catch (err) {
    errEl.style.display = "block";
    errEl.textContent = "Impossible d'accéder au micro. Vérifie les autorisations de ton navigateur.";
  }
}

function stopOralRecording() {
  clearInterval(recordTimerInt);
  if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
}

function finishOralRecording(subject) {
  const elapsed = Math.round((Date.now() - recordStartTs) / 1000);
  const sessions = parseInt(store.get("medos_oral_sessions", "0"), 10) + 1;
  const seconds = parseInt(store.get("medos_oral_seconds", "0"), 10) + elapsed;
  store.set("medos_oral_sessions", String(sessions));
  store.set("medos_oral_seconds", String(seconds));

  const blob = new Blob(audioChunks, { type: "audio/webm" });
  const url = URL.createObjectURL(blob);
  const c = document.getElementById("oral-container");
  c.innerHTML = `
    <div class="result-box">
      <p class="drawing-label">Enregistrement terminé ✅</p>
      <p class="session-subject">${subject}</p>
      <audio controls src="${url}"></audio>
      <span class="coming-soon">L'analyse IA de ta présentation sera disponible prochainement</span>
      <button class="btn-ghost mt" id="restart-oral">Recommencer</button>
    </div>`;
  document.getElementById("restart-oral").addEventListener("click", renderOralIntro);
}

/* ---------------------------------------------------------------------
   PROGRESS — statistiques réelles uniquement
--------------------------------------------------------------------- */
async function refreshProgress() {
  const courses = await getCourses();
  const oralSessions = parseInt(store.get("medos_oral_sessions", "0"), 10);
  const oralSeconds = parseInt(store.get("medos_oral_seconds", "0"), 10);
  const trainSessions = parseInt(store.get("medos_train_sessions", "0"), 10);
  const studyMinutes = Math.round(oralSeconds / 60);

  const grid = document.getElementById("progress-stats");
  grid.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><p class="stat-value">${courses.length}</p><p class="stat-label">Cours importés</p></div>
      <div class="stat-card"><p class="stat-value">${trainSessions}</p><p class="stat-label">Sessions Train</p></div>
      <div class="stat-card"><p class="stat-value">${oralSessions}</p><p class="stat-label">Présentations Oral</p></div>
      <div class="stat-card"><p class="stat-value">${studyMinutes} min</p><p class="stat-label">Temps d'étude</p></div>
    </div>`;

  const emptyMsg = document.getElementById("progress-empty");
  if (courses.length === 0 && oralSessions === 0 && trainSessions === 0) {
    emptyMsg.textContent = "Pas encore de données. Commence ton premier entraînement pour voir apparaître ta progression.";
  } else {
    emptyMsg.textContent = "Score moyen : disponible après l'activation de l'analyse IA.";
  }
}

/* ---------------------------------------------------------------------
   HOME — recap réel ou état vide
--------------------------------------------------------------------- */
async function refreshHome() {
  const courses = await getCourses();
  const oralSessions = parseInt(store.get("medos_oral_sessions", "0"), 10);
  const box = document.getElementById("home-summary");
  if (courses.length === 0 && oralSessions === 0) {
    box.innerHTML = `<div class="card"><div class="empty-state">
      <div class="icon-circle" data-icon="sparkles"></div>
      <p class="empty-title">Aucune activité recommandée</p>
      <p class="empty-sub">Importe un cours ou lance un entraînement pour commencer.</p>
    </div></div>`;
  } else {
    box.innerHTML = `<div class="summary-card">
      <p class="card-label">Aujourd'hui</p>
      <div class="summary-line"><span>Cours importés</span><b>${courses.length}</b></div>
      <div class="summary-line"><span>Présentations orales réalisées</span><b>${oralSessions}</b></div>
    </div>`;
  }
  renderIcons(box);
}

/* ---------------------------------------------------------------------
   SERVICE WORKER
--------------------------------------------------------------------- */
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}

/* ---------------------------------------------------------------------
   INIT
--------------------------------------------------------------------- */
renderIcons();
applyTheme();
applyMotion();
renderOralIntro();
