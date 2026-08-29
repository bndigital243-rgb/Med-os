// MED OS — V0.1 (web/PWA, sans framework, sans backend)
// Toutes les données (thème, niveau, université) sont stockées en local sur l'appareil
// via localStorage. Aucune donnée de progression fictive n'est affichée : voir les
// sections Home/Progress/Train qui montrent volontairement des états vides.

const state = {
  theme: localStorage.getItem("medos_theme") || "light",
  level: localStorage.getItem("medos_level") || "B3",
  university: localStorage.getItem("medos_university") || "",
};

function applyTheme() {
  document.body.setAttribute("data-theme", state.theme);
  localStorage.setItem("medos_theme", state.theme);
}
function toggleTheme() {
  state.theme = state.theme === "light" ? "dark" : "light";
  applyTheme();
}
["theme-toggle-login", "theme-toggle-onb", "theme-toggle-app"].forEach((id) => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("click", toggleTheme);
});
applyTheme();

// ---- Navigation entre écrans (splash/login/onboarding/app/profile) ----
function goTo(screenId) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById("screen-" + screenId).classList.add("active");
  if (screenId === "profile") {
    document.getElementById("profile-level").textContent = state.level;
    document.getElementById("profile-university").textContent =
      "Université : " + (state.university || "non renseignée");
  }
  if (screenId === "app") {
    document.getElementById("header-level").textContent = state.level + " • Médecine";
  }
}
document.querySelectorAll("[data-nav]").forEach((btn) => {
  btn.addEventListener("click", () => goTo(btn.getAttribute("data-nav")));
});

// ---- Niveau académique (onboarding) ----
document.querySelectorAll("#level-chips .chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll("#level-chips .chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    state.level = chip.getAttribute("data-level");
    localStorage.setItem("medos_level", state.level);
  });
});
document.getElementById("university-input").addEventListener("input", (e) => {
  state.university = e.target.value;
  localStorage.setItem("medos_university", state.university);
});

// ---- Onglets internes (home/learn/train/oral/progress) ----
function goToTab(tabId) {
  document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
  document.querySelector('.tab-panel[data-tab="' + tabId + '"]').classList.add("active");
  document.querySelectorAll(".nav-item").forEach((n) => n.classList.remove("active"));
  document.querySelector('.nav-item[data-tab-btn="' + tabId + '"]').classList.add("active");
}
document.querySelectorAll("[data-tab-btn]").forEach((btn) => {
  btn.addEventListener("click", () => goToTab(btn.getAttribute("data-tab-btn")));
});
document.querySelectorAll("[data-goto-tab]").forEach((btn) => {
  btn.addEventListener("click", () => goToTab(btn.getAttribute("data-goto-tab")));
});

// ---- Think Fast (Oral) : minuteur + état d'enregistrement ----
// L'enregistrement réel du micro et l'analyse vocale ne sont PAS encore branchés :
// cette interface montre uniquement le déroulé (idle -> recording -> done).
let oralPhase = "idle";
let timerInterval = null;
let secondsLeft = 120;

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return m + ":" + String(sec).padStart(2, "0");
}

document.getElementById("record-btn").addEventListener("click", () => {
  const btn = document.getElementById("record-btn");
  const hint = document.getElementById("oral-hint");
  const badge = document.getElementById("oral-coming-soon");

  if (oralPhase === "idle") {
    oralPhase = "recording";
    btn.textContent = "■";
    btn.classList.add("recording");
    hint.textContent = "Enregistrement en cours…";
    secondsLeft = 120;
    document.getElementById("timer-display").textContent = formatTime(secondsLeft);
    timerInterval = setInterval(() => {
      secondsLeft--;
      document.getElementById("timer-display").textContent = formatTime(Math.max(secondsLeft, 0));
      if (secondsLeft <= 0) stopRecording();
    }, 1000);
  } else if (oralPhase === "recording") {
    stopRecording();
  } else {
    oralPhase = "idle";
    btn.textContent = "🎙";
    btn.classList.remove("recording");
    hint.textContent = "Appuie pour t'enregistrer et présenter le sujet";
    badge.style.display = "none";
    secondsLeft = 120;
    document.getElementById("timer-display").textContent = formatTime(secondsLeft);
  }
});

function stopRecording() {
  clearInterval(timerInterval);
  oralPhase = "done";
  const btn = document.getElementById("record-btn");
  btn.textContent = "🎙";
  btn.classList.remove("recording");
  document.getElementById("oral-hint").textContent = "Transcription et feedback détaillé";
  document.getElementById("oral-coming-soon").style.display = "inline-flex";
}

// ---- Déconnexion ----
document.getElementById("logout-btn").addEventListener("click", () => {
  goTo("splash");
});

// ---- Enregistrement du Service Worker (mode hors-ligne progressif) ----
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {
      // L'app fonctionne quand même sans SW, juste sans cache hors-ligne.
    });
  });
}
