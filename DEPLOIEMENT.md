# Déploiement automatique sur Cloudflare Pages

Chaque fois que vous envoyez une modification sur la branche `main` de GitHub, le site est publié tout seul
(fichier : `.github/workflows/deploy.yml`). Seuls les fichiers du site sont publiés ; les dossiers
`supabase/`, `migration/`, `google-apps-script/` et les guides restent privés.

## Réglages à faire une seule fois

### 1. Mettre le dossier sur GitHub
1. Créez un dépôt sur github.com (ex. `tysha-empire`), de préférence **privé**.
2. Envoyez-y tout le contenu du dossier `tysha-empire` (y compris le dossier caché `.github`).

### 2. Récupérer les 2 informations Cloudflare
- **Account ID** : Cloudflare > Workers & Pages > colonne de droite « Account ID » (ou dans l'URL du dashboard).
- **API Token** : Cloudflare > My Profile > API Tokens > *Create Token* > *Create Custom Token*
  - Permission : **Account — Cloudflare Pages — Edit**
  - Copiez le token (il ne s'affiche qu'une fois).

### 3. Les ajouter dans GitHub
Dépôt GitHub > Settings > Secrets and variables > Actions :
- onglet **Secrets** > *New repository secret* :
  - `CLOUDFLARE_API_TOKEN` = le token
  - `CLOUDFLARE_ACCOUNT_ID` = l'Account ID
- onglet **Variables** > *New repository variable* (facultatif) :
  - `CLOUDFLARE_PROJECT_NAME` = nom du projet Pages (par défaut : `tysha-empire`)

### 4. Lancer
Faites un `push` sur `main`, ou onglet **Actions** > *Déployer sur Cloudflare Pages* > *Run workflow*.
Après ~1 minute le site est en ligne sur `https://tysha-empire.pages.dev`.

### 5. Votre nom de domaine
Cloudflare > Workers & Pages > votre projet > Custom domains.
Puis remplacez `https://tyshaempire.com` par votre vrai domaine dans `robots.txt`, `sitemap.xml`,
`index.html`, `confidentialite.html` et `cgv.html`.

## Important
- N'activez **pas** en plus la connexion Git automatique dans Cloudflare : le site serait publié deux fois.
- Ne mettez jamais la clé `service_role` de Supabase dans le dépôt (voir `js/config.js`).
- En cas d'erreur « Authentication error » : le token n'a pas la permission *Cloudflare Pages — Edit*.
