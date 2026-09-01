// MED OS — study.js — V0.4
// Moteur réel d'exploitation des cours PDF importés.
// AUCUNE API IA n'est utilisée ici : le texte est réellement extrait du PDF
// (pdf.js, dans le navigateur) puis traité par des règles déterministes
// (fréquence des mots, mots-clés). C'est une extraction locale réelle,
// pas une intelligence artificielle — l'app le précise à l'étudiante.
//
// CORRECTIF V0.4 : l'extraction ne peut plus rester bloquée indéfiniment.
// Un délai maximum (timeout) encadre chaque étape ; si pdf.js ne répond pas
// (connexion instable, PDF corrompu, worker injoignable...), le cours passe
// explicitement en état d'erreur au lieu de rester sur "Analyse en cours".

const PDF_STEP_TIMEOUT_MS = 25000;

// Garde : si pdf.js n'a pas pu se charger (CDN injoignable), on ne casse pas
// le reste du script — sans cette garde, toute la suite de study.js (y compris
// les écouteurs d'événements en bas de fichier) ne s'exécutait plus du tout.
if (typeof pdfjsLib !== "undefined") {
  pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
} else {
  console.warn("pdf.js indisponible (connexion ?) — l'extraction PDF sera en erreur explicite, pas bloquée.");
}

function withTimeout(promise, ms, label) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("Délai dépassé (" + label + ")")), ms)),
  ]);
}

/* ---------------------------------------------------------------------
   EXTRACTION DE TEXTE (réel, via pdf.js, avec timeout et rapport de pages
   immédiat dès qu'il est connu — avant même la fin de l'extraction)
--------------------------------------------------------------------- */
async function extractPdfText(blob, onPagesKnown) {
  if (typeof pdfjsLib === "undefined") throw new Error("pdf.js indisponible");
  const buf = await blob.arrayBuffer();
  const doc = await withTimeout(pdfjsLib.getDocument({ data: buf }).promise, PDF_STEP_TIMEOUT_MS, "ouverture du PDF");
  const numPages = doc.numPages;
  if (onPagesKnown) { try { await onPagesKnown(numPages); } catch (e) {} }

  let text = "";
  const maxPages = Math.min(numPages, 50); // limite raisonnable pour un traitement local rapide
  const deadline = Date.now() + PDF_STEP_TIMEOUT_MS;
  for (let i = 1; i <= maxPages; i++) {
    if (Date.now() > deadline) break; // extraction partielle plutôt que blocage total
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((it) => it.str).join(" ") + "\n";
  }
  return { text, numPages };
}

/* ---------------------------------------------------------------------
   ANALYSE D'UN COURS — statut explicite à chaque étape :
   importing -> analyzing -> ready | low-text | error
--------------------------------------------------------------------- */
async function analyzeCourse(id) {
  await updateCourse(id, { status: "analyzing", errorMsg: null });
  refreshCourseList();

  try {
    const course = await getCourse(id);
    if (!course) return;

    const { text, numPages } = await extractPdfText(course.blob, async (n) => {
      await updateCourse(id, { pages: n }); // le nombre de pages s'affiche dès qu'on le connaît
      refreshCourseList();
    });

    const clean = text.replace(/\s+/g, " ").trim();
    if (clean.length < 200) {
      await updateCourse(id, { status: "low-text", pages: numPages, text: clean, analyzedAt: Date.now() });
    } else {
      await updateCourse(id, { status: "ready", pages: numPages, text: clean, analyzedAt: Date.now() });
    }
  } catch (err) {
    await updateCourse(id, {
      status: "error",
      errorMsg: (err && err.message) || "Erreur inconnue",
      analyzedAt: Date.now(),
    });
  }
  refreshCourseList();
  refreshTrainCourses();
}

/* ---------------------------------------------------------------------
   MOTEUR TEXTE (résumé / fiche / flashcards / QCM / vrai-faux)
   Logique inchangée depuis la V0.3 — c'était déjà réel et fonctionnel.
--------------------------------------------------------------------- */
const FR_STOP = new Set(["le","la","les","de","des","du","un","une","et","en","à","au","aux","que","qui","quoi","pour","dans","sur","par","avec","est","sont","être","été","ce","cet","cette","ces","il","elle","ils","elles","on","nous","vous","je","tu","se","sa","son","ses","leur","leurs","plus","comme","mais","ou","où","donc","car","ne","pas","aussi","très","peut","peuvent","doit","doivent","cela","ceci","ainsi","entre","sans","sous","vers","depuis","lors","lorsque","chez","selon","tout","tous","toute","toutes","autre","autres","même","mêmes","fait","faire","avoir","avons","avez","ont","dont","notre","votre","nos","vos"]);

const engineCache = new Map();

function splitSentences(text) {
  const clean = text.replace(/\s+/g, " ").trim();
  const raw = clean.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9])/);
  return raw.map((s) => s.trim()).filter((s) => s.length > 25 && s.length < 320);
}
function tokenize(s) {
  return (s.toLowerCase().match(/[a-zà-ÿ]{4,}/g) || []).filter((w) => !FR_STOP.has(w));
}
function buildEngine(text) {
  const sentences = splitSentences(text);
  const freq = {};
  sentences.forEach((s) => tokenize(s).forEach((w) => { freq[w] = (freq[w] || 0) + 1; }));
  const scored = sentences.map((s) => {
    const words = tokenize(s);
    const score = words.length ? words.reduce((a, w) => a + freq[w], 0) / Math.sqrt(words.length) : 0;
    return { text: s, score };
  }).sort((a, b) => b.score - a.score);

  const termSet = new Set();
  sentences.forEach((s) => {
    const matches = s.match(/(?<=\s)[A-ZÀ-Ý][a-zà-ÿ]{3,}/g) || [];
    matches.forEach((m) => termSet.add(m));
  });
  return { sentences, scored, terms: Array.from(termSet) };
}
async function getEngine(courseId) {
  if (engineCache.has(courseId)) return engineCache.get(courseId);
  const course = await getCourse(courseId);
  const eng = buildEngine(course.text || "");
  engineCache.set(courseId, eng);
  return eng;
}
function topSentences(eng, n) {
  const picked = [];
  for (const item of eng.scored) {
    if (picked.length >= n) break;
    if (picked.some((p) => p.text.slice(0, 22) === item.text.slice(0, 22))) continue;
    picked.push(item);
  }
  return picked;
}
function tierFor(index, total) {
  if (index < total / 3) return { tag: "🔴 Essentiel", cls: "tier-1" };
  if (index < (2 * total) / 3) return { tag: "🟠 Important", cls: "tier-2" };
  return { tag: "🟡 Complémentaire", cls: "tier-3" };
}
const CATEGORY_KEYWORDS = {
  "Définitions": ["défini", "désigne", "correspond à", "appelé", "caractérisé"],
  "Signes cliniques": ["signe", "symptôme", "clinique", "présente", "douleur", "fièvre", "toux"],
  "Diagnostic & examens": ["diagnostic", "examen", "radiograph", "scanner", "biolog", "test", "analyse"],
  "Traitement": ["traitement", "thérapeut", "prise en charge", "médicament", "chirurg", "antibiot"],
  "Classification & mécanisme": ["classification", "type", "mécanisme", "physiopatholog", "cause", "étiolog"],
};
function categorize(sentenceLower) {
  for (const [cat, kws] of Object.entries(CATEGORY_KEYWORDS)) {
    if (kws.some((k) => sentenceLower.includes(k))) return cat;
  }
  return "Autres notions";
}

/* ---------------------------------------------------------------------
   OUVERTURE D'UN COURS — page détail
--------------------------------------------------------------------- */
let currentCourseId = null;

function statusInfo(course) {
  switch (course.status) {
    case "ready":
      return { note: (course.pages || "?") + " pages • Cours analysé ✓", cls: "status-ready", canRetry: false };
    case "low-text":
      return { note: "Texte insuffisant dans ce PDF (probablement scanné) — outils non disponibles pour ce cours", cls: "status-warn", canRetry: false };
    case "error":
      return { note: "Analyse impossible" + (course.errorMsg ? " (" + course.errorMsg + ")" : "") + " — réessaie ou vérifie ta connexion", cls: "status-error", canRetry: true };
    case "analyzing":
      return { note: (course.pages ? course.pages + " pages détectées • " : "") + "Analyse en cours — certaines fonctions seront disponibles dans quelques secondes", cls: "status-pending", canRetry: false };
    default:
      return { note: "Cours importé — préparation de l'analyse…", cls: "status-pending", canRetry: false };
  }
}

async function openCourseDetail(id) {
  currentCourseId = id;
  const course = await getCourse(id);
  const box = document.getElementById("course-detail-content");
  if (!course) { box.innerHTML = "<p>Cours introuvable.</p>"; goTo("course-detail", { push: true }); return; }

  const previewText = course.text ? course.text.slice(0, 320) + "…" : "";
  const info = statusInfo(course);
  const disabled = course.status === "ready" ? "" : "disabled";

  box.innerHTML = `
    <div class="course-hero">
      <h2>${escapeHTML(course.name)}</h2>
      <p class="hint-sub">${course.pages ? course.pages + " pages • " : ""}PDF • ${formatDate(course.date)}</p>
    </div>
    ${previewText ? `<div class="course-preview">${escapeHTML(previewText)}</div>` : ""}
    <p class="course-status-line ${info.cls}">${info.note}</p>
    ${info.canRetry ? `<button class="btn-secondary" id="retry-analysis" style="margin-bottom:14px">Réessayer l'analyse</button>` : ""}
    <div class="action-grid">
      <button class="action-card" data-act="summary" ${disabled}><span class="action-icon" data-icon="file"></span><span class="label">Résumé</span></button>
      <button class="action-card" data-act="sheet" ${disabled}><span class="action-icon" data-icon="clipboard"></span><span class="label">Fiche de révision</span></button>
      <button class="action-card" data-act="flashcards" ${disabled}><span class="action-icon" data-icon="layers"></span><span class="label">Flashcards</span></button>
      <button class="action-card" data-act="notions" ${disabled}><span class="action-icon" data-icon="list"></span><span class="label">Notions importantes</span></button>
      <button class="action-card" data-act="vf" ${disabled}><span class="action-icon" data-icon="check"></span><span class="label">Quiz Vrai / Faux</span></button>
      <button class="action-card" data-act="qcm" ${disabled}><span class="action-icon" data-icon="award"></span><span class="label">Générer des QCM</span></button>
      <button class="action-card" data-act="train" style="grid-column:1/3"><span class="action-icon" data-icon="zap"></span><span class="label">S'entraîner (Train)</span></button>
    </div>`;
  renderIcons(box);
  const retryBtn = document.getElementById("retry-analysis");
  if (retryBtn) retryBtn.addEventListener("click", () => { analyzeCourse(id).then(() => openCourseDetail(id)); });
  goTo("course-detail", { push: true });
}

document.getElementById("course-detail-content").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-act]");
  if (!btn || btn.disabled) return;
  const act = btn.getAttribute("data-act");
  if (act === "summary") renderSummaryScreen(currentCourseId);
  if (act === "sheet") renderSheetScreen(currentCourseId);
  if (act === "notions") renderNotionsScreen(currentCourseId);
  if (act === "flashcards") startFlashcards(currentCourseId);
  if (act === "vf") startQuiz(currentCourseId, "vf", 8);
  if (act === "qcm") startQuiz(currentCourseId, "qcm", 8);
  if (act === "train") { window._trainPreselect = currentCourseId; goTo("app"); goToTab("train"); }
});

/* ---------------------------------------------------------------------
   RESUME
--------------------------------------------------------------------- */
async function renderSummaryScreen(id) {
  const eng = await getEngine(id);
  const picks = topSentences(eng, 10);
  document.getElementById("doc-title").textContent = "Résumé";
  document.getElementById("doc-content").innerHTML = `
    <div class="engine-note">Extraction automatique locale à partir de ton cours (fréquence des notions clés) — pas encore une analyse IA complète.</div>
    <div class="doc-block">
      <p class="doc-block-title">Points clés</p>
      ${picks.map((p) => `<div class="doc-sentence">${escapeHTML(p.text)}</div>`).join("")}
    </div>`;
  goTo("doc", { push: true });
  logActivity("train", "Résumé consulté");
}

/* ---------------------------------------------------------------------
   FICHE DE REVISION
--------------------------------------------------------------------- */
async function renderSheetScreen(id) {
  const eng = await getEngine(id);
  const picks = topSentences(eng, 24);
  const buckets = {};
  picks.forEach((p) => {
    const cat = categorize(p.text.toLowerCase());
    (buckets[cat] = buckets[cat] || []).push(p.text);
  });
  const order = ["Définitions", "Signes cliniques", "Diagnostic & examens", "Traitement", "Classification & mécanisme", "Autres notions"];
  document.getElementById("doc-title").textContent = "Fiche de révision";
  document.getElementById("doc-content").innerHTML = `
    <div class="engine-note">Fiche générée automatiquement à partir de ton cours, classée par thème via des mots-clés (extraction locale, sans IA externe).</div>
    ${order.filter((c) => buckets[c]).map((cat) => `
      <div class="doc-block">
        <p class="doc-block-title">${cat}</p>
        ${buckets[cat].map((t) => `<div class="doc-sentence">${escapeHTML(t)}</div>`).join("")}
      </div>`).join("")}`;
  goTo("doc", { push: true });
  logActivity("train", "Fiche de révision consultée");
}

/* ---------------------------------------------------------------------
   NOTIONS IMPORTANTES (hiérarchisées)
--------------------------------------------------------------------- */
async function renderNotionsScreen(id) {
  const eng = await getEngine(id);
  const picks = topSentences(eng, 18);
  document.getElementById("doc-title").textContent = "Notions importantes";
  document.getElementById("doc-content").innerHTML = `
    <div class="engine-note">Hiérarchisation automatique locale (🔴 essentiel → 🟡 complémentaire), basée sur la fréquence des notions dans ton cours.</div>
    ${picks.map((p, i) => {
      const tier = tierFor(i, picks.length);
      return `<div class="doc-sentence ${tier.cls}"><span class="tier-tag">${tier.tag}</span>${escapeHTML(p.text)}</div>`;
    }).join("")}`;
  goTo("doc", { push: true });
  logActivity("train", "Notions importantes consultées");
}

/* ---------------------------------------------------------------------
   FLASHCARDS (réelles) — journal structuré pour Progression
--------------------------------------------------------------------- */
function makeFlashcards(eng, n) {
  const picks = topSentences(eng, n);
  return picks.map((p) => {
    const words = p.text.split(" ");
    const clozeIdx = words.findIndex((w, i) => i > 2 && /^[A-ZÀ-Ý][a-zà-ÿ]{3,}$/.test(w.replace(/[.,;:]/g, "")));
    if (clozeIdx > -1) {
      const term = words[clozeIdx].replace(/[.,;:]/g, "");
      const front = words.map((w, i) => (i === clozeIdx ? "____" : w)).join(" ");
      return { front, back: term + " — " + p.text };
    }
    return { front: "Que retenir sur : " + words.slice(0, 9).join(" ") + " …?", back: p.text };
  });
}

let fcState = { cards: [], index: 0, flipped: false, known: 0, review: 0, courseId: null, courseName: "" };

async function startFlashcards(id) {
  const eng = await getEngine(id);
  const course = await getCourse(id);
  const cards = makeFlashcards(eng, 14);
  if (cards.length === 0) { alert("Pas assez de contenu exploitable dans ce cours pour générer des flashcards."); return; }
  fcState = { cards, index: 0, flipped: false, known: 0, review: 0, courseId: id, courseName: course ? course.name : "" };
  renderFlashcard();
  goTo("flashcards", { push: true });
}
function renderFlashcard() {
  const box = document.getElementById("flashcards-content");
  const total = fcState.cards.length;
  if (fcState.index >= total) {
    bumpCounter("medos_flashcards_reviewed", total);
    bumpCourseActivity(fcState.courseId);
    pushLog("medos_flashcards_log", {
      courseId: fcState.courseId, courseName: fcState.courseName,
      total, known: fcState.known, review: fcState.review, date: Date.now(),
    });
    logActivity("flashcards", "Flashcards : " + fcState.known + "/" + total + " maîtrisées (" + fcState.courseName + ")");
    box.innerHTML = `
      <div class="quiz-result-box">
        <p class="section-title">Session terminée</p>
        <p class="quiz-score">${fcState.known}/${total}</p>
        <p class="hint-sub">cartes marquées "Je savais"</p>
        <button class="btn-primary mt" id="fc-restart">Recommencer</button>
        <button class="btn-ghost" data-back style="margin-top:10px">Retour au cours</button>
      </div>`;
    document.getElementById("fc-restart").addEventListener("click", () => startFlashcards(fcState.courseId));
    return;
  }
  const card = fcState.cards[fcState.index];
  box.innerHTML = `
    <p class="fc-progress">Carte ${fcState.index + 1} / ${total}</p>
    <div class="fc-card-wrap">
      <div class="fc-card" id="fc-card"><span>${escapeHTML(fcState.flipped ? card.back : card.front)}</span></div>
    </div>
    <p class="hint-sub center-text" style="margin-top:8px">Appuie sur la carte pour ${fcState.flipped ? "revoir la question" : "voir la réponse"}</p>
    <div class="fc-know-row">
      <button class="fc-review" id="fc-mark-review">À revoir</button>
      <button class="fc-know" id="fc-mark-known">Je savais</button>
    </div>
    <div class="fc-nav">
      <button id="fc-prev" ${fcState.index === 0 ? "disabled" : ""}>← Précédente</button>
      <button id="fc-next">Suivante →</button>
    </div>`;
  document.getElementById("fc-card").addEventListener("click", () => { fcState.flipped = !fcState.flipped; renderFlashcard(); });
  document.getElementById("fc-prev").addEventListener("click", () => { fcState.index = Math.max(0, fcState.index - 1); fcState.flipped = false; renderFlashcard(); });
  document.getElementById("fc-next").addEventListener("click", () => { fcState.index++; fcState.flipped = false; renderFlashcard(); });
  document.getElementById("fc-mark-known").addEventListener("click", () => { fcState.known++; fcState.index++; fcState.flipped = false; renderFlashcard(); });
  document.getElementById("fc-mark-review").addEventListener("click", () => { fcState.review++; fcState.index++; fcState.flipped = false; renderFlashcard(); });
}

/* ---------------------------------------------------------------------
   QUIZ — QCM cloze / Vrai-Faux / Mixte — journal structuré pour Progression
--------------------------------------------------------------------- */
function shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function makeQcmQuestions(eng, n) {
  const picks = topSentences(eng, n * 2);
  const qs = [];
  for (const p of picks) {
    if (qs.length >= n) break;
    const words = p.text.split(" ");
    const idx = words.findIndex((w, i) => i > 2 && /^[A-ZÀ-Ý][a-zà-ÿ]{3,}$/.test(w.replace(/[.,;:]/g, "")));
    if (idx === -1) continue;
    const term = words[idx].replace(/[.,;:]/g, "");
    const distractors = shuffle(eng.terms.filter((t) => t !== term)).slice(0, 3);
    if (distractors.length < 3) continue;
    const options = shuffle([term, ...distractors]);
    const prompt = words.map((w, i) => (i === idx ? "____" : w)).join(" ");
    qs.push({ type: "qcm", prompt, options, correct: options.indexOf(term), category: categorize(p.text.toLowerCase()), explain: p.text });
  }
  return qs;
}
function makeVfQuestions(eng, n) {
  const picks = topSentences(eng, n);
  return picks.map((p) => {
    const isTrue = Math.random() > 0.5;
    let statement = p.text;
    if (!isTrue) {
      const numMatch = statement.match(/\d+/);
      if (numMatch) {
        const newNum = String(parseInt(numMatch[0], 10) + (Math.random() > 0.5 ? 3 : -3));
        statement = statement.replace(numMatch[0], newNum);
      } else if (/ est /.test(statement)) statement = statement.replace(/ est /, " n'est pas ");
      else if (/ sont /.test(statement)) statement = statement.replace(/ sont /, " ne sont pas ");
      else return { type: "vf", prompt: p.text, correct: true, category: categorize(p.text.toLowerCase()), explain: p.text };
    }
    return { type: "vf", prompt: statement, correct: isTrue, category: categorize(p.text.toLowerCase()), explain: p.text };
  });
}

let quizState = { questions: [], index: 0, correct: 0, review: [], courseId: null, courseName: "", kind: null, startTs: 0 };

async function startQuiz(id, kind, n) {
  const eng = await getEngine(id);
  const course = await getCourse(id);
  let questions = [];
  if (kind === "qcm") questions = makeQcmQuestions(eng, n);
  else if (kind === "vf") questions = makeVfQuestions(eng, n);
  else {
    questions = shuffle([...makeQcmQuestions(eng, Math.ceil(n / 2)), ...makeVfQuestions(eng, Math.floor(n / 2))]);
  }
  if (questions.length === 0) { alert("Pas assez de contenu exploitable dans ce cours pour générer ce type d'exercice."); return; }
  quizState = { questions, index: 0, correct: 0, review: [], courseId: id, courseName: course ? course.name : "", kind, startTs: Date.now() };
  document.getElementById("quiz-title").textContent = kind === "qcm" ? "QCM" : kind === "vf" ? "Vrai / Faux" : "Entraînement";
  renderQuizQuestion();
  goTo("quiz", { push: true });
}

function renderQuizQuestion() {
  const box = document.getElementById("quiz-content");
  const total = quizState.questions.length;
  if (quizState.index >= total) {
    const durationSec = Math.round((Date.now() - quizState.startTs) / 1000);
    bumpCounter("medos_train_sessions", 1);
    bumpCounter("medos_qcm_answered", total);
    bumpCounter("medos_qcm_correct", quizState.correct);
    bumpCourseActivity(quizState.courseId);
    pushLog("medos_train_log", {
      courseId: quizState.courseId, courseName: quizState.courseName, kind: quizState.kind,
      total, correct: quizState.correct, scorePct: Math.round((quizState.correct / total) * 100),
      durationSec, date: Date.now(),
    });
    logActivity("train", "Session Train : " + quizState.correct + "/" + total + " (" + quizState.courseName + ")");
    quizState.review.forEach((r) => { if (!r.wasCorrect) recordWeakCategory(r.category); });
    box.innerHTML = `
      <div class="quiz-result-box">
        <p class="section-title">Session terminée</p>
        <p class="quiz-score">${quizState.correct}/${total}</p>
        <p class="hint-sub">${Math.round((quizState.correct / total) * 100)}% de bonnes réponses</p>
      </div>
      <div>${quizState.review.map((r) => `
        <div class="quiz-review-item">
          <span class="${r.wasCorrect ? "tag-ok" : "tag-ko"}">${r.wasCorrect ? "✓" : "✗"}</span>
          <div><span>${escapeHTML(r.prompt)}</span>${r.wasCorrect ? "" : `<p class="quiz-explain">Réponse issue du cours : « ${escapeHTML(r.explain)} »</p>`}</div>
        </div>`).join("")}</div>
      <button class="btn-primary mt" id="quiz-restart">Recommencer</button>
      <button class="btn-ghost" data-back style="margin-top:10px">Retour au cours</button>`;
    document.getElementById("quiz-restart").addEventListener("click", () => startQuiz(quizState.courseId, quizState.kind, total));
    return;
  }
  const q = quizState.questions[quizState.index];
  const progress = `<p class="quiz-progress">Question ${quizState.index + 1} / ${total}</p>`;
  if (q.type === "vf") {
    box.innerHTML = `${progress}<p class="quiz-prompt">${escapeHTML(q.prompt)}</p>
      <div class="quiz-vf-row">
        <button class="quiz-option" data-answer="true">Vrai</button>
        <button class="quiz-option" data-answer="false">Faux</button>
      </div>
      <p class="quiz-explain-live" id="quiz-explain-live" style="display:none"></p>
      <button class="btn-primary mt" id="quiz-next" style="display:none">Question suivante</button>`;
    box.querySelectorAll("[data-answer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.getAttribute("data-answer") === "true";
        const ok = chosen === q.correct;
        box.querySelectorAll("[data-answer]").forEach((b) => {
          const bv = b.getAttribute("data-answer") === "true";
          if (bv === q.correct) b.classList.add("correct");
          else if (b === btn) b.classList.add("incorrect");
          b.disabled = true;
        });
        if (ok) quizState.correct++;
        quizState.review.push({ prompt: q.prompt, wasCorrect: ok, category: q.category, explain: q.explain });
        const ex = document.getElementById("quiz-explain-live");
        ex.style.display = "block"; ex.textContent = "D'après ton cours : « " + q.explain + " »";
        document.getElementById("quiz-next").style.display = "block";
      });
    });
  } else {
    box.innerHTML = `${progress}<p class="quiz-prompt">${escapeHTML(q.prompt)}</p>
      <div class="quiz-options">${q.options.map((o, i) => `<button class="quiz-option" data-i="${i}">${escapeHTML(o)}</button>`).join("")}</div>
      <p class="quiz-explain-live" id="quiz-explain-live" style="display:none"></p>
      <button class="btn-primary mt" id="quiz-next" style="display:none">Question suivante</button>`;
    box.querySelectorAll("[data-i]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.getAttribute("data-i"));
        const ok = i === q.correct;
        box.querySelectorAll("[data-i]").forEach((b) => {
          const bi = Number(b.getAttribute("data-i"));
          if (bi === q.correct) b.classList.add("correct");
          else if (b === btn) b.classList.add("incorrect");
          b.disabled = true;
        });
        if (ok) quizState.correct++;
        quizState.review.push({ prompt: q.prompt, wasCorrect: ok, category: q.category, explain: q.explain });
        const ex = document.getElementById("quiz-explain-live");
        ex.style.display = "block"; ex.textContent = "D'après ton cours : « " + q.explain + " »";
        document.getElementById("quiz-next").style.display = "block";
      });
    });
  }
  const nextBtn = document.getElementById("quiz-next");
  if (nextBtn) nextBtn.addEventListener("click", () => { quizState.index++; renderQuizQuestion(); });
}

function bumpCourseActivity(courseId) {
  if (!courseId) return;
  const map = JSON.parse(store.get("medos_course_activity", "{}"));
  map[courseId] = (map[courseId] || 0) + 1;
  store.set("medos_course_activity", JSON.stringify(map));
}

/* ---------------------------------------------------------------------
   TRAIN — lancement de session réelle depuis l'onglet Train
--------------------------------------------------------------------- */
document.getElementById("train-launch").addEventListener("click", async () => {
  const courseId = Number(document.getElementById("train-course").value);
  const type = document.getElementById("train-type").value;
  const diff = document.getElementById("train-difficulty").value;
  const msg = document.getElementById("train-message");
  if (!courseId) { msg.textContent = "Importe un cours et attends la fin de son analyse avant de t'entraîner."; return; }
  const counts = { Facile: 5, Moyen: 8, Difficile: 12 };
  const n = counts[diff] || 8;
  msg.textContent = "";
  if (type === "flashcards") { startFlashcards(courseId); return; }
  await startQuiz(courseId, type === "mixte" ? "mixte" : type, n);
});
