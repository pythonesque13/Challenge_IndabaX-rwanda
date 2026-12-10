#!/usr/bin/env bash
# One-shot VPS setup (Ubuntu 22.04/24.04 or Debian 12), run as root or with sudo:
#   sudo bash deploy/setup-vps.sh <subdomain> <duckdns-token>
# Example:
#   sudo bash deploy/setup-vps.sh umwarimu-ai 1234abcd-....
# Installs Node.js 22 and Caddy (automatic HTTPS), keeps DuckDNS updated,
# and runs the app as a systemd service. Safe to run again.
set -euo pipefail

SUB="${1:?usage: setup-vps.sh <duckdns-subdomain> <duckdns-token>}"
TOKEN="${2:?usage: setup-vps.sh <duckdns-subdomain> <duckdns-token>}"
SUB="${SUB%.duckdns.org}"
DOMAIN="$SUB.duckdns.org"
APP_DIR="$(cd "$(dirname "$0")/.." && pwd)"
APP_USER="umwarimu"

echo "==> Domain: $DOMAIN   App: $APP_DIR"
case "$APP_DIR" in /home/*|/root/*) echo "!! Put the app in /opt/umwarimu (the service cannot read /home or /root). Example: sudo mv $APP_DIR /opt/umwarimu"; exit 1;; esac

# 1. DuckDNS: point the name at this server now, then every 5 minutes.
mkdir -p /opt/duckdns
cat > /opt/duckdns/update.sh <<EOF
#!/bin/sh
curl -fsS "https://www.duckdns.org/update?domains=$SUB&token=$TOKEN&ip=" -o /opt/duckdns/last.txt
EOF
chmod 700 /opt/duckdns/update.sh
/opt/duckdns/update.sh && echo "   DuckDNS: $(cat /opt/duckdns/last.txt)"
( crontab -l 2>/dev/null | grep -v duckdns; echo "*/5 * * * * /opt/duckdns/update.sh >/dev/null 2>&1" ) | crontab -

# 2. Node.js 22
if ! command -v node >/dev/null || [ "$(node -p 'process.versions.node.split(".")[0]')" -lt 20 ]; then
  apt-get update -y && apt-get install -y curl ca-certificates gnupg
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi
echo "   Node $(node -v)"

# 3. Caddy (reverse proxy + free Let's Encrypt certificate)
if ! command -v caddy >/dev/null; then
  apt-get install -y debian-keyring debian-archive-keyring apt-transport-https curl
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' > /etc/apt/sources.list.d/caddy-stable.list
  apt-get update -y && apt-get install -y caddy
fi
sed "s/__DOMAIN__/$DOMAIN/" "$APP_DIR/deploy/Caddyfile" > /etc/caddy/Caddyfile
systemctl enable caddy >/dev/null 2>&1 || true
systemctl reload caddy || systemctl restart caddy

# 4. App user, data folder, .env
id "$APP_USER" >/dev/null 2>&1 || useradd --system --home "$APP_DIR" --shell /usr/sbin/nologin "$APP_USER"
mkdir -p "$APP_DIR/data" "$APP_DIR/content/translations/rw"
if [ ! -f "$APP_DIR/.env" ]; then
  cp "$APP_DIR/.env.example" "$APP_DIR/.env"
  sed -i "s/^AUTH_SECRET=.*/AUTH_SECRET=$(head -c 32 /dev/urandom | od -An -tx1 | tr -d ' \n')/" "$APP_DIR/.env"
  sed -i "s/^ADMIN_PASSWORD=.*/ADMIN_PASSWORD=Admin$(head -c 4 /dev/urandom | od -An -tu4 | tr -d ' ')/" "$APP_DIR/.env"
  echo "   Created $APP_DIR/.env: put your OPENAI_API_KEY in it, then: sudo systemctl restart umwarimu"
fi
chown -R "$APP_USER":"$APP_USER" "$APP_DIR/data" "$APP_DIR/content/translations"
chown "$APP_USER":"$APP_USER" "$APP_DIR/.env" && chmod 600 "$APP_DIR/.env"

# 5. systemd service
sed "s#__APP_DIR__#$APP_DIR#g; s#__APP_USER__#$APP_USER#g" "$APP_DIR/deploy/umwarimu.service" > /etc/systemd/system/umwarimu.service
systemctl daemon-reload
systemctl enable umwarimu >/dev/null 2>&1
systemctl restart umwarimu

# 6. Firewall (only if ufw is active)
if command -v ufw >/dev/null && ufw status | grep -q active; then ufw allow 80/tcp; ufw allow 443/tcp; fi

sleep 2
curl -fsS http://127.0.0.1:3000/api/health >/dev/null && echo "==> App is running." || { echo "!! App did not start: journalctl -u umwarimu -n 50"; exit 1; }
echo "==> Open https://$DOMAIN  (the certificate can take up to a minute the first time)"
echo "    Admin login: $(grep ^ADMIN_EMAIL "$APP_DIR/.env" | cut -d= -f2) / $(grep ^ADMIN_PASSWORD "$APP_DIR/.env" | cut -d= -f2)"
