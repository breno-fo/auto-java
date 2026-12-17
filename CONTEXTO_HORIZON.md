# Contexto Completo do Projeto — Horizon (Horizonte Veículos)

> **Para o próximo agente:** Leia este arquivo antes de começar. Ele resume todas as decisões, a arquitetura atual, o histórico recente e os próximos passos definidos pelo usuário (Breno), agora migrando o desenvolvimento para um **notebook Linux**.

---

## 1. Visão Geral do Projeto
- **Nome definitivo do projeto e da concessionária:** **Horizon / Horizonte Veículos** (anteriormente `Auto Java`).
- **Contexto acadêmico (EETEPA / IEEP, Belém - PA):**
  - **Trabalho 1 (POO):** Backend em **Java 21 puro** (sem frameworks externos) + versão espelho em **PHP 8.3** (e futuramente Python).
  - **Trabalho 2 (Banco de Dados + IA):** Modelagem relacional em **MySQL / MariaDB** + Assistente Virtual com **Google AI Studio (Gemini API)** usando **System Instructions** + **RAG leve** consultando o banco em tempo real.
  - **Frontend:** **Vue.js 3** (Vite).
- **Repositório GitHub:** `https://github.com/breno-fo/Horizon.git`
- **Branch ativa:** `v2-frontend-test` (não alterar `main` sem autorização).

---

## 2. Estrutura de Pastas (`Horizon/`)
- `Source/backend/` — API REST Java 21 (`ApiServer.java`, `AutoJavaDao.java`, `GeminiService.java`, modelos POO `Funcionario`, `Gerente`, `Vendedor`, `Veiculo`, etc.).
- `Source/backend-php/` — Espelho em PHP 8.3.
- `Source/lib/mysql-connector-j-9.1.0.jar` — Driver JDBC MySQL/MariaDB.
- `Source/conserc_db.sql` — Script oficial do banco (MariaDB rejeita a palavra-chave `VISIBLE` em índices; o script já deve estar compatível). No Windows local anterior usava-se `conserc_db_v2`, porta `3306`, usuário `root`, senha vazia `""`; no Linux padrão o script usa `conserc_db`.
- `Source/rodar_linux.sh` e `Source/rodar_windows.bat` — Scripts prontos para compilar e subir o `ApiServer` na porta `8085`.
- `frontend-vitrine/` — **Parte 1 (CONCLUÍDA)** — Landing page pública da **Horizonte Veículos** (porta `5174`, proxy `/api` → `http://localhost:8085`).
- `frontend/` — **Parte 2 (PRÓXIMO PASSO)** — Portal interno (**Login → Gerente / Vendedor**, porta `5173`).
- `assets/` — Logo oficial (`horizonte-logo.svg`, `.png`) e banner (`horizonte-banner.svg`, `.png`). Paleta oficial: Deep Navy `#0F2744`, Horizon Amber `#F59E0B`, Rising Sun `#FBBF24`, Sky Accent `#38BDF8`.
- `scripts/` e `horizonte_veiculos_trailer_mobile.mp4` / `horizonte_veiculos_trailer_desktop.mp4` — Trailers em 9:16 e 16:9 gerados via Python + Playwright + FFmpeg.
- `COMO_COMPILAR_E_RODAR.txt` — Guia passo a passo detalhado para **Linux**, Windows 10 (escola) e Windows local.

---

## 3. O que já foi concluído e aprovado (Parte 1 — Vitrine Pública)
A landing page em `frontend-vitrine/` (porta `5174`) está finalizada e validada (`vite build` sem erros):
- **Tema Claro + Tema Escuro em azul crepúsculo suave** (`#11223b` / `#193052`, nunca preto chapado), alternado por botão **Sol ↔ Lua** na navbar com giro orbital Sol/Lua no cenário do deserto (`HorizonDesertScene.vue`), estrelas, faróis LED nos carros à noite e logo `H` (`HorizonteLogo.vue`) com aura luminosa no modo escuro.
- **Logo no rodapé com contraste corrigido:** variáveis `--footer-logo-bg` e `--footer-logo-border` em `showroom.css` dão fundo azul-crepúsculo (`#162e52`) e borda celeste no tema escuro para a logo `H` branca se destacar.
- **Hero Hub unificado e clean (`HeroShowroom.vue`):** busca rápida, botões `Explorar Estoque` e `Consultor IA`, atalhos de categoria (`Carros`, `Motos`, `Utilitários 4x4`) e os 4 indicadores integrados em um único card de vidro fosco.
- **Catálogo e interação:** conectado ao `ApiServer` (`/api/public/veiculos`), filtros por categoria/marca/condição/preço, comparador de até 3 veículos (`CompareModal.vue`), modal de detalhes com simulador de parcelas (`VehicleDetailModal.vue`).
- **Ícones dedicados:**
  - `WhatsAppIcon.vue` — substituiu a palavra "WhatsApp" diretamente pela logo oficial do WhatsApp nos botões (`NavbarHeader.vue`, `VehicleCard.vue`, `CompareModal.vue`, `VehicleDetailModal.vue`, `App.vue`).
  - `AiRobotIcon.vue` — mascote robô (**R5-E ajustado**: cabeça `#0F2744` com borda degradê `#38BDF8 → #F59E0B`, visor com reflexo de vidro, olhos LED celestes e estrela Gemini única centralizada no topo) aplicado no chat (`AiChatDrawer.vue`) e nos botões da IA.
- **Separação rigorosa Vitrine × Portal Interno:** todos os botões e links de "Área Interna" / "Portal Gerente & Vendedor" foram removidos da vitrine pública; o site do cliente é exclusivamente expositivo.
- **Decisões visuais mantidas:** sem índices numéricos (`01 ·`, `02 ·`, etc.) nos títulos de seção; não mencionar `MySQL`, `Belém/PA` nem `Showroom Digital` na vitrine pública do cliente.

---

## 4. Integração de IA (Google AI Studio / Gemini)
- `GeminiService.java` lê `GEMINI_API_KEY` da variável de ambiente (nunca salvar a chave no Git).
- `temperatura: 0.4`, `maxOutputTokens: 2048`, cadeia de modelos (`gemini-flash-lite-latest`, `gemini-2.5-flash`, `gemini-2.5-flash-lite`, `gemini-2.0-flash`).
- Caso o usuário tenha editado regras manualmente em `GeminiService.java`, sempre conferir `git diff` antes de sobrescrever.

---

## 5. Guia Rápido de Continuação no Notebook Linux
1. **Clonar na branch correta:**
   ```bash
   git clone -b v2-frontend-test https://github.com/breno-fo/Horizon.git
   cd Horizon
   ```
2. **Banco de dados (MariaDB/MySQL):**
   - Importar `Source/conserc_db.sql` no banco `conserc_db`.
   - Atenção em distros baseadas em Debian/Ubuntu: o usuário `root` costuma usar `auth_socket` por padrão; criar um usuário ou configurar senha/plugin para que o driver JDBC (`AUTOJAVA_DB_USER` / `AUTOJAVA_DB_PASS`) consiga conectar na porta `3306` (veja os comandos exatos em `COMO_COMPILAR_E_RODAR.txt`).
3. **Subir Backend Java (porta `8085`):**
   ```bash
   chmod +x Source/rodar_linux.sh
   export GEMINI_API_KEY="SUA_CHAVE_DO_GEMINI_AQUI"
   ./Source/rodar_linux.sh
   ```
4. **Subir Frontends (em terminais separados):**
   - No Linux usa-se `npm` normalmente (não precisa de `npm.cmd`).
   - Vitrine (`5174`): `cd frontend-vitrine && npm install && npm run dev`
   - Portal Interno (`5173`): `cd frontend && npm install && npm run dev`

---

## 6. Próximos Passos (Parte 2 — Portal Interno)
1. **Revitalizar o Portal Interno (`frontend/`, porta `5173`):**
   - **Tela de Login** (primeira tela, **usuário + senha**, sem e-mail no login, mantendo a identidade visual oficial da **Horizonte Veículos**).
   - **Dashboard do Gerente** e **Dashboard do Vendedor** (segunda tela após login, conforme perfil autenticado pelo `ApiServer`), alinhados visualmente à estética da **Horizonte Veículos**.
2. **Preferências do usuário:**
   - Responder sempre em **Português do Brasil**, de forma concisa, com links clicáveis `file:///`.
   - Fazer **commit de cada alteração** validada na branch `v2-frontend-test` (e `git push` quando solicitado).
