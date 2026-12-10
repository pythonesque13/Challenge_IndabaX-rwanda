# Déploiement : commandes à copier-coller

Remplacez :
- `USER` par votre utilisateur SSH ;
- `IP` par l'adresse du VPS ;
- `SOUSDOMAINE` par votre nom DuckDNS, sans `.duckdns.org` ;
- `TOKEN` par le token DuckDNS.

**0. Sur duckdns.org** : créez `SOUSDOMAINE`, mettez `IP` dans « current ip », cliquez « update ip ». Chez l'hébergeur, ouvrez les ports 80 et 443.

**1. Sur votre PC, depuis le dossier du projet** (envoie le code, sans `.env` ni `node_modules`) :

```bash
cd /home/martin/Documents/Work/Challenge-IndabaX/Challenge_IndabaX-rwanda
rsync -av --exclude node_modules --exclude /data --exclude .env --exclude .git ./ USER@IP:/tmp/umwarimu/
ssh USER@IP 'sudo rm -rf /opt/umwarimu && sudo mv /tmp/umwarimu /opt/umwarimu'
```

**2. Installation** (Node, Caddy, HTTPS, DuckDNS, service) :

```bash
ssh -t USER@IP 'sudo bash /opt/umwarimu/deploy/setup-vps.sh SOUSDOMAINE TOKEN'
```

Notez le mot de passe administrateur affiché à la fin.

**3. Mettre la clé OpenAI sur le serveur** (à lancer depuis votre PC, dans le dossier du projet : la clé est lue dans votre `.env` local, vous n'avez rien à retaper) :

```bash
ssh -t USER@IP "sudo sed -i 's|^OPENAI_API_KEY=.*|OPENAI_API_KEY=$(grep ^OPENAI_API_KEY= .env | cut -d= -f2)|' /opt/umwarimu/.env && sudo systemctl restart umwarimu"
```

**4. Vérifier :**

```bash
curl https://SOUSDOMAINE.duckdns.org/api/health
```

Puis ouvrez `https://SOUSDOMAINE.duckdns.org` sur le téléphone et choisissez **⋮ → Installer l'application**.

**En cas de problème :** `ssh USER@IP 'sudo journalctl -u umwarimu -n 50; sudo journalctl -u caddy -n 30'`

## Déploiement réel (10/12/2026) : https://ia-education-rw.duckdns.org

Le VPS (Ubuntu 24.04) héberge déjà d'autres sites derrière **nginx**. Caddy n'a donc **pas** été installé, pour éviter un conflit sur les ports 80 et 443. À la place :
- application dans `/opt/umwarimu`, service systemd `umwarimu` sur `127.0.0.1:3200`, utilisateur dédié `umwarimu` ;
- site nginx `/etc/nginx/sites-available/umwarimu` (proxy vers le port 3200) ;
- certificat Let's Encrypt obtenu avec `certbot --nginx -d ia-education-rw.duckdns.org --redirect`, renouvelé automatiquement par le timer certbot ;
- les autres sites du serveur ont été vérifiés après l'opération (tous en HTTP 200).

Mise à jour du code depuis le PC :

```bash
cd /home/martin/Documents/Work/Challenge-IndabaX/Challenge_IndabaX-rwanda
rsync -az --exclude node_modules --exclude /data --exclude .env --exclude .git ./ root@167.86.96.162:/opt/umwarimu/
ssh root@167.86.96.162 'chown -R umwarimu:umwarimu /opt/umwarimu/data /opt/umwarimu/content/translations && systemctl restart umwarimu'
```
