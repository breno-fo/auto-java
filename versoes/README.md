# Versões Separadas para Apresentação Local — Horizon

Cada pasta abaixo é autocontida e corresponde a uma das **3 páginas** para rodar uma de cada vez localmente (especialmente no **Linux**):

| Opção | Pasta | Cabeçalho / Título | Backend | Porta API | Porta Front |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | `versoes/1-simples-java/` | `Horizonte Veículos (Backend em Java)` | **Java 21** (`Source/backend/`) | `8085` | `5175` |
| **2** | `versoes/2-simples-php/` | `Horizonte Veículos (Backend em PHP)` | **PHP 8+** (`Source/backend-php/`) | `8086` | `5176` |
| **3** | `versoes/3-vitrine-java/` *(ou `frontend-vitrine/`)* | `Horizonte Veículos` (Vitrine Bonita Vue 3) | **Java 21** (`Source/backend/`) | `8085` | `5174` |

## Como rodar no Linux (1 comando por página)

Na raiz do projeto:

```bash
chmod +x rodar_versao_linux.sh Source/rodar_linux.sh Source/rodar_php_linux.sh scripts/preparar_versoes.sh

./rodar_versao_linux.sh 1   # Página 1: Frontend Simples (Backend em Java)
./rodar_versao_linux.sh 2   # Página 2: Frontend Simples (Backend em PHP)
./rodar_versao_linux.sh 3   # Página 3: Frontend Bonito (Backend em Java)
```

Pressione `Ctrl+C` para encerrar a página atual antes de abrir a próxima (ou abra em terminais diferentes, pois cada uma usa sua própria porta de frontend e portas dedicadas `8085` para Java e `8086` para PHP).
