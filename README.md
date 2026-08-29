# MED OS — V0.2 (PWA)

## Réellement fonctionnel dans cette version
- Interface plein écran, responsive téléphone/tablette/ordinateur (fini le petit encart centré)
- Navigation flottante moderne, animations légères
- **Import PDF réel** : sélection depuis les fichiers/la galerie, stockage local (IndexedDB), liste "Mes cours" avec nom/taille/date, ouverture du PDF, suppression
- **Train** : structure réelle (choix du cours importé + difficulté), message honnête tant que l'analyse IA n'est pas branchée
- **Oral / Think Fast** : tirage aléatoire animé du sujet, minuteur configurable (2/5/10 min), **enregistrement micro réel** (MediaRecorder), écoute de l'enregistrement
- **Progression** : statistiques réelles (cours importés, sessions, temps d'étude cumulé du micro) — jamais de chiffres inventés
- Mode clair/sombre soigné, profil éditable (niveau, université, filière, préférences)
- PWA installable, icônes adaptatives (maskable), cache hors-ligne de la coquille

## Toujours volontairement non branché (indiqué clairement dans l'app)
- Authentification réelle (Supabase)
- Analyse IA des PDF (extraction de notions)
- Génération d'exercices réels dans Train
- Analyse IA de la présentation orale (structure, exactitude, score…)

---

## Déployer la mise à jour depuis ton téléphone (GitHub)

1. Ouvre ton dépôt `med-os` sur github.com
2. **Add file → Upload files**
3. Sélectionne tous les fichiers extraits du zip fourni (ils remplacent les anciens du même nom)
4. **Commit changes**
5. Attends 1-2 minutes, recharge `https://tonpseudo.github.io/med-os/`
6. Si l'app était déjà installée sur ton écran d'accueil : ouvre-la, puis fais une actualisation forcée une première fois pour que le nouveau service worker prenne le relais

## Test à faire sur ton téléphone
- Vérifie que l'app occupe bien tout l'écran (plus de petit cadre)
- Importe un vrai PDF depuis Learn, ouvre-le, supprime-le
- Dans Oral, lance un tirage de sujet, autorise le micro, enregistre-toi, écoute le résultat
- Vérifie que Progress affiche bien tes vraies statistiques après ce test

## Erreurs fréquentes
**Le micro ne fonctionne pas / rien ne se passe au clic sur le bouton d'enregistrement**
→ Vérifie que tu as autorisé l'accès au micro dans Chrome (une popup doit apparaître au premier essai). Si tu l'as refusée par erreur : Paramètres du site (icône ⓘ à côté de l'URL) → Micro → Autoriser.

**Le PDF importé ne s'affiche pas dans "Mes cours"**
→ Vérifie qu'il s'agit bien d'un fichier .pdf. Réessaie l'import.

**L'app affiche encore l'ancienne version après mise à jour**
→ Le service worker garde une ancienne version en cache. Ferme complètement l'onglet/l'app installée, rouvre-la, ou fais une actualisation forcée.

---

## Prochaine étape prévue
1. Ta validation de ce test réel (design, taille, navigation, import PDF, oral)
2. Branchement de Supabase (authentification réelle, profil persistant en ligne)
3. Analyse IA des PDF importés (Learn)
4. Génération d'exercices réels à partir des notions extraites (Train)
5. Analyse IA de la présentation orale (Oral)
