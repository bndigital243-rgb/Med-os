# MED OS — V0.3 (PWA)

## Ce qui est réellement utilisable maintenant

**Learn — exploitation réelle des PDF**
- Import réel, texte extrait dans le navigateur (pdf.js), sans aucune API externe
- Page dédiée par cours : nom, nombre de pages, date, aperçu du texte
- Résumé, Fiche de révision (classée par thème), Notions importantes (hiérarchisées 🔴🟠🟡), Flashcards, Quiz Vrai/Faux, QCM — générés à partir du **vrai contenu de ton cours** par extraction locale (fréquence des notions clés), pas encore par une IA sémantique complète — c'est indiqué clairement sous chaque outil

**Train — session réelle**
- Choix du cours, du type (QCM / Vrai-Faux / Mixte / Flashcards), de la difficulté
- Questions générées à partir du cours, réponse, correction immédiate, score, relecture des réponses, recommencer

**Oral — Think Fast**
- Choix de la durée d'abord (1/2/5/10 min), puis tirage aléatoire animé du sujet, compte à rebours de préparation
- Enregistrement micro réel (MediaRecorder), écoute de l'enregistrement, temps réellement chronométré
- Page de feedback : le temps réel est analysé ; les blocs d'analyse sémantique (structure, pertinence médicale…) sont présentés comme un exemple du rendu futur, clairement étiquetés — pas de fausse analyse

**Progress — statistiques réelles**
- Cours importés, sessions Train, questions répondues, flashcards révisées, présentations orales, temps d'étude, score moyen
- Progression par cours, domaine à renforcer (basé sur tes vraies erreurs), journal des dernières activités
- Tout est stocké en local (IndexedDB pour les PDF, localStorage pour les statistiques) — rien n'est inventé, et tout repart de zéro si aucune activité n'a encore été faite

**Accueil** : vrai tableau de bord (actions rapides, mini-stats, recommandation basée sur tes erreurs réelles)
**Profil** : nom, niveau, université, filière, thème, préférences — tout modifiable et conservé localement
**Icône** : nouvelle identité visuelle originale (pulsation médicale + livre ouvert), déclinée en favicon, icône standard et icône adaptative Android

## Ce qui reste honnêtement hors de portée sans service externe
- Authentification en ligne multi-appareils (Supabase)
- Analyse sémantique médicale complète (comprendre le sens, pas juste la fréquence des mots)
- Analyse IA réelle de la présentation orale (vérification du contenu médical dit à l'oral)

---

## Déployer cette mise à jour (depuis ton téléphone, GitHub Pages)
1. Ouvre ton dépôt `med-os` sur github.com
2. **Add file → Upload files**
3. Sélectionne **tous** les fichiers du zip fourni (ils remplacent les anciens du même nom ; de nouveaux fichiers comme `study.js` et les nouvelles icônes s'ajoutent)
4. **Commit changes**, attends 1-2 minutes, recharge ton URL GitHub Pages
5. Si l'app était déjà installée : rouvre-la puis force une actualisation une première fois (nouveau service worker)

## Parcours de test conseillé
1. Importe un vrai PDF de cours dans Learn → attends "prêt" (l'analyse tourne en arrière-plan)
2. Ouvre le cours → teste Résumé, Fiche, Notions importantes, Flashcards, QCM, Vrai/Faux
3. Va dans Train → choisis ce même cours → lance une session → réponds → vérifie score et correction
4. Va dans Oral → choisis une durée → lance le tirage → enregistre-toi → écoute → regarde le feedback
5. Va dans Progress → vérifie que tes vraies statistiques sont bien apparues
6. Reviens à l'Accueil → vérifie le tableau de bord

## Erreurs fréquentes
**Un cours reste bloqué sur "Analyse en cours…"**
→ Le PDF est peut-être un scan (image, pas de texte sélectionnable) : MED OS l'indiquera comme "texte insuffisant". Les PDF texte (cours tapés/exportés) fonctionnent le mieux.

**Le micro ne fonctionne pas**
→ Vérifie l'autorisation micro dans les paramètres du site (icône ⓘ à côté de l'URL dans Chrome).

**L'app affiche encore l'ancienne version**
→ Ferme complètement l'onglet/l'app installée et rouvre-la (le service worker met à jour son cache automatiquement au prochain démarrage).

---

## Prochaine étape suggérée
1. Ta validation de cette V0.3 sur un vrai cours
2. Supabase (comptes réels, synchronisation entre appareils)
3. Passage à une vraie analyse sémantique IA (résumé, catégorisation clinique, correction du fond) une fois une API branchée
