#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

mkdir -p backend/out
echo "[1/2] Compilando backend Java..."
javac -encoding UTF-8 -d backend/out $(find backend/src -name "*.java")

export AUTOJAVA_PORT="${AUTOJAVA_PORT:-8085}"
export AUTOJAVA_DB_URL="${AUTOJAVA_DB_URL:-jdbc:mysql://localhost:3306/conserc_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Sao_Paulo}"
export AUTOJAVA_DB_USER="${AUTOJAVA_DB_USER:-root}"
export AUTOJAVA_DB_PASS="${AUTOJAVA_DB_PASS:-}"

echo "[2/2] Subindo ApiServer em http://localhost:${AUTOJAVA_PORT} ..."
exec java -cp "backend/out:lib/mysql-connector-j-9.1.0.jar" autojava.ApiServer
