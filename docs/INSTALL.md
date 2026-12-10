# Guide d'installation

Objectif : un nouveau développeur fait tourner le projet en **moins de 30 minutes**.

## 1. En local (5 minutes)

```bash
git clone <ce-depot> umwarimu && cd umwarimu
node -v                      # il faut la version 20 ou plus
cp .env.example .env         # puis éditez OPENAI_API_KEY
npm test                     # 13 tests, aucune clé nécessaire
npm start                    # http://localhost:3000
```

Le serveur n'a **aucune dépendance npm** : les bibliothèques du navigateur (KaTeX, marked) sont déjà copiées dans `public/vendor`, et le livre est déjà indexé dans `public/data`. `npm install` ne sert que si vous voulez régénérer ces fichiers (`npm run setup`).

**Clé OpenAI :** sur https://platform.openai.com/api-keys, créez une clé et collez-la dans `.env` (`OPENAI_API_KEY=...`). Gemini (`GEMINI_API_KEY`) et Ollama sont aussi pris en charge.

## 2. Sur un VPS avec un nom DuckDNS (15 minutes)

### a) Créer le nom de domaine sur DuckDNS

1. Allez sur https://www.duckdns.org et connectez-vous (Google, GitHub…).
2. Dans « sub domain », tapez un nom (par exemple `umwarimu-ai`), puis cliquez « add domain ».
3. Dans le champ « current ip » de ce domaine, mettez **l'adresse IP publique du VPS** (`curl -4 ifconfig.me` sur le VPS), puis cliquez « update ip ».
4. Copiez le **token** affiché en haut de la page.

Vérification depuis votre PC : `ping umwarimu-ai.duckdns.org` doit répondre avec l'IP du VPS.

### b) Ouvrir les ports

Chez l'hébergeur (pare-feu ou « security group »), ouvrez les ports **80** et **443** en TCP. Le script ouvre aussi `ufw` s'il est actif.

### c) Copier le projet sur le VPS

Depuis votre PC, dans le dossier du projet :

```bash
rsync -av --exclude node_modules --exclude /data --exclude .env ./ UTILISATEUR@IP_DU_VPS:/tmp/umwarimu/
ssh UTILISATEUR@IP_DU_VPS 'sudo rm -rf /opt/umwarimu && sudo mv /tmp/umwarimu /opt/umwarimu'
```

(Ou bien `git clone` directement dans `/opt/umwarimu` si le dépôt est sur GitHub.)

### d) Lancer l'installation

```bash
ssh UTILISATEUR@IP_DU_VPS
sudo bash /opt/umwarimu/deploy/setup-vps.sh umwarimu-ai VOTRE_TOKEN_DUCKDNS
sudo nano /opt/umwarimu/.env          # collez OPENAI_API_KEY=...
sudo systemctl restart umwarimu
```

Le script :
- met à jour DuckDNS, avec une tâche cron toutes les 5 minutes ;
- installe Node.js 22 et **Caddy**, qui obtient automatiquement un certificat HTTPS Let's Encrypt (obligatoire pour installer la PWA sur un téléphone) ;
- crée `.env` avec un secret aléatoire et un mot de passe administrateur, qu'il affiche à la fin ;
- installe le service `umwarimu` (systemd, utilisateur dédié, système de fichiers en lecture seule sauf `data/`).

Ouvrez ensuite **https://umwarimu-ai.duckdns.org**.

### e) Commandes utiles

```bash
sudo systemctl status umwarimu        # état
sudo journalctl -u umwarimu -f        # journaux en direct
sudo systemctl restart umwarimu       # après un changement de .env ou du code
curl https://umwarimu-ai.duckdns.org/api/health
```

**Mise à jour du code :** relancez le `rsync` de l'étape c) vers `/tmp/umwarimu`, puis `sudo rsync -a --exclude /data --exclude .env /tmp/umwarimu/ /opt/umwarimu/ && sudo systemctl restart umwarimu`.

## 3. Installer l'application mobile

Sur Android (Chrome), ouvrez l'adresse HTTPS, puis choisissez **⋮ → Installer l'application** (ou « Ajouter à l'écran d'accueil »). Sur iPhone (Safari) : **Partager → Sur l'écran d'accueil**.

Après la première ouverture, le livre, la recherche et l'interface fonctionnent **sans connexion**. Pour avoir la traduction kinyarwanda d'une unité hors ligne, ouvrez-la une fois en ligne.

## 4. Modèle local (optionnel)

Voir [modele-local.md](modele-local.md). En bref :

```bash
curl -fsSL https://ollama.com/install.sh | sh
ollama pull qwen2.5:3b
# dans .env : OLLAMA_URL=http://127.0.0.1:11434, OLLAMA_MODEL=qwen2.5:3b, et éventuellement DEFAULT_PROVIDER=ollama
```

## 5. Ajouter les manuels officiels (PDF)

Déposez les PDF dans `content/pdf/`, puis lancez `npm run ingest`. Les pages avec du texte sont extraites avec `pdftotext` ; les pages scannées passent par `pdftoppm` + `tesseract` (`sudo apt install poppler-utils tesseract-ocr`). Chaque passage garde sa matière, son unité, sa section et son numéro de page.
