# MED OS — V0.1 (PWA, déploiement 100% depuis mobile)

## Fonctionnel dans cette V0.1
- Navigation complète (Splash → Connexion → Onboarding → Accueil/Learn/Train/Oral/Progress → Profil)
- Niveau académique, université enregistrés sur ton téléphone (localStorage)
- Mode clair/sombre
- Minuteur + interface d'enregistrement Think Fast (Oral)
- Installable comme app sur écran d'accueil Android (PWA)
- Fonctionne partiellement hors-ligne une fois ouvert une première fois

## Pas encore branché (marqué "à venir" dans l'app)
- Authentification réelle (Supabase)
- Import et analyse de PDF
- Génération d'exercices réels (Train)
- Analyse vocale (Oral)
- Calcul réel de progression (Progress) — volontairement vide

---

## Déploiement — entièrement depuis ton téléphone

### Étape 1 — Créer un compte GitHub
- Ouvre **github.com** dans Chrome (Android)
- "Sign up" → crée un compte gratuit avec ton e-mail

### Étape 2 — Créer un dépôt (repository)
- En haut à droite, appuie sur **+** → **New repository**
- Nom : `med-os`
- Coche **Public**
- Ne coche PAS "Add a README" (on va tout envoyer nous-mêmes)
- Appuie sur **Create repository**

### Étape 3 — Extraire le zip sur ton téléphone
- Télécharge le fichier `med-os-pwa.zip` que je t'ai donné
- Ouvre l'app **Fichiers** (ou "Mes fichiers") de ton téléphone
- Repère le zip téléchargé → appuie longuement dessus → **Extraire** (ou "Décompresser")
- Tu obtiens un dossier avec 8 fichiers à plat (index.html, style.css, app.js, manifest.json, sw.js, icon-192.png, icon-512.png, README.md)

### Étape 4 — Envoyer les fichiers sur GitHub
- Sur la page de ton dépôt `med-os`, appuie sur **Add file** → **Upload files**
- Appuie sur "choose your files" et sélectionne **tous les fichiers extraits** (multi-sélection dans ta galerie/fichiers)
- En bas, appuie sur **Commit changes**

### Étape 5 — Activer GitHub Pages
- Dans ton dépôt : **Settings** (onglet en haut) → **Pages** (menu de gauche)
- Sous "Branch", choisis **main** et dossier **/ (root)** → **Save**
- Attends 1 à 2 minutes, puis recharge la page : une URL apparaît, du type
  `https://tonpseudo.github.io/med-os/`

### Étape 6 — Installer MED OS comme une app
- Ouvre cette URL dans **Chrome sur Android**
- Menu ⋮ (en haut à droite) → **Installer l'application** (ou "Ajouter à l'écran d'accueil")
- MED OS apparaît maintenant comme une vraie app sur ton téléphone, avec son icône

---

## Erreurs fréquentes

**Après l'upload, le site affiche une erreur 404**
→ Vérifie que `index.html` est bien à la racine du dépôt (pas dans un sous-dossier). Si GitHub a créé un dossier `med-os-pwa/` à l'intérieur du dépôt, ouvre-le et déplace les fichiers à la racine, ou refais l'upload en sélectionnant directement les fichiers (pas le dossier zip).

**Le bouton "Installer l'application" n'apparaît pas dans Chrome**
→ Attends que la page finisse de charger complètement, puis recharge une fois. Il faut que le site soit servi en HTTPS (c'est automatique avec GitHub Pages).

**Les changements que je fais dans les fichiers n'apparaissent pas**
→ GitHub Pages met parfois 1-2 minutes à se mettre à jour après un nouvel "upload files". Recharge la page en forçant (garder le doigt sur le bouton actualiser de Chrome → "Actualisation forcée" si disponible).

---

## Prochaine étape prévue
1. Ta validation du design/parcours V0.1
2. Branchement de Supabase (auth réelle + profil persistant, remplace localStorage)
3. Import PDF réel + analyse des notions (Learn)
4. Génération d'exercices à partir des vraies notions (Train)
