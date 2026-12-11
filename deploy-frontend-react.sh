#!/bin/bash
# deploy-frontend-react.sh — baut app/ (React+TS) und liefert dist/ aus.
# Aufruf: /root/deploy-frontend-react.sh <branch> <dev|dev2>
# Ablauf: Lock -> Backup -> fetch/checkout -> npm ci + build -> kopieren -> Selbst-Test -> bei Fehler Rollback
set -uo pipefail
BRANCH="${1:-develop}"; TARGET="${2:-dev2}"
[[ "$BRANCH" =~ ^[A-Za-z0-9._/-]+$ ]] || { echo "Ungueltiger Branch"; exit 2; }
case "$TARGET" in
  dev)  SITE_HOST="dev.npch-nobleprog.com";  WEB_ROOT="/www/wwwroot/dev.npch-nobleprog.com" ;;
  dev2) SITE_HOST="dev2.npch-nobleprog.com"; WEB_ROOT="/www/wwwroot/dev2.npch-nobleprog.com" ;;
  *) echo "Ziel unbekannt"; exit 2 ;;
esac
REPO_DIR="/www/wwwroot/npch-ops-hub-frontend-react"
BACKUP_ROOT="/root/backups/frontend-react"; TS="$(date +%F-%H%M%S)"; LOG="/root/backups/frontend-react/deploy.log"
mkdir -p "$BACKUP_ROOT"
log() { echo "[$(date '+%F %T')] $*" | tee -a "$LOG"; }
exec 9>/var/lock/npch-deploy-frontend-react.lock
flock -n 9 || { log "FEHLER: anderer Deploy laeuft"; exit 3; }
log "=== React-Deploy Branch=$BRANCH Ziel=$TARGET ==="
[ -d "$REPO_DIR/.git" ] || git clone https://github.com/NPCH-dev/npch-ops-hub-frontend.git "$REPO_DIR" >>"$LOG" 2>&1
BK="$BACKUP_ROOT/$TS-$TARGET"; mkdir -p "$BK"
cp -a "$WEB_ROOT"/. "$BK"/ 2>/dev/null || true
cd "$REPO_DIR" || exit 1
git fetch origin "+refs/heads/$BRANCH:refs/remotes/origin/$BRANCH" >>"$LOG" 2>&1 || { log "FEHLER: fetch"; exit 4; }
git checkout -f -B "$BRANCH" "origin/$BRANCH" >>"$LOG" 2>&1 || { log "FEHLER: checkout"; exit 5; }
NEW="$(git rev-parse --short HEAD)"
cd app || { log "FEHLER: kein app/ Ordner"; exit 6; }
npm ci >>"$LOG" 2>&1 && npm run build >>"$LOG" 2>&1 || { log "FEHLER: Build"; echo "DEPLOY_FAILED build"; exit 7; }
rm -rf "$WEB_ROOT/assets"
cp -a dist/. "$WEB_ROOT"/ || { log "FEHLER: cp"; exit 8; }
chown -R www:www "$WEB_ROOT" 2>/dev/null || true
CODE="$(curl -sk -o /tmp/npch-react-served.html -w '%{http_code}' --resolve "$SITE_HOST:443:127.0.0.1" "https://$SITE_HOST/")"
if [ "$CODE" = "200" ] && cmp -s dist/index.html /tmp/npch-react-served.html; then
  log "OK: $TARGET $NEW"; echo "DEPLOY_OK branch=$BRANCH commit=$NEW target=$TARGET"; exit 0
fi
log "FEHLER: Test (HTTP $CODE) -> Rollback"
rm -rf "$WEB_ROOT/assets"; cp -a "$BK"/. "$WEB_ROOT"/ 2>/dev/null
echo "DEPLOY_FAILED rollback=$BK"; exit 1
