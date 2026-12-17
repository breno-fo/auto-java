#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/backend-php"

export AUTOJAVA_PHP_PORT="${AUTOJAVA_PHP_PORT:-8086}"
export AUTOJAVA_ALLOWED_ORIGIN="${AUTOJAVA_ALLOWED_ORIGIN:-*}"

echo "Subindo API PHP em http://localhost:${AUTOJAVA_PHP_PORT} ..."
exec php -S "0.0.0.0:${AUTOJAVA_PHP_PORT}" -t public public/index.php
