# Pacotes Prontos para Netlify Drop — Horizon

Arraste **cada pasta individualmente** para [https://app.netlify.com/drop](https://app.netlify.com/drop) para gerar links separados de apresentação e testes:

| Pasta para arrastar | Frontend | Cabeçalho / Título | Backend conectado | Porta local |
| :--- | :--- | :--- | :--- | :--- |
| **`1-simples-java/`** | Landing + Login + Gerente + Vendedor (HTML/CSS/JS) | `Horizonte Veículos (Backend em Java)` | **Java 21** (`Source/backend/`) | `http://localhost:8085` |
| **`2-simples-php/`** | Landing + Login + Gerente + Vendedor (HTML/CSS/JS) | `Horizonte Veículos (Backend em PHP)` | **PHP 8** (`Source/backend-php/`) | `http://localhost:8086` |
| **`3-vitrine-java/`** | Vitrine Turbinada Vue 3 (`frontend-vitrine`) | `Horizonte Veículos` | **Java 21** (`Source/backend/`) | `http://localhost:8085` |

---

## Como subir os 2 backends simultaneamente (mesmo banco MySQL)

1. Confira `Source/.env` (copiado de `Source/.env.example`) com o banco e a sua `GEMINI_API_KEY`.
2. Na pasta `Source/`, dê duplo clique em **`rodar_tudo_windows.bat`** (ou abra 2 terminais):
   - **Java (`8085`):** `Source\rodar_windows.bat`
   - **PHP (`8086`):** `Source\rodar_php_windows.bat`
3. Como os dois leem o mesmo `Source/.env`, **qualquer veículo inserido no Painel do Gerente em Java aparece imediatamente no PHP (e vice-versa)**!

---

## Dicas para apresentação online (Netlify Drop + Vercel)

- **Testando do seu próprio PC no Netlify Drop:** os 2 backends já respondem com `Access-Control-Allow-Origin: *` e `Access-Control-Allow-Private-Network: true`, então os links `https://*.netlify.app` abertos no seu navegador acessam `http://localhost:8085` (Java) e `http://localhost:8086` (PHP) normalmente.
- **Se for abrir os links do Netlify Drop em outro computador/celular (via túnel HTTPS como Cloudflare Tunnel ou ngrok):** adicione `?api=https://url-do-tunel` no final da URL (ex.: `https://seu-link.netlify.app/?api=https://java-api.trycloudflare.com`).
- **Para subir no Vercel (`frontend-vitrine/`):**
  - Selecione `frontend-vitrine` como **Root Directory** no Vercel.
  - Adicione `GEMINI_API_KEY` nas **Environment Variables** do projeto no Vercel.
  - A função serverless `frontend-vitrine/api/ai/chat.js` responde automaticamente em `/api/ai/chat` sem expor a chave no navegador!
