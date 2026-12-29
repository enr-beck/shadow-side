#!/usr/bin/env bash
# One-time setup of the game on the server of Quadrant Reign. Safe to run again. See README.md.
#
#   sudo bash setup.sh <deploy-public-key-file>
#
# Expects Caddy, which comes from deploy/setup-server.sh of quadrant-reign. Creates one user:
#   deploy-browser-game-template  SSH user for GitHub Actions, owns /var/www/browser-game-template and has no other rights
# The other projects are not touched, apart from the line in the Caddyfile that imports /etc/caddy/sites, if it is missing.
# PRINT=site only prints the Caddy site and changes nothing.
set -euo pipefail

DOMAIN=browser-game-template.softcapgames.com
APP=browser-game-template
WEB_DIR=${TEST_WEB_DIR:-/var/www/$APP} # TEST_*: only for tests/deploy.ts
DEPLOY_USER=deploy-browser-game-template
CADDYFILE=/etc/caddy/Caddyfile
SITES_DIR=/etc/caddy/sites

step() { echo; echo "==> $*"; }
fail() { echo "$*" >&2; exit 1; }

# No access log: the privacy notice of the website promises that none is kept.
# The game and its intro set styles in the page, so these are allowed, scripts are not.
site() {
  cat <<EOF
$DOMAIN {
	header {
		Strict-Transport-Security "max-age=31536000"
		Content-Security-Policy "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"
		X-Content-Type-Options "nosniff"
		Referrer-Policy "no-referrer"
		-Server
	}
	@hashed path /assets/*
	header @hashed Cache-Control "public, max-age=31536000, immutable"
	@other not path /assets/*
	header @other Cache-Control "no-cache"
	root * $WEB_DIR/current
	encode zstd gzip
	file_server
}
EOF
}

if [ "${PRINT:-}" = site ]; then site; exit 0; fi

KEY_FILE=${1:?usage: setup.sh <deploy-public-key-file>}
[ "$(id -u)" -eq 0 ] || fail "run as root"
[ -s "$KEY_FILE" ] || fail "deploy key file $KEY_FILE is empty or missing"
{ [ "$(wc -l < "$KEY_FILE")" -le 1 ] && ssh-keygen -lf "$KEY_FILE" > /dev/null; } || fail "$KEY_FILE is not a single public key"
{ command -v caddy > /dev/null && [ -f "$CADDYFILE" ]; } || fail "Caddy is missing, run setup-server.sh of quadrant-reign first"

step "User and folders"
id "$DEPLOY_USER" > /dev/null 2>&1 || useradd --create-home --user-group --shell /bin/bash "$DEPLOY_USER"
install -d -o root -g root -m 755 /var/www
install -d -o "$DEPLOY_USER" -g "$DEPLOY_USER" -m 755 "$WEB_DIR" "$WEB_DIR/releases"
DEPLOY_HOME=$(getent passwd "$DEPLOY_USER" | cut -d: -f6)
install -d -o "$DEPLOY_USER" -g "$DEPLOY_USER" -m 700 "$DEPLOY_HOME/.ssh" "$DEPLOY_HOME/incoming"
# restrict: commands and scp only, no forwarding and no terminal
sed 's/^/restrict /' "$KEY_FILE" > "$DEPLOY_HOME/.ssh/authorized_keys"
chown "$DEPLOY_USER:$DEPLOY_USER" "$DEPLOY_HOME/.ssh/authorized_keys"
chmod 600 "$DEPLOY_HOME/.ssh/authorized_keys"

step "Caddy site $DOMAIN"
BACKUP=$CADDYFILE.before-$APP
install -d -o root -g root -m 755 "$SITES_DIR"
SITE_FILE=$SITES_DIR/$APP.caddy
OLD_SITE=$(mktemp)
[ ! -f "$SITE_FILE" ] || cp "$SITE_FILE" "$OLD_SITE"
cp -p "$CADDYFILE" "$BACKUP"
site > "$SITE_FILE"
grep -qF "import $SITES_DIR/*.caddy" "$CADDYFILE" || printf '\nimport %s/*.caddy\n' "$SITES_DIR" >> "$CADDYFILE"
# The games run behind the same Caddy: anything that does not check out is taken back
if ! caddy validate --config "$CADDYFILE" --adapter caddyfile || ! systemctl reload caddy; then
  cp -p "$BACKUP" "$CADDYFILE"
  if [ -s "$OLD_SITE" ]; then cp "$OLD_SITE" "$SITE_FILE"; else rm -f "$SITE_FILE"; fi
  systemctl reload caddy || true
  fail "Caddy does not accept the site, the previous configuration is active again"
fi
rm -f "$OLD_SITE"

echo
echo "Done. Caddy now gets the certificate, the game appears with the first deployment."
