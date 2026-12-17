# Horizon — Horizonte Veículos

Sistema completo de gestão de concessionária desenvolvido com **Java 21 puro**, **PHP 8+**, **MySQL / MariaDB**, **Vue.js 3**, **HTML/CSS/JS puro** e **Google AI Studio (Gemini API)**.

---

## 1. Estrutura Separada das 3 Páginas (`versoes/`)

O projeto foi organizado para permitir apresentar e testar **as 3 páginas separadamente no Linux**, rodando uma de cada vez (com os dois backends compartilhando o **mesmo banco de dados**):

| Opção | Pasta | Cabeçalho / Título | Backend | Porta API | Porta Front |
| :---: | :--- | :--- | :--- | :---: | :---: |
| **1** | `versoes/1-simples-java/` | `Horizonte Veículos (Backend em Java)` | **Java 21** (`Source/backend/`) | `8085` | `5175` |
| **2** | `versoes/2-simples-php/` | `Horizonte Veículos (Backend em PHP)` | **PHP 8+** (`Source/backend-php/`) | `8086` | `5176` |
| **3** | `versoes/3-vitrine-java/` *(e `frontend-vitrine/`)* | `Horizonte Veículos` (Vitrine Turbinada) | **Java 21** (`Source/backend/`) | `8085` | `5174` |

### Outras pastas principais
- `frontend-simples/` — Código-fonte base em HTML + CSS + JS puro (gera `1-simples-java` e `2-simples-php` via `scripts/preparar_versoes.sh`).
- `frontend-vitrine/` — Landing page turbinada em Vue.js 3 (gera `3-vitrine-java` e inclui `api/ai/chat.js` para uso opcional futuro no Vercel).
- `frontend/` — Portal interno em Vue.js 3 (Login, Gerente e Vendedor, porta `5173`).
- `Source/backend/` e `Source/backend-php/` — Backends POO espelhados (ambos leem `Source/.env` e conversam com o mesmo MySQL).
- `Source/conserc_db.sql` — Script SQL completo com as 5 tabelas, 2 funcionários seed (`gerente`/`1234`, `vendedor`/`1234`) e 12 veículos iniciais.

---

## 2. Como Rodar Localmente no Linux (Passo a Passo)

### Passo 1 — Instalar dependências (Debian / KeeP-OS / Ubuntu / Mint)
```bash
sudo apt update
sudo apt install -y git openjdk-21-jdk php php-mysql php-mbstring php-curl mariadb-server python3 nodejs npm
```
*(Se no Debian 11 / KeeP-OS o `openjdk-21-jdk` ou `nodejs` recente não estiverem no `apt`, instale JDK 21 pela Adoptium e Node 20 via `nvm` — detalhes em [COMO_COMPILAR_E_RODAR.txt](COMO_COMPILAR_E_RODAR.txt).)*

### Passo 2 — Clonar na branch ativa e configurar o MariaDB
```bash
git clone -b v2-frontend-test https://github.com/breno-fo/horizon.git
cd horizon

sudo systemctl enable --now mariadb
sudo mysql -e "CREATE DATABASE IF NOT EXISTS conserc_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
sudo mysql conserc_db < Source/conserc_db.sql

# Criar usuário dedicado para Java (JDBC) e PHP (PDO) conectarem sem erro de auth_socket:
sudo mysql -e "CREATE USER IF NOT EXISTS 'horizon'@'localhost' IDENTIFIED BY 'horizon123';"
sudo mysql -e "GRANT ALL PRIVILEGES ON conserc_db.* TO 'horizon'@'localhost'; FLUSH PRIVILEGES;"
```

### Passo 3 — Configurar `Source/.env`
```bash
cp Source/.env.example Source/.env
```
Edite `Source/.env` com o usuário/senha do banco e sua `GEMINI_API_KEY`:
```ini
AUTOJAVA_PORT=8085
AUTOJAVA_PHP_PORT=8086
AUTOJAVA_DB_URL=jdbc:mysql://localhost:3306/conserc_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Sao_Paulo
AUTOJAVA_DB_USER=horizon
AUTOJAVA_DB_PASSWORD=horizon123
AUTOJAVA_ALLOWED_ORIGIN=*
GEMINI_API_KEY=SUA_CHAVE_DO_GOOGLE_AI_STUDIO
GEMINI_MODEL=gemini-2.5-flash
```

### Passo 4 — Rodar uma página por vez no Linux
```bash
chmod +x rodar_versao_linux.sh Source/rodar_linux.sh Source/rodar_php_linux.sh scripts/preparar_versoes.sh

./rodar_versao_linux.sh 1   # Página 1: Frontend Simples (Backend em Java) -> http://localhost:5175
./rodar_versao_linux.sh 2   # Página 2: Frontend Simples (Backend em PHP)  -> http://localhost:5176
./rodar_versao_linux.sh 3   # Página 3: Vitrine Turbinada (Backend em Java)-> http://localhost:5174
```
Pressione `Ctrl+C` para encerrar a página atual e iniciar a próxima.

---

## 3. Guia Passo a Passo para o Agente (Execução Direta no Linux)

> **Se você é um agente de IA lendo este repositório após o clone no GitHub, siga esta ordem exata:**

1. **Ler o contexto completo:** abra [`CONTEXTO_HORIZON.md`](CONTEXTO_HORIZON.md) e confirme que está na branch `v2-frontend-test` (`git branch --show-current`).
2. **Validar ambiente Linux:**
   ```bash
   java -version && javac -version && php -v && php -m | grep -E "pdo_mysql|mbstring|openssl" && python3 --version
   ```
3. **Garantir banco MariaDB ativo e populado:**
   - Verifique se `mariadb` está rodando (`systemctl is-active mariadb`).
   - Verifique se o banco `conserc_db` possui as 5 tabelas e os 12 veículos iniciais (`Source/conserc_db.sql`).
   - Garanta que `Source/.env` exista (a partir de `Source/.env.example`) com credenciais válidas que funcionem tanto no JDBC do Java quanto no PDO do PHP.
4. **Perguntar ao usuário a `GEMINI_API_KEY` (se ausente em `Source/.env`):**
   - Nunca invente ou salve chave no Git. Sem a chave, os dois backends já respondem via `respostaFallbackLocal` consultando o banco em tempo real.
5. **Testar as 3 páginas localmente uma de cada vez (ou os 2 backends simultaneamente):**
   - **Página 1 (Simples + Java):** `./rodar_versao_linux.sh 1` → testar `http://localhost:5175/index.html`, login `gerente`/`1234` em `/login.html`, inserir um carro de teste no Java e verificar no MySQL.
   - **Página 2 (Simples + PHP):** `./rodar_versao_linux.sh 2` → testar `http://localhost:5176/index.html`, confirmar que o carro inserido no Java aparece no PHP, logar em `/login.html`, inserir outro carro via PHP e testar o Consultor IA.
   - **Página 3 (Vitrine Bonita + Java):** `./rodar_versao_linux.sh 3` → testar `http://localhost:5174/` confirmando todos os veículos do banco e o Consultor IA com o mascote robô `R5-E`.
6. **Se alterar `frontend-simples/` ou `frontend-vitrine/`:**
   - Sempre rodar `./scripts/preparar_versoes.sh` para manter `versoes/1-simples-java`, `versoes/2-simples-php` e `versoes/3-vitrine-java` sincronizadas e fazer commit na branch `v2-frontend-test` (sem mexer na `main`).
