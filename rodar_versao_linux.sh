#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OPCAO="${1:-}"

if [ -z "$OPCAO" ]; then
  echo "========================================================"
  echo " HORIZONTE VEICULOS — ESCOLHA A PAGINA PARA RODAR (LINUX)"
  echo "========================================================"
  echo " 1) Frontend Simples (Backend em Java) -> :5175 + API :8085"
  echo " 2) Frontend Simples (Backend em PHP)  -> :5176 + API :8086"
  echo " 3) Frontend Bonito  (Backend em Java) -> :5174 + API :8085"
  echo "--------------------------------------------------------"
  read -r -p "Digite 1, 2 ou 3: " OPCAO
fi

if [ ! -f "$ROOT_DIR/Source/.env" ] && [ -f "$ROOT_DIR/Source/.env.example" ]; then
  echo "[Aviso] Source/.env nao encontrado. Copiando de Source/.env.example..."
  cp "$ROOT_DIR/Source/.env.example" "$ROOT_DIR/Source/.env"
  echo "        Confira usuario/senha do MariaDB e GEMINI_API_KEY em Source/.env se necessario."
fi

BACKEND_PID=""
cleanup() {
  if [ -n "$BACKEND_PID" ] && kill -0 "$BACKEND_PID" 2>/dev/null; then
    echo ""
    echo "Encerrando backend (PID $BACKEND_PID)..."
    kill "$BACKEND_PID" 2>/dev/null || true
  fi
}
trap cleanup EXIT INT TERM

serve_static() {
  local dir="$1"
  local port="$2"
  if command -v python3 >/dev/null 2>&1; then
    python3 -m http.server "$port" --directory "$dir"
  elif command -v php >/dev/null 2>&1; then
    php -S "127.0.0.1:${port}" -t "$dir"
  else
    echo "ERRO: Instale python3 ou php para servir os arquivos estaticos."
    exit 1
  fi
}

case "$OPCAO" in
  1)
    echo ">> Iniciando Pagina 1: Frontend Simples (Backend em Java)"
    "$ROOT_DIR/Source/rodar_linux.sh" &
    BACKEND_PID=$!
    sleep 2
    echo ">> Vitrine Java: http://localhost:5175/index.html"
    echo ">> Login Java:   http://localhost:5175/login.html"
    serve_static "$ROOT_DIR/versoes/1-simples-java" 5175
    ;;
  2)
    echo ">> Iniciando Pagina 2: Frontend Simples (Backend em PHP)"
    "$ROOT_DIR/Source/rodar_php_linux.sh" &
    BACKEND_PID=$!
    sleep 1
    echo ">> Vitrine PHP: http://localhost:5176/index.html"
    echo ">> Login PHP:   http://localhost:5176/login.html"
    serve_static "$ROOT_DIR/versoes/2-simples-php" 5176
    ;;
  3)
    echo ">> Iniciando Pagina 3: Frontend Bonito (Backend em Java)"
    "$ROOT_DIR/Source/rodar_linux.sh" &
    BACKEND_PID=$!
    sleep 2
    if command -v npm >/dev/null 2>&1; then
      cd "$ROOT_DIR/frontend-vitrine"
      if [ ! -d "node_modules" ]; then
        npm install
      fi
      echo ">> Vitrine Bonita (Vite dev): http://localhost:5174/"
      npm run dev
    else
      echo ">> Vitrine Bonita (build estatico): http://localhost:5174/"
      serve_static "$ROOT_DIR/versoes/3-vitrine-java" 5174
    fi
    ;;
  *)
    echo "Opcao invalida: '$OPCAO'. Use 1, 2 ou 3."
    exit 1
    ;;
esac
