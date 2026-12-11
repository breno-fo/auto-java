# Auto Java — Documentação Completa do Projeto (`README_pedro.md`)

Sistema web completo de gestão para concessionária de **carros, motos e utilitários** (0 km e seminovos), construído com foco em **Programação Orientada a Objetos (POO)**, **Segurança**, **Arquitetura em Camadas** e **Inteligência Artificial (Google AI Studio / Gemini)**.

---

## 1. Visão Geral da Arquitetura

O projeto foi desenhado em **3 camadas desacopladas** comunicando-se via **API REST JSON**:

| Camada | Tecnologia | Pasta no Repositório |
| :--- | :--- | :--- |
| **Frontend Web (SPA + PWA)** | Vue 3 + Vite + Vue Router 4 + Pinia | `frontend/` |
| **Backend 1 (POO)** | Java 21 puro (`HttpServer`, `JDBC`, `HttpClient`) | `Source/backend/` |
| **Backend 2 (POO)** | PHP 8.3 puro (PSR-4, `PDO`, Front Controller) | `Source/backend-php/` |
| **Banco de Dados** | MySQL 8 (5 tabelas normalizadas + 12 veículos seed) | `Source/conserc_db.sql` |
| **Inteligência Artificial** | Google AI Studio (Gemini API + RAG + Auto-Fallback) | `GeminiService.java` / `GeminiService.php` |

> **Diferencial Arquitetural:** O mesmo Frontend Vue.js e o mesmo banco MySQL funcionam **sem alterar nenhuma linha** ao trocar o servidor da porta `8085` entre **Java 21** e **PHP 8.3**.

---

## 2. Funcionalidades Implementadas

### Vitrine Pública para Clientes (`/vitrine`)
- Catálogo público no tema **Dark Executive Automotivo** exibindo apenas veículos disponíveis (`GET /api/public/veiculos`), **ocultando o número de chassi** por segurança/privacidade.
- Filtros por categoria (**Todos | Carros | Motos | Utilitários**), condição (**0 km / Seminovos**) e busca por modelo/ano.
- Modal de detalhes e contato direto via **WhatsApp** (com mensagem pré-preenchida) e **Ligação (`tel:`)**.
- **Consultor Virtual de IA** conectado ao Google AI Studio com proteção LGPD.

### Painel do Vendedor (`/vendedor` — Mobile-First)
- Consulta rápida de estoque no pátio com filtro por categoria e disponibilidade.
- **Reserva rápida de 48h** com transação SQL (evita que dois vendedores prometam o mesmo veículo).
- Consulta/cadastro de clientes com **máscaras automáticas** e **validação real de CPF**, mais registro de atendimentos na linha do tempo.
- **Assistente de Pátio IA** dedicado ao vendedor.

### Painel do Gerente (`/gerente`)
- Visão geral com KPIs e **Gráfico de Desempenho por Vendedor**.
- Gestão completa de estoque (Carros, Motos e Utilitários), com validação de chassi (17 caracteres) e **exclusão irreversível com modal de confirmação** (bloqueada para veículos vendidos).
- Registro de vendas com **transação SQL atômica** (`commit`/`rollBack`) e **exportação CSV segura** (protegida contra *CSV Formula Injection*).
- Gestão da equipe (cadastro com senha criptografada e ativação/desativação preservando histórico).
- **Assistente de Gestão IA** com acesso aos indicadores reais (estoque, valor em pátio, vendas, clientes e funcionários ativos).

---

## 3. Segurança & Boas Práticas

- **Autenticação JWT (HS256)** com expiração de 8h e validação em tempo constante (`MessageDigest.isEqual` / `hash_equals`).
- **Hash de senhas:** `PBKDF2WithHmacSHA256` (Java) e `BCrypt` via `password_hash` (PHP, com compatibilidade cruzada).
- **RBAC por Polimorfismo no servidor:** `Gerente` e `Vendedor` herdam de `Funcionario`; tentativas não autorizadas retornam `HTTP 403 Forbidden`.
- **Anti-SQL Injection:** 100% `PreparedStatement` (JDBC e PDO com `EMULATE_PREPARES=false`).
- **Segredos protegidos:** `GEMINI_API_KEY` e credenciais do MySQL ficam apenas em variáveis de ambiente / `.env` (bloqueados no `.gitignore`).
- **Resiliência na IA:** cadeia automática de fallback de modelos (`gemini-flash-lite-latest`, `gemini-2.5-flash`, etc.) + auto-descoberta via `/v1beta/models`.

---

## 4. Como Rodar o Projeto Localmente

### 1) Banco de Dados MySQL
Importe o arquivo `Source/conserc_db.sql` no MySQL Workbench ou phpMyAdmin (cria o banco `conserc_db`, 2 funcionários iniciais e 12 veículos variados).

### 2) Backend (escolha PHP 8.3 **ou** Java 21 na porta `8085`)

**Opção A — PHP 8.3:**
1. Copie `Source/backend-php/.env.example` para `Source/backend-php/.env` e preencha `AUTOJAVA_DB_PASSWORD` e `GEMINI_API_KEY`.
2. Execute:
```bash
cd Source/backend-php
php -S localhost:8085 -t public public/index.php
```

**Opção B — Java 21:**
```bash
cd Source/backend
GEMINI_API_KEY="SUA_CHAVE" AUTOJAVA_PORT=8085 AUTOJAVA_DB_USER=root AUTOJAVA_DB_PASSWORD=root \
  java -cp "out:lib/mysql-connector-j-8.4.0.jar" autojava.ApiServer
```

### 3) Frontend Vue 3
1. Copie `frontend/.env.example` para `frontend/.env` com `VITE_API_URL=http://localhost:8085`.
2. Execute:
```bash
cd frontend
npm install
npm run dev
```
Acesse **`http://localhost:5173/vitrine`** (ou **`/login`** com `gerente` / `1234` ou `vendedor` / `1234`).
