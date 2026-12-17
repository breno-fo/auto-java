#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SIMPLES_SRC="$ROOT_DIR/frontend-simples"
SIMPLES_IMG="$SIMPLES_SRC/img"
VERSOES_DIR="$ROOT_DIR/versoes"
VITRINE_DIR="$ROOT_DIR/frontend-vitrine"

echo "[1/4] Garantindo imagens em frontend-simples/img..."
mkdir -p "$SIMPLES_IMG"
if [ -d "$ROOT_DIR/prototipo-slides/img" ]; then
  cp -f "$ROOT_DIR/prototipo-slides/img/"* "$SIMPLES_IMG/" 2>/dev/null || true
fi
for img in cat-carro.jpg cat-moto.jpg cat-utilitario.jpg; do
  if [ -f "$VITRINE_DIR/public/images/$img" ]; then
    cp -f "$VITRINE_DIR/public/images/$img" "$SIMPLES_IMG/"
  fi
done

echo "[2/4] Gerando versoes/1-simples-java..."
rm -rf "$VERSOES_DIR/1-simples-java"
mkdir -p "$VERSOES_DIR"
cp -r "$SIMPLES_SRC" "$VERSOES_DIR/1-simples-java"

echo "[3/4] Gerando versoes/2-simples-php..."
rm -rf "$VERSOES_DIR/2-simples-php"
cp -r "$SIMPLES_SRC" "$VERSOES_DIR/2-simples-php"

for html in "$VERSOES_DIR/2-simples-php/"*.html; do
  sed -i 's/(Backend em Java)/(Backend em PHP)/g; s/>Backend em Java</>Backend em PHP</g' "$html"
done

cat > "$VERSOES_DIR/2-simples-php/js/config.js" <<'EOF'
// Configuracao do backend desta versao do frontend simples.
// Pode ser sobrescrito temporariamente via ?api=https://sua-url na barra de endereco.
window.HORIZON_CONFIG = {
  backendTag: 'php',
  backendLabel: 'Backend em PHP',
  apiUrl: 'http://localhost:8086',
};
EOF

echo "[4/4] Compilando e copiando versoes/3-vitrine-java..."
cd "$VITRINE_DIR"
if [ ! -d "node_modules" ]; then
  npm install
fi
npm run build

rm -rf "$VERSOES_DIR/3-vitrine-java"
cp -r "$VITRINE_DIR/dist" "$VERSOES_DIR/3-vitrine-java"

echo "Pronto! Versoes atualizadas em: $VERSOES_DIR"
