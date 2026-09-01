# MED OS — V0.4 (PWA)

## Les bugs signalés, corrigés à la racine

**1. "Analyse en cours…" restait bloqué indéfiniment**
Cause réelle : l'extraction du PDF (pdf.js) pouvait rester en attente sans jamais
répondre (connexion instable, worker injoignable) — sans limite de temps, rien ne
se passait jamais. Corrigé : chaque étape de l'extraction est désormais encadrée
par un délai maximum (25 s). Si ce délai est dépassé, le cours passe explicitement
en état d'erreur avec un bouton "Réessayer l'analyse", au lieu de rester bloqué.
Le nombre de pages s'affiche dès qu'il est connu, avant même la fin de l'extraction.
Les statuts sont maintenant explicites et visibles : *Analyse en cours* → *Cours
analysé ✓* / *Texte insuffisant* / *Analyse impossible (réessayer)*.

**2. Minuteur Oral incorrect + Progression incohérente (2 min affichées comme 5 min)**
Deux causes réelles cumulées :
- Le minuteur décomptait tick par tick, ce qui pouvait dériver. Il se calcule
  maintenant à partir du temps réel écoulé (horloge système), donc il ne peut
  plus accélérer ni dériver.
- Progression additionnait le temps de **toutes** les séances passées dans un
  seul compteur cumulé — ce qui donnait l'impression d'un chiffre "faux" alors
  qu'il s'agissait en fait d'un total. Chaque séance (Oral, Train, Flashcards)
  est maintenant enregistrée individuellement (sujet, durée prévue, durée
  réelle, score, date). Progression affiche désormais une carte "Dernière
  présentation orale" / "Dernière session Train" avec le détail exact de cette
  séance précise, en plus du total.
- Un jeton de session empêche par ailleurs qu'un minuteur laissé actif (si tu
  quittes l'onglet Oral pendant un enregistrement) ne vienne perturber une
  séance suivante.

## Nouveautés réelles de cette version
- **Reconnaissance vocale native** (Chrome Android/desktop) pendant l'enregistrement Oral : transcription réelle affichée dans le feedback, avec repérage des mots-clés du sujet réellement prononcés — clairement distingué de l'analyse IA avancée (non disponible sans API)
- Chaque question de Train/QCM affiche désormais l'extrait du cours qui justifie la bonne réponse
- "Think Fast" renommé en "Entraînement oral" (application entièrement en français)

## Toujours hors de portée sans service externe (clairement indiqué dans l'app)
- Authentification en ligne multi-appareils (Supabase)
- Analyse sémantique médicale complète (compréhension du sens, pas seulement la fréquence des mots)
- Vérification IA de l'exactitude médicale du contenu dit à l'oral

---

## Déployer cette mise à jour (GitHub Pages, depuis ton téléphone)
1. Ouvre ton dépôt `med-os` sur github.com
2. **Add file → Upload files** → sélectionne tous les fichiers du zip fourni
3. **Commit changes**, attends 1-2 minutes, recharge ton URL
4. Si l'app était déjà installée : rouvre-la, elle se mettra à jour automatiquement au démarrage (nouveau service worker v4)

## Parcours de test conseillé (le parcours complet demandé)
1. Importe un vrai PDF → observe le statut passer de "Analyse en cours" à "Cours analysé ✓" (quelques secondes selon la taille du PDF)
2. Résumé, Fiche, Flashcards, Notions importantes, Vrai/Faux, QCM
3. Train → choisis ce cours → lance une session → réponds → vérifie la correction avec l'extrait du cours
4. Oral → choisis 2 minutes → tirage → "Es-tu prête ?" → enregistre-toi en parlant environ 2 minutes → vérifie que le temps affiché est bien réaliste
5. Regarde le feedback → si tu es sur Chrome, la transcription réelle doit apparaître
6. Progress → vérifie la carte "Dernière présentation orale" (doit correspondre exactement à ce que tu viens de faire)

## Si un problème persiste
**Un cours reste en erreur après plusieurs essais**
→ Le PDF est peut-être un scan sans texte sélectionnable, ou trop volumineux. Essaie un cours plus court en texte natif (pas une photo de pages).

**La transcription n'apparaît pas**
→ Vérifie que tu es bien sur Chrome (Firefox ne propose pas cette fonctionnalité) et que le micro est autorisé.

---

## Prochaine étape suggérée
1. Ta validation de cette V0.4 sur ton parcours complet
2. Supabase (comptes réels, synchronisation entre appareils)
3. Une vraie API IA pour l'analyse sémantique (résumé compris, pas juste extrait ; vérification médicale de l'oral)
