# Documentação & Contexto Completo — Projeto Horizon (Horizonte Veículos)

> **Para o novo chat / agente:** Leia este documento antes de qualquer ação. Ele consolida toda a arquitetura, decisões de negócio, design system, integração com banco de dados e IA, scripts de execução, estado do Git e o que já foi concluído versus o que falta implementar.

---

## 1. Identidade, Escopo e Objetivos Acadêmicos
- **Nome oficial do projeto e da concessionária:** **Horizon — Horizonte Veículos** (antigo `Auto Java`).
- **Grupo / Contexto (EETEPA / IEEP — Belém, PA):**
  1. **Disciplina de POO:** Sistema completo de gerenciamento de concessionária implementado primeiro em **Java 21 puro** (sem frameworks externos), aplicando herança, polimorfismo e encapsulamento (`Funcionario` → `Gerente` / `Vendedor`; `Veiculo` por categoria), com espelho em **PHP 8.3** (`Source/backend-php/`) e futura reescrita em **Python**.
  2. **Disciplina de Banco de Dados + IA:** Modelagem relacional em **MySQL / MariaDB** + Assistente Virtual com **Google AI Studio (Gemini API)** utilizando **System Instructions**, **RAG leve em tempo real** e proteção **LGPD / anti-Prompt Injection**.
  3. **Frontend:** **Vue.js 3** (Vite), separado em duas aplicações independentes:
     - **Vitrine Pública do Cliente (`frontend-vitrine/`, porta `5174`)** — **CONCLUÍDA** (Parte 1).
     - **Portal Interno (`frontend/`, porta `5173`)** — **PRÓXIMO PASSO** (Parte 2: Login + Dashboards de Gerente e Vendedor).

---

## 2. Estrutura Atual de Pastas (`PROJETOS\Horizon`)
```text
Horizon/
├── assets/
│   ├── icons/ (horizonte-logo.svg, horizonte-logo.png)
│   └── images/ (horizonte-banner.svg, horizonte-banner.png)
├── frontend/                         # Portal Interno Vue 3 (Login, Gerente, Vendedor) — porta 5173
├── frontend-simples/                 # Fonte HTML + CSS + JS puro (gera versões Java e PHP do Netlify Drop)
├── frontend-vitrine/                 # Vitrine Pública Turbinada Horizonte Veículos — porta 5174 (+ Vercel api/)
├── netlify-drop/                     # 3 pastas prontas para arrastar no Netlify Drop:
│   ├── 1-simples-java/               # Vitrine Simples + Portal (Backend em Java :8085)
│   ├── 2-simples-php/                # Vitrine Simples + Portal (Backend em PHP :8086)
│   └── 3-vitrine-java/               # Build estático da Vitrine Turbinada (Backend em Java :8085)
│   ├── public/
│   │   ├── assets/                   # Cópias da logo e banner oficiais + favicon.svg
│   │   └── images/                   # cat-carro.jpg, cat-moto.jpg, cat-utilitario.jpg, hero-showroom.jpg
│   ├── src/
│   │   ├── App.vue                   # Catálogo, filtros, comparador, seções Experiência/Visita/Footer
│   │   ├── main.js
│   │   ├── styles/showroom.css       # Paleta Claro/Escuro (azul suave) + animações scroll reveal
│   │   ├── services/showroomApi.js   # Chamadas /api/public/veiculos e /api/ai/chat
│   │   ├── utils/formatters.js       # Moeda, km, WhatsApp, simulador de parcelas
│   │   └── components/
│   │       ├── NavbarHeader.vue      # Barra fixa, menu mobile dark/light, botão Sol <-> Lua
│   │       ├── HeroShowroom.vue      # Monumento HORIZONTE, dock de busca, KPIs
│   │       ├── HorizonDesertScene.vue# Cenário Monument Valley / Rota 163, órbita Sol<->Lua, faróis + faixas retrorrefletivas
│   │       ├── HorizonteLogo.vue     # Logo H adaptativa (platina + aura celeste + reflexo cromado no modo escuro)
│   │       ├── CategoryShowcase.vue  # 01 · Nossas Linhas (Carros, Motos, Utilitários)
│   │       ├── BrandMarquee.vue      # Faixa de marcas
│   │       ├── VehicleCard.vue       # Card de veículo com spotlight e botão + Comparar
│   │       ├── VehicleDetailModal.vue# Modal com specs, nota LGPD e simulador de financiamento
│   │       ├── CompareModal.vue      # Comparativo lado a lado (até 3 veículos)
│   │       ├── AiSpotlightSection.vue# 04 · Seção Consultor Virtual IA com prompts prontos
│   │       └── AiChatDrawer.vue      # Drawer flutuante do Consultor IA (POST /api/ai/chat)
│   └── vite.config.js                # Proxy /api -> http://localhost:8085
├── scripts/
│   ├── gravar_trailer_mobile.py      # Gera trailer 9:16 (1080x1920) via Playwright CDP + FFmpeg
│   └── gravar_trailer_desktop.py     # Gera trailer 16:9 (1920x1080) via Playwright CDP + FFmpeg
├── Source/
│   ├── backend/
│   │   ├── src/autojava/
│   │   │   ├── ApiServer.java        # Servidor HTTP Java 21 (porta 8085)
│   │   │   ├── dao/AutoJavaDao.java  # JDBC + queries SQL + modo memória fallback
│   │   │   ├── model/                # Funcionario, Gerente, Vendedor, Veiculo, etc.
│   │   │   └── service/GeminiService.java # Integração Gemini API + System Prompt + RAG
│   │   └── out/                      # Bytecode compilado (.class, ignorado no Git)
│   ├── backend-php/                  # Espelho em PHP 8.3 + .env.example
│   ├── jdk-27/                       # JDK 27 local no Windows (ignorado no Git)
│   ├── lib/mysql-connector-j-9.1.0.jar # Driver JDBC (versionado no Git para Windows e Linux)
│   ├── conserc_db.sql                # Schema + seeds do banco
│   ├── rodar_windows.bat             # Compila e sobe ApiServer no Windows (suporta espaços no caminho)
│   └── rodar_linux.sh                # Compila e sobe ApiServer no Linux (LF, +x)
├── COMO_COMPILAR_E_RODAR.txt         # Guia completo: Windows 10 (escola), Windows local e Linux
├── CONTEXTO_HORIZON.md               # Este arquivo de documentação e handoff
├── README.md
├── horizonte_veiculos_trailer_mobile.mp4
└── horizonte_veiculos_trailer_desktop.mp4
```

---

## 3. Banco de Dados (`MySQL / MariaDB`)
- **Estrutura relacional (5 tabelas):**
  - `veiculos` (`id`, `marca`, `modelo`, `categoria`, `ano`, `numero_de_serie`, `potencia`, `valor`, `km`, `status`, `condicao`, `is_actived`)
  - `funcionarios` (`id`, `nome`, `usuario`, `email`, `senha`, `funcao`, `is_actived`, `dt_admissao`, `dt_demissao`)
  - `clientes` (`id`, `nome`, `email`, `cpf`, `numero`, `situacao`, `descricao`, `endereco`)
  - `vendas` (`id`, `dt_venda`, `valor_total`, `forma_pagamento`, `funcionarios_id`, `cliente_id`, `veiculos_id`)
  - `historico_atendimento` (`id`, `funcionarios_id`, `cliente_id`, `dt_atend`)
- **Ambiente local do usuário:**
  - MariaDB rodando na porta `3306` com banco `conserc_db_v2`, usuário `root` e senha vazia `""` (com 2 funcionários seed: `gerente`/`1234` e `vendedor`/`1234`, e 12 veículos seed).
  - **Atenção MariaDB:** scripts gerados no MySQL Workbench 8 podem conter `VISIBLE` em índices; o MariaDB rejeita essa palavra-chave (remover `VISIBLE` se necessário).
- **Regras de negócio já definidas pelo usuário:**
  - Login interno usa **usuário + senha** (não e-mail).
  - Gerente **não** pode excluir veículo já vendido.
  - Perfil "dono" foi removido do sistema (apenas `gerente` e `vendedor` no painel interno + vitrine pública para clientes).

---

## 4. Backend Java 21 (`ApiServer` — Porta `8085`) e Integração com IA
- **`ApiServer.java`:**
  - Expõe rotas REST, incluindo `/api/public/veiculos` (oculta chassi) e `/api/ai/chat` (`handleAiChat`).
  - Em `/api/ai/chat`: lê o header `Authorization: Bearer ...` via `TokenService.verifyToken(...)`:
    - Sem token válido → perfil **`cliente`** (vê apenas veículos ativos e `disponivel`, sem chassi e sem dados de outros clientes).
    - Token de **`vendedor`** → vê veículos + taxa de documentação estimada (`v.calcularTaxaDocumentacao()`).
    - Token de **`gerente`** → recebe também `ManagerialSummary` (total em pátio, reservados, vendidos, quantidade e volume de vendas, total de clientes e lista com nomes/cargos dos funcionários ativos, **sem senhas**).
- **`GeminiService.java` (Google AI Studio / Gemini API):**
  - Lê `GEMINI_API_KEY` (variável de ambiente — **nunca subir chave no Git**) e opcionalmente `GEMINI_MODEL`.
  - Se não houver chave, responde via `respostaFallbackLocal(...)`.
  - Cadeia automática de fallback de modelos: `gemini-flash-lite-latest` → `gemini-2.5-flash` → `gemini-2.5-flash-lite` → `gemini-2.0-flash`.
  - Parâmetros: `temperature: 0.4`, `maxOutputTokens: 2048` (para evitar corte por *thinking tokens*).
  - **RAG leve:** `montarContextoEstoque(perfil, veiculos, resumo)` formata os registros atuais vindos de `AutoJavaDao.listarVeiculos()` em texto e `montarSystemPrompt(...)` anexa abaixo de `DADOS ATUAIS DA CONCESSIONÁRIA (MYSQL):`.
  - **Melhorias recentes aplicadas em `GeminiService.java` e `AiChatDrawer.vue` (ainda pendentes de recompilação e teste ao vivo):**
    - `lerConfig("GEMINI_API_KEY")` agora também lê automaticamente de `Source/.env` (ou `backend-php/.env`) além de `System.getenv(...)`, facilitando rodar pelo `rodar_windows.bat`.
    - `montarSystemPrompt(...)` agora instrui o Gemini a responder saudações (`oi`, `olá`, `bom dia`) naturalmente apresentando o estoque do dia e a orientar assuntos fora da concessionária com 2 exemplos concretos do estoque real (preservando a regra do usuário: `"É o Cloude."`).
    - `respostaFallbackLocal(...)` (Java) e `respostaFallbackClient(...)` (`AiChatDrawer.vue`) foram ampliados para responder saudações, buscas por marca/modelo/ano, carros, motos, utilitários, `0 km`, seminovos, menor preço e orientar perguntas desconhecidas citando modelos reais do banco (acabando com a resposta estática anterior).

---

## 5. Vitrine Pública — Parte 1 (`frontend-vitrine/`, Porta `5174`) [CONCLUÍDA]
- **Identidade visual oficial:** Deep Navy `#0F2744`, Horizon Amber `#F59E0B`, Rising Sun `#FBBF24`.
- **Tema Claro + Tema Escuro (Azul Suave):**
  - Tema escuro em azul crepúsculo suave (`--bg: #11223b`, `--bg-surface: #193052`, `--bg-elevated: #1f3961` — **nunca preto chapado**).
  - Botão **Sol ↔ Lua** na navbar (entre `Visita` e `(91) 99999-8888`), persistido em `localStorage` (`horizonte_theme`).
  - Ao alternar, a roda celeste gira 180°: o Sol desce em arco enquanto a Lua com crateras sobe pelo lado oposto; surgem estrelas, o deserto escurece em azul suave, o `H` da logo ganha acabamento branco-platina + aura celeste + reflexo cromado, e os carros acendem faróis LED/lanternas iluminando as faixas **estáticas** da rodovia via máscara retrorrefletiva (`#headlightRetroMask`).
- **Arquitetura do cenário (`HorizonDesertScene.vue`):**
  - Todo o terreno (deserto, cactos, pedras com sombras direcionais, placa `ROTA HV` e rodovia) fica travado no mesmo grupo `.grounded-world` — **nunca aplicar parallax horizontal no mouse** (bug já corrigido anteriormente).
  - Parallax vertical apenas no scroll para céu, nuvens, astros e montanhas (mesa central eclipsando o sol ao rolar) + crista curva no rodapé do Hero fazendo transição contínua para `CategoryShowcase.vue`.
- **Restrições obrigatórias na vitrine do cliente:**
  - **Nunca** exibir menções a `MySQL`, `Belém/PA` ou `Showroom Digital` na interface pública.

---

## 6. Divisão para Apresentação, Netlify Drop e Vercel (`v2-frontend-test`)
- **Dois backends simultâneos compartilhando o mesmo MySQL (`Source/.env`):**
  - **Java 21** na porta **`8085`** (`Source/rodar_windows.bat` / `EnvConfig.java` + `ApiServer.java` + `GeminiService.java`).
  - **PHP 8.2+** na porta **`8086`** (`Source/rodar_php_windows.bat` / `Source/rodar_php_linux.sh` + `GeminiService.php` espelhado 100% com o Java).
  - Para iniciar os dois juntos no Windows: `Source\rodar_tudo_windows.bat`.
  - CORS liberado com `Access-Control-Allow-Origin: *` e `Access-Control-Allow-Private-Network: true`, permitindo que sites HTTPS do **Netlify Drop** e **Vercel** acessem os backends locais durante testes/apresentação.
- **Três pacotes em `netlify-drop/` (gerados via `scripts/preparar_netlify_drop.ps1`):**
  1. `netlify-drop/1-simples-java/` — Frontend simples HTML/CSS/JS com **`(Backend em Java)`** no `<title>` e no cabeçalho, conectado em `http://localhost:8085`.
  2. `netlify-drop/2-simples-php/` — Frontend simples HTML/CSS/JS com **`(Backend em PHP)`** no `<title>` e no cabeçalho, conectado em `http://localhost:8086`.
  3. `netlify-drop/3-vitrine-java/` — Build estático da vitrine bonita (`frontend-vitrine/`), conectada em `http://localhost:8085` (ou Vercel Serverless `/api/ai/chat` quando hospedada no Vercel com `GEMINI_API_KEY`).
- **Regras do ambiente Windows 10/11 do usuário:**
  - PowerShell 5.1 bloqueia `npm.ps1` → usar sempre **`npm.cmd`** e separador **`;`** (não `&&`).
  - JDK local fica em `Source\jdk-27\bin\javac.exe` e `java.exe`; PHP local em `C:\Program Files\XAMPP\php\php.exe`.
  - Sempre responder em **Português do Brasil**, de forma clara e com links `file:///`.

### Próxima Etapa — Parte 2 (`frontend/`, Porta `5173`)
- Revitalizar o **Portal Interno** mantendo a mesma identidade oficial **Horizonte Veículos**:
  1. **Tela de Login** (primeira tela: usuário + senha).
  2. **Dashboard do Gerente** e **Dashboard do Vendedor** (segunda tela após login, conforme perfil retornado pela API Java).
