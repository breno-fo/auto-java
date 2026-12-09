# Auto Java — Sistema de Gestão para Concessionária de Veículos

> **Status do Projeto:** Protótipo do **Dashboard do Gerente** em Vue.js criado com dados mockados alinhados ao DER MySQL (`frontend/`). Próximos passos: Dashboard do Vendedor e Backend em Java Puro.

## 1. Visão Geral

O **Auto Java** é um sistema de gerenciamento para concessionárias de veículos concebido como projeto integrador de duas disciplinas/atividades da escola técnica:

1. **Programação Orientada a Objetos (POO):** Construção de um sistema completo aplicando os pilares de Orientação a Objetos (abstração, encapsulamento, herança e polimorfismo) inicialmente em **Java**, com posterior reconstrução do backend em uma **segunda linguagem** (Python, PHP ou JavaScript).
2. **Banco de Dados e Inteligência Artificial:** Modelagem e implementação de banco de dados relacional em **MySQL** aliada à criação de agente(s)/chatbot(s) com RAG ou base de conhecimento contextualizada utilizando o **Google AI Studio**.

A proposta de negócio simula um software comercializável (B2B) para uma concessionária gerenciar sua operação diária, mantendo contratos bem definidos entre banco de dados, backend e frontend para evitar retrabalho entre a equipe.

---

## 2. Escopo Funcional Preliminar

### O que está dentro do escopo inicial (MVP)
- **Gestão de Veículos:** Cadastro, consulta, atualização e controle de disponibilidade do estoque de veículos.
- **Gestão de Funcionários:** Cadastro e gerenciamento da equipe da concessionária (ex.: vendedores, gerentes/administradores).
- **Gestão de Clientes:** Cadastro e histórico básico dos clientes atendidos pela concessionária.
- **Gestão de Vendas:** Registro e acompanhamento das vendas realizadas (vinculando veículo, cliente e funcionário responsável).

### O que está fora do escopo neste primeiro momento
- **Controle de Pagamentos / Financeiro Detalhado:** Gateways de pagamento, parcelamento financeiro complexo, fluxo de caixa e emissão fiscal **não** serão implementados nesta primeira fase.

### Módulo de Inteligência Artificial (Fase de Maturidade)
Quando o núcleo do sistema estiver estruturado e funcional, será integrado o uso de IA via **Google AI Studio**:
- **Assistente Interno (Confirmado):** Chatbot voltado ao **funcionário da concessionária** para tirar dúvidas operacionais sobre o uso do sistema, processos e consulta contextual.
- **Assistente Externo (Condicional):** Caso o sistema inclua vitrine pública ou painel do cliente, um chatbot voltado ao **cliente final** para auxiliar na navegação, dúvidas sobre veículos e atendimento inicial (podendo haver dois agentes distintos, um para cada público).

---

## 3. Arquitetura e Stack Tecnológica

| Camada | Tecnologia | Papel no Projeto |
| :--- | :--- | :--- |
| **Backend (1ª Entrega)** | **Java** | Implementação principal aplicando fortemente POO (herança, polimorfismo, encapsulamento, abstração). |
| **Backend (2ª Entrega)** | **Python, PHP ou JavaScript** *(a definir)* | Reconstrução do mesmo backend resolvendo o mesmo problema em outra linguagem, reaproveitando o banco e o frontend via contrato de API. |
| **Frontend** | **Vue.js** | Interface web reativa consumindo o backend. |
| **Banco de Dados** | **MySQL** | Modelagem conceitual/lógica/física e persistência relacional dos dados. |
| **Inteligência Artificial** | **Google AI Studio (Gemini)** | Construção de chatbot(s) / RAG alimentados com o contexto e regras do sistema. |

> **Nota Arquitetural Importante:** Manter uma API REST padronizada (JSON) entre o Vue.js e o backend em Java permitirá que, na etapa de reconstrução do backend em Python/PHP/JS, o **mesmo frontend Vue.js e o mesmo banco MySQL** continuem funcionando sem necessidade de reescrita.

---

## 4. Equipe e Metodologia de Trabalho

O projeto é desenvolvido por um **grupo de 3 integrantes**, organizados inicialmente em frentes paralelas (*bottom-up* coordenado):

1. **Responsável pelo Backend:** Arquitetura POO em Java (e futura migração para a 2ª linguagem) + endpoints da API.
2. **Responsável pelo Frontend:** Telas, componentes e fluxos de usuário em Vue.js.
3. **Responsável pelo Banco de Dados:** Modelagem MER/DER, scripts SQL e estruturação no MySQL.

*(Na etapa de maturidade do sistema, a equipe converge para alimentar e integrar o agente de IA no Google AI Studio.)*

### Fluxo Planejado de Execução
1. **Entrevista de Requisitos (Simulação de Cliente):** Conversa com um agente assumindo o papel de *Dono de Concessionária* para levantar necessidades reais do negócio antes de codificar.
2. **Congelamento do Escopo e Contratos:** Alinhamento do que entra/não entra no MVP, entidades do banco, classes POO e rotas da API — garantindo que Frontend, Backend e Banco falem exatamente a mesma língua.
3. **Desenvolvimento Paralelo do Core:** Construção coordenada de MySQL + Java + Vue.js.
4. **Integração de IA (Google AI Studio):** Criação e integração do(s) chatbot(s) com o sistema maduro.
5. **Portabilidade do Backend:** Reconstrução do backend na segunda linguagem escolhida.

---

## 5. Decisões e Pontos em Aberto

Estes pontos estão sendo respondidos durante o levantamento de requisitos e alinhamento do grupo antes do início do código:

- [x] **Público do Sistema:** O sistema será **exclusivamente interno** nesta primeira entrega (MVP), voltado à equipe da concessionária (uso em computador na recepção/escritório e pelo **celular** dos vendedores no pátio). Uma página/vitrine pública para o cliente final poderá ser construída em uma etapa futura, após o núcleo interno estar validado.
- [x] **Escopo dos Chatbots (MVP):** Como não haverá página pública inicial, o foco inicial na fase de IA será o **Assistente Interno** para os funcionários. O assistente externo permanece condicional à futura vitrine do cliente.
- [ ] **Regras de Domínio para POO:**
  - [ ] Quais categorias de veículos a concessionária trabalha (ex.: Carro, Moto, Caminhonete/Utilitário — candidatos diretos para *Herança* e *Polimorfismo*) e o que muda no cadastro de cada uma?
  - [x] Trabalha apenas com novos, seminovos ou ambos? *(Definido: **ambos** — 0 km e seminovos.)*
  - [x] Quais perfis de funcionários existirão no sistema e o que cada um pode fazer? *(Definido: **apenas Gerente e Vendedor**; perfil "Dono" removido do escopo para agilizar a entrega.)*
  - [x] Como funciona o agrupamento de estoque? *(Definido: o banco armazena cada unidade física pelo `numero_de_serie` único, e o backend/frontend contabilizam veículos agrupados por **modelo + ano** para consulta rápida.)*
- [x] **Stack Técnica Complementar:**
  - [x] O backend Java utilizará framework web ou bibliotecas? *(Definido: **Java** como base do backend — inicialmente sem framework pesado, com **possibilidade de usar bibliotecas** conforme necessidade, mantendo o foco em POO.)*
  - [x] Qual será a **segunda linguagem** do backend? *(Definido: **Python**, após a conclusão do backend em Java.)*
  - [x] Como será a autenticação? *(Definido: página de login única por e-mail/usuário; o sistema identifica **automaticamente** se o funcionário é Gerente ou Vendedor, sem precisar escolher opção na tela.)*

### Modelo de Banco de Dados Definido (5 Tabelas MySQL)
- `veiculos` (`id`, `modelo`, `ano`, `numero_de_serie`, `potencia`, `valor`, `km`, `status`, `is_actived`, `condicao`)
- `funcionarios` (`id`, `nome`, `funcao`, `is_actived`, `dt_admissao`, `dt_demissao`)
- `clientes` (`id`, `nome`, `email`, `cpf`, `numero`, `situacao`, `descricao`, `endereco`)
- `vendas` (`id`, `dt_venda`, `valor_total`, `forma_pagamento`, `funcionarios_id`, `cliente_id`, `veiculos_id`)
- `historico_atendimento` (`id`, `funcionarios_id`, `cliente_id`, `dt_atend`)

### Escopo Inicial Definido (Telas, Operações e POO)
- **Página de Login:** Acesso único para **Gerente** e **Vendedor**, com identificação automática do perfil a partir do cadastro no sistema (sem seleção manual de cargo no login).
- **Painel do Gerente:** Exibe informações de veículos e clientes, permitindo:
  - Cadastrar veículo (`INSERT` no banco);
  - Atualizar preço (`UPDATE` no banco);
  - Excluir veículo (`DELETE` no banco, com **alerta obrigatório no frontend** avisando que a ação é irreversível);
  - Consultar informações de veículos e clientes;
  - Adicionar cliente e adicionar vendedor.
- **Painel do Vendedor:** Interface responsiva para **computador e celular**, permitindo:
  - Consultar disponibilidade de veículos;
  - Consultar informações de clientes;
  - Cadastrar novos clientes (e registrar atendimentos).
- **Backend e POO (Java):**
  - Todo o backend inicial será feito em **Java** (com possibilidade de utilizar bibliotecas).
  - Na modelagem POO, `Gerente` e `Vendedor` compartilharão a mesma função de cadastro (podendo ser aplicada de forma igual ou com comportamento específico/polimórfico para cada perfil).

---

## 6. Registro do Levantamento de Requisitos (Entrevista em Andamento)

Abaixo está o resumo do que já foi levantado na conversa inicial com o "Dono da Concessionária", para que qualquer integrante da equipe possa continuar a entrevista a partir daqui:

### 6.1. Cenário Atual e Dores do Negócio
- Hoje a loja não possui sistema próprio: utiliza planilhas na recepção, grupo de WhatsApp para fotos dos carros, anotações individuais dos vendedores (caderninho/bloco de notas), um quadro branco na sala do dono para reservas/vendas e pastas físicas.
- **Principais problemas:** falta de centralização, risco de dois vendedores prometerem/reservarem o mesmo veículo simultaneamente, perda de histórico quando um vendedor folga ou sai da empresa e falta de visibilidade rápida do estoque parado.
- **Uso em mobilidade:** Os vendedores atendem caminhando pelo pátio, portanto precisam consultar a disponibilidade dos veículos e registrar anotações rápidas direto pelo **celular**.

### 6.2. Relação Cliente × Funcionário e Histórico
- **O cliente pertence à loja**, não a um vendedor exclusivo. Se o vendedor original estiver de folga ou ocupado quando o cliente retornar, qualquer outro vendedor deve poder assumir o atendimento.
- O histórico de atendimentos **não deve ser apagado, ocultado nem sobrescrito** entre visitas ou entre vendedores. Cada novo retorno ou atendimento do cliente gera um novo registro em formato de **linha do tempo** (com data e funcionário autor), preservando os anteriores mesmo quando o cliente muda de ideia ou de perfil de veículo buscado. Apenas os **dados cadastrais** (telefone, endereço, e-mail) são atualizados quando mudarem.
- **Formato da ficha do cliente:**
  - Dados básicos: nome, telefone/WhatsApp, CPF/documento, e-mail e endereço.
  - Histórico de compras e reservas/negociações na loja.
  - Campo prático e rápido de **observações/anotações de atendimento** (ex.: perfil de carro buscado, faixa de valor, retorno combinado), registrando **data e funcionário autor** — sem transcrições longas, podendo ter marcações simples se o preenchimento for rápido.
- **Vínculo na venda:** Ao concluir uma venda, registra-se o **vendedor responsável** pelo fechamento (para acompanhamento e comissão). Caso um funcionário seja desligado, clientes e históricos permanecem normalmente na loja.

### 6.3. Perfis de Funcionários e Permissões
*(Nota: no escopo inicial enxuto definido na Seção 5, o sistema contará apenas com os perfis **Vendedor** e **Gerente**; os perfis de Dono e Recepção foram deixados fora desta primeira entrega.)*
1. **Vendedor:** Consulta disponibilidade de veículos no estoque, cadastra clientes, consulta informações/histórico de clientes e registra anotações rápidas de atendimento. *Restrições:* não exclui veículos do estoque, não altera preços e não cadastra outros funcionários.
2. **Gerente:** Cadastra novos veículos, atualiza preços, exclui veículos (com confirmação de ação irreversível), consulta veículos e clientes, adiciona clientes e cadastra novos vendedores.

### 6.4. Identificação de Veículos (0 km e Seminovos)
- **Chassi (17 caracteres):** Identificador único oficial de todo veículo (novo 0 km ou seminovo).
- **Placa (7 caracteres) e RENAVAM (11 dígitos):** Obrigatórios/presentes em veículos **seminovos**; ficam em branco em veículos **0 km** até o emplacamento após a venda.
- **Etiqueta da chave / código interno:** A loja usa uma numeração sequencial simples no chaveiro (ex.: `045`, `046`) para localizar a chave no claviculário.

### 6.5. Sugestões de Próximas Perguntas para Continuar a Entrevista
- Categorias de veículos trabalhadas na loja (carros, motos, caminhonetes/utilitários) e campos específicos de cada tipo.
- Regras do ciclo de reserva e venda (quanto tempo uma reserva dura? precisa de aprovação do gerente? como funciona veículo usado dado na troca?).
- Regras de cancelamento de venda, devolução ao estoque e relatórios/visões que o dono e o gerente mais precisam no dia a dia.

---

## 7. Guia para Simulação do Cliente (Agente "Dono de Concessionária")

Caso este documento seja fornecido a outro agente de IA para simular a entrevista de levantamento de requisitos, utilize a instrução abaixo para manter a simulação realista:

<details>
<summary><strong>Prompt sugerido para o Agente Simulador</strong></summary>

```text
Você vai atuar como o dono(a) de uma concessionária de veículos de médio porte que está contratando uma equipe de três desenvolvedores para criar o novo sistema da sua loja.

Regras da sua atuação:
1. Fale sempre sob a perspectiva de negócio (estoque parado, atendimento ao cliente, rotina dos vendedores, controle de vendas, organização de cadastros), NUNCA usando jargões técnicos de programação (não fale de Java, Vue, MySQL, endpoints ou classes).
2. Considere as restrições já combinadas no contrato inicial: neste primeiro momento o sistema cobrirá veículos, funcionários, clientes e registro de vendas, SEM módulo financeiro/controle de pagamentos detalhado.
3. Não entregue todos os requisitos de uma vez. Responda às perguntas da equipe de forma natural, traga dores reais do dia a dia de uma concessionária e, quando fizer sentido, apresente dúvidas de negócio (por exemplo, se vale a pena os clientes verem o catálogo online ou se sua maior dor hoje é apenas organizar a equipe interna).
4. Se a equipe propuser algo fora da realidade ou complexo demais para a primeira entrega, reaja como um cliente pragmático que quer ver o básico funcionando bem primeiro.
```

</details>
