# Auto Java — Backend em PHP 8.3 (POO + API REST)

Reconstrução completa do backend do sistema **Auto Java** em **PHP 8.3 puro com Programação Orientada a Objetos (POO)**, seguindo exatamente os mesmos pilares de POO, práticas de segurança e contrato JSON do backend original em Java 21 (`Source/backend/`).

> **Destaque Arquitetural:** Por manter o **mesmo contrato de API REST (JSON)**, tanto o **Frontend em Vue.js (`frontend/`)** quanto o **Banco de Dados MySQL (`Source/conserc_db.sql`)** funcionam sem alterar nenhuma linha de código ao alternar entre o backend Java e o backend PHP.

---

## 1. Estrutura de Pastas

```text
Source/backend-php/
├── README.md                          # Esta documentação
├── public/
│   └── index.php                      # Front Controller (CORS, JWT, RBAC e rotas REST)
└── src/
    ├── Autoloader.php                 # Autoloader PSR-4 leve em PHP puro
    ├── Config/
    │   └── DatabaseConfig.php         # Conexão PDO MySQL via variáveis de ambiente
    ├── Security/
    │   ├── PasswordHasher.php         # Hash BCrypt nativo + compatibilidade PBKDF2 (Java)
    │   └── TokenService.php           # Emissão e validação de JWT (HS256)
    ├── Model/
    │   ├── Funcionario.php            # Classe abstrata + Factory Method
    │   ├── Gerente.php                # Subclasse de Funcionario (permissões totais)
    │   ├── Vendedor.php               # Subclasse de Funcionario (permissões restritas)
    │   ├── Veiculo.php                # Classe abstrata + Factory Method
    │   ├── Carro.php                  # Subclasse de Veiculo
    │   ├── Moto.php                   # Subclasse de Veiculo
    │   └── Utilitario.php             # Subclasse de Veiculo
    └── Dao/
        └── AutoJavaDao.php            # Queries PDO PreparedStatement + Transações SQL
```

---

## 2. Pilares de POO Aplicados (Espelho Java ↔ PHP)

| Pilar de POO | Onde está aplicado no PHP | Equivalente no Java |
| :--- | :--- | :--- |
| **Abstração** | `abstract class Funcionario` e `abstract class Veiculo` | `Funcionario.java` e `Veiculo.java` |
| **Encapsulamento** | Propriedades `private readonly` + getters e `toArray()` | Campos `private final` + getters |
| **Herança** | `Gerente` / `Vendedor extends Funcionario`; `Carro` / `Moto` / `Utilitario extends Veiculo` | Mesma hierarquia em `autojava.model` |
| **Polimorfismo** | `podeAlterarEstoque()`, `podeExcluirVeiculo()`, `podeGerenciarEquipe()` e `calcularTaxaDocumentacao()` | Mesmos métodos sobrescritos (`@Override`) |
| **Factory Method** | `Funcionario::criarPorFuncao()` e `Veiculo::criarPorCategoria()` | `criarPorFuncao()` e `criarPorCategoria()` |

---

## 3. Boas Práticas de Segurança Implementadas

- **Proteção contra SQL Injection:** 100% das queries com entrada de usuário usam `PDO::prepare()` com `PDO::ATTR_EMULATE_PREPARES => false`.
- **Senhas seguras:** uso de `password_hash()` (BCrypt com salt automático) e `password_verify()`, com compatibilidade para hashes `PBKDF2` gerados pelo backend Java e comparação em tempo constante (`hash_equals()`).
- **Autenticação Stateless via JWT (HS256):** tokens assinados com `hash_hmac('sha256')` e expiração de 8 horas.
- **Autorização (RBAC) no servidor:** o cargo (`gerente` vs `vendedor`) é validado em cada rota protegida via polimorfismo (`$ator->podeExcluirVeiculo()`, `$ator->podeGerenciarEquipe()`), retornando `403 Forbidden` para tentativas indevidas.
- **Transações SQL atômicas:** reserva de veículo e fechamento de venda rodam dentro de `beginTransaction() / commit() / rollBack()`, impedindo que dois vendedores vendam ou reservem o mesmo veículo simultaneamente.
- **Credenciais fora do código:** banco e segredo JWT lidos via variáveis de ambiente (`AUTOJAVA_DB_*`, `AUTOJAVA_JWT_SECRET`).
- **CORS restrito:** libera apenas a origem configurada em `AUTOJAVA_ALLOWED_ORIGIN` (padrão `http://localhost:5173`).

---

## 4. Endpoints da API REST

| Método e Rota | Permissão | Descrição |
| :--- | :--- | :--- |
| `GET /api/health` | Público | Verifica se a API PHP está online |
| `POST /api/auth/login` | Público | Autentica usuário e retorna `{ token, usuario }` |
| `GET /api/veiculos` | Gerente e Vendedor | Lista veículos (com `categoria` e `taxa_documentacao`) |
| `POST /api/veiculos` | **Somente Gerente** | Cadastra novo veículo (valida chassi de 17 caracteres) |
| `PUT /api/veiculos/{id}` | **Somente Gerente** | Atualiza dados, categoria, preço ou status do veículo |
| `DELETE /api/veiculos/{id}` | **Somente Gerente** | Exclui veículo permanentemente (bloqueado se já vendido) |
| `POST /api/veiculos/{id}/reservar` | Gerente e Vendedor | Reserva veículo por 48h + registra na linha do tempo *(transação)* |
| `GET /api/clientes` | Gerente e Vendedor | Lista clientes da concessionária |
| `POST /api/clientes` | Gerente e Vendedor | Cadastra novo cliente |
| `GET /api/atendimentos` | Gerente e Vendedor | Lista linha do tempo de atendimentos |
| `POST /api/atendimentos` | Gerente e Vendedor | Registra nova anotação atribuída ao usuário do token JWT |
| `GET /api/vendas` | Gerente e Vendedor | Lista histórico de vendas |
| `POST /api/vendas` | Gerente e Vendedor | Registra venda + baixa no estoque + atualiza cliente *(transação)* |
| `GET /api/funcionarios` | **Somente Gerente** | Lista equipe da loja (nunca retorna senhas) |
| `POST /api/funcionarios` | **Somente Gerente** | Cadastra funcionário salvando senha com hash BCrypt |
| `PUT /api/funcionarios/{id}/status` | **Somente Gerente** | Ativa/desativa acesso do funcionário *(soft delete)* |

---

## 5. Como Rodar Localmente

### Pré-requisitos
- **PHP 8.2+** com extensões `pdo`, `pdo_mysql`, `json` e `openssl` habilitadas.
- **MySQL 8+** com o script `Source/conserc_db.sql` importado.

### Passo 1 — Subir o servidor PHP na porta `8085`
```bash
cd Source/backend-php
AUTOJAVA_DB_USER=root AUTOJAVA_DB_PASSWORD=root php -S localhost:8085 -t public public/index.php
```

> **Variáveis de ambiente opcionais:**
> - `AUTOJAVA_DB_HOST` (padrão: `127.0.0.1`)
> - `AUTOJAVA_DB_PORT` (padrão: `3306`)
> - `AUTOJAVA_DB_NAME` (padrão: `conserc_db`)
> - `AUTOJAVA_ALLOWED_ORIGIN` (padrão: `http://localhost:5173`)
> - `AUTOJAVA_JWT_SECRET` *(recomendado em produção: mínimo 32 caracteres)*

### Passo 2 — Testar se está no ar
```bash
curl http://localhost:8085/api/health
# Resposta esperada: {"status":"ok","service":"auto-java-api-php"}
```

### Passo 3 — Conectar o Frontend Vue.js
No diretório `frontend/`, garanta que o arquivo `.env` aponte para o servidor PHP:
```env
VITE_API_URL=http://localhost:8085
```
Em seguida, rode `npm run dev` dentro de `frontend/` e acesse `http://localhost:5173/login` com `gerente` / `1234` ou `vendedor` / `1234`.
