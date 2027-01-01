#!/usr/bin/env bash
# Automated MySQL Backup Script for Razzpurohit Tours & Travels
# Usage: DATABASE_URL or DB_* env vars must be configured. Schedule via cron:
#   0 2 * * * /bin/bash /path/to/scripts/backup-mysql.sh

set -euo pipefail
BACKUP_DIR="${BACKUP_DIR:-./backups}"
mkdir -p "$BACKUP_DIR"
STAMP="$(date +%Y%m%d_%H%M%S)"
OUT_FILE="$BACKUP_DIR/razzpurohit_${STAMP}.sql.gz"

: "${DB_HOST:?Set DB_HOST}"
: "${DB_USER:?Set DB_USER}"
: "${DB_NAME:?Set DB_NAME}"
: "${DB_PASS:?Set DB_PASS}"

mysqldump --single-transaction --routines --triggers -h "$DB_HOST" -u "$DB_USER" -p"$DB_PASS" "$DB_NAME" | gzip > "$OUT_FILE"
# Retain last 14 days of backups
find "$BACKUP_DIR" -name "razzpurohit_*.sql.gz" -mtime +14 -delete
echo "Backup created: $OUT_FILE"
