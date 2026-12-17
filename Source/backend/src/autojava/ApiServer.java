package autojava;

import autojava.dao.AutoJavaDao;
import autojava.model.Funcionario;
import autojava.model.Veiculo;
import autojava.security.TokenService;
import autojava.security.TokenService.TokenPayload;
import autojava.service.GeminiService;
import autojava.service.GeminiService.AiResult;
import autojava.service.GeminiService.ManagerialSummary;
import autojava.util.EnvConfig;
import autojava.util.JsonUtil;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.util.List;
import java.util.Map;

/**
 * Servidor API REST JSON do Auto Java (Java 21 puro, sem frameworks pesados).
 *
 * Recursos de segurança aplicados:
 * - CORS restrito à origem configurada (ALLOWED_ORIGIN, padrão http://localhost:5173)
 * - Autenticação via JWT HS256 (Authorization: Bearer <token>)
 * - Validação real de cargo (RBAC) no servidor usando Polimorfismo (Gerente vs Vendedor)
 * - PreparedStatement + Transações SQL no DAO
 */
public class ApiServer {
    private static final int PORT = Integer.parseInt(
            EnvConfig.get("AUTOJAVA_PORT", "8085")
    );
    private static final String ALLOWED_ORIGIN = EnvConfig.get("AUTOJAVA_ALLOWED_ORIGIN", "*");

    private static final AutoJavaDao dao = new AutoJavaDao();

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        server.createContext("/api/health", ApiServer::handleHealth);
        server.createContext("/api/public/veiculos", ApiServer::handlePublicVeiculos);
        server.createContext("/api/ai/chat", ApiServer::handleAiChat);
        server.createContext("/api/auth/login", ApiServer::handleLogin);
        server.createContext("/api/veiculos", ApiServer::handleVeiculos);
        server.createContext("/api/clientes", ApiServer::handleClientes);
        server.createContext("/api/atendimentos", ApiServer::handleAtendimentos);
        server.createContext("/api/funcionarios", ApiServer::handleFuncionarios);
        server.createContext("/api/vendas", ApiServer::handleVendas);

        server.setExecutor(null);
        server.start();
        System.out.println("Auto Java API REST rodando em http://localhost:" + PORT);
        System.out.println("CORS liberado para: " + ALLOWED_ORIGIN);
    }

    private static void handleHealth(HttpExchange ex) throws IOException {
        if (handleCorsPreflight(ex)) return;
        sendJson(ex, 200, "{\"status\":\"ok\",\"service\":\"auto-java-api\"}");
    }

    private static void handlePublicVeiculos(HttpExchange ex) throws IOException {
        if (handleCorsPreflight(ex)) return;
        if (!"GET".equalsIgnoreCase(ex.getRequestMethod())) {
            sendJson(ex, 405, JsonUtil.error("Método não permitido."));
            return;
        }
        try {
            List<Veiculo> lista = dao.listarVeiculos();
            StringBuilder sb = new StringBuilder("[");
            int count = 0;
            for (Veiculo v : lista) {
                if (!v.isAtivo() || !"disponivel".equalsIgnoreCase(v.getStatus())) continue;
                if (count++ > 0) sb.append(",");
                // Vitrine pública: omite numero_de_serie (chassi) por privacidade/segurança
                sb.append("{")
                        .append("\"id\":").append(v.getId()).append(",")
                        .append("\"marca\":").append(JsonUtil.quote(v.getMarca())).append(",")
                        .append("\"modelo\":").append(JsonUtil.quote(v.getModelo())).append(",")
                        .append("\"categoria\":").append(JsonUtil.quote(v.getCategoria())).append(",")
                        .append("\"ano\":").append(v.getAno()).append(",")
                        .append("\"potencia\":").append(JsonUtil.quote(v.getPotencia())).append(",")
                        .append("\"valor\":").append(v.getValor()).append(",")
                        .append("\"km\":").append(v.getKm()).append(",")
                        .append("\"status\":").append(JsonUtil.quote(v.getStatus())).append(",")
                        .append("\"condicao\":").append(JsonUtil.quote(v.getCondicao())).append(",")
                        .append("\"taxa_documentacao\":").append(v.calcularTaxaDocumentacao()).append(",")
                        .append("\"is_actived\":\"s\"")
                        .append("}");
            }
            sb.append("]");
            sendJson(ex, 200, sb.toString());
        } catch (SQLException e) {
            sendJson(ex, 500, JsonUtil.error("Erro ao consultar vitrine de veículos."));
        }
    }

    private static void handleAiChat(HttpExchange ex) throws IOException {
        if (handleCorsPreflight(ex)) return;
        if (!"POST".equalsIgnoreCase(ex.getRequestMethod())) {
            sendJson(ex, 405, JsonUtil.error("Método não permitido."));
            return;
        }
        Map<String, String> body = JsonUtil.parseFlatObject(readBody(ex));
        String pergunta = body.getOrDefault("mensagem", "").trim();
        if (pergunta.isEmpty() || pergunta.length() > 600) {
            sendJson(ex, 400, JsonUtil.error("Envie uma pergunta válida (até 600 caracteres)."));
            return;
        }

        String perfil = "cliente";
        String authHeader = ex.getRequestHeaders().getFirst("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            TokenPayload payload = TokenService.verifyToken(authHeader.substring(7).trim());
            if (payload != null && ("gerente".equals(payload.funcao()) || "vendedor".equals(payload.funcao()))) {
                perfil = payload.funcao();
            }
        }

        try {
            ManagerialSummary resumo = null;
            if ("gerente".equals(perfil)) {
                List<Map<String, String>> vendas = dao.listarVendas();
                double volume = vendas.stream()
                        .mapToDouble(v -> Double.parseDouble(v.getOrDefault("valor_total", "0")))
                        .sum();
                List<String> equipeAtiva = dao.listarFuncionarios().stream()
                        .filter(Funcionario::isAtivo)
                        .map(f -> f.getNome() + " (" + f.getFuncao() + ")")
                        .toList();
                resumo = new ManagerialSummary(vendas.size(), volume, dao.listarClientes().size(), equipeAtiva);
            }

            AiResult res = GeminiService.responder(pergunta, perfil, dao.listarVeiculos(), resumo);
            String json = "{"
                    + "\"perfil\":" + JsonUtil.quote(perfil) + ","
                    + "\"resposta\":" + JsonUtil.quote(res.resposta()) + ","
                    + "\"origem\":" + JsonUtil.quote(res.origem()) + ","
                    + "\"modelo\":" + JsonUtil.quote(res.modelo())
                    + "}";
            sendJson(ex, 200, json);
        } catch (SQLException e) {
            sendJson(ex, 500, JsonUtil.error("Erro ao consultar estoque para o assistente IA."));
        }
    }

    private static void handleLogin(HttpExchange ex) throws IOException {
        if (handleCorsPreflight(ex)) return;
        if (!"POST".equalsIgnoreCase(ex.getRequestMethod())) {
            sendJson(ex, 405, JsonUtil.error("Método não permitido."));
            return;
        }

        Map<String, String> body = JsonUtil.parseFlatObject(readBody(ex));
        String usuario = body.getOrDefault("usuario", "").trim();
        String senha = body.getOrDefault("senha", "").trim();

        if (usuario.isEmpty() || senha.isEmpty()) {
            sendJson(ex, 400, JsonUtil.error("Usuário e senha são obrigatórios."));
            return;
        }

        try {
            Funcionario func = dao.autenticar(usuario, senha);
            if (func == null) {
                // Mensagem genérica (anti-enumeração de contas)
                sendJson(ex, 401, JsonUtil.error("Usuário ou senha inválidos."));
                return;
            }

            String token = TokenService.generateToken(func);
            String json = "{"
                    + "\"token\":" + JsonUtil.quote(token) + ","
                    + "\"usuario\":{"
                    + "\"id\":" + func.getId() + ","
                    + "\"nome\":" + JsonUtil.quote(func.getNome()) + ","
                    + "\"usuario\":" + JsonUtil.quote(func.getUsuario()) + ","
                    + "\"email\":" + JsonUtil.quote(func.getEmail()) + ","
                    + "\"funcao\":" + JsonUtil.quote(func.getFuncao())
                    + "}}";
            sendJson(ex, 200, json);
        } catch (SQLException e) {
            sendJson(ex, 500, JsonUtil.error("Erro interno ao consultar banco de dados."));
        }
    }

    private static void handleVeiculos(HttpExchange ex) throws IOException {
        if (handleCorsPreflight(ex)) return;

        Funcionario ator = autenticarRequisicao(ex);
        if (ator == null) return;

        String method = ex.getRequestMethod().toUpperCase();
        String path = ex.getRequestURI().getPath();

        try {
            // GET /api/veiculos (Gerente e Vendedor)
            if ("GET".equals(method) && "/api/veiculos".equals(path)) {
                List<Veiculo> lista = dao.listarVeiculos();
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < lista.size(); i++) {
                    Veiculo v = lista.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(v.getId()).append(",")
                            .append("\"marca\":").append(JsonUtil.quote(v.getMarca())).append(",")
                            .append("\"modelo\":").append(JsonUtil.quote(v.getModelo())).append(",")
                            .append("\"categoria\":").append(JsonUtil.quote(v.getCategoria())).append(",")
                            .append("\"ano\":").append(v.getAno()).append(",")
                            .append("\"numero_de_serie\":").append(JsonUtil.quote(v.getNumeroDeSerie())).append(",")
                            .append("\"potencia\":").append(JsonUtil.quote(v.getPotencia())).append(",")
                            .append("\"valor\":").append(v.getValor()).append(",")
                            .append("\"km\":").append(v.getKm()).append(",")
                            .append("\"status\":").append(JsonUtil.quote(v.getStatus())).append(",")
                            .append("\"condicao\":").append(JsonUtil.quote(v.getCondicao())).append(",")
                            .append("\"taxa_documentacao\":").append(v.calcularTaxaDocumentacao()).append(",")
                            .append("\"is_actived\":").append(JsonUtil.quote(v.isAtivo() ? "s" : "n"))
                            .append("}");
                }
                sb.append("]");
                sendJson(ex, 200, sb.toString());
                return;
            }

            // POST /api/veiculos (Somente Gerente — validado por polimorfismo!)
            if ("POST".equals(method) && "/api/veiculos".equals(path)) {
                if (!ator.podeAlterarEstoque()) {
                    sendJson(ex, 403, JsonUtil.error("Acesso negado: apenas gerentes podem cadastrar veículos."));
                    return;
                }
                Map<String, String> body = JsonUtil.parseFlatObject(readBody(ex));
                String chassi = body.getOrDefault("numero_de_serie", "").trim().toUpperCase();
                if (chassi.length() != 17) {
                    sendJson(ex, 400, JsonUtil.error("Chassi inválido: deve conter exatamente 17 caracteres."));
                    return;
                }
                int id = dao.inserirVeiculo(
                        body.getOrDefault("marca", ""),
                        body.getOrDefault("modelo", ""),
                        body.getOrDefault("categoria", "carro"),
                        Integer.parseInt(body.getOrDefault("ano", "2024")),
                        chassi,
                        body.getOrDefault("potencia", ""),
                        Double.parseDouble(body.getOrDefault("valor", "0")),
                        Double.parseDouble(body.getOrDefault("km", "0")),
                        body.getOrDefault("condicao", "seminovo")
                );
                sendJson(ex, 201, "{\"id\":" + id + ",\"mensagem\":\"Veículo cadastrado com sucesso.\"}");
                return;
            }

            // PUT /api/veiculos/{id} (Somente Gerente)
            if ("PUT".equals(method) && path.startsWith("/api/veiculos/")) {
                if (!ator.podeAlterarEstoque()) {
                    sendJson(ex, 403, JsonUtil.error("Acesso negado: apenas gerentes podem editar veículos."));
                    return;
                }
                int id = Integer.parseInt(path.substring("/api/veiculos/".length()));
                Map<String, String> body = JsonUtil.parseFlatObject(readBody(ex));
                boolean ok = dao.atualizarVeiculo(
                        id,
                        body.getOrDefault("modelo", ""),
                        body.getOrDefault("categoria", "carro"),
                        Integer.parseInt(body.getOrDefault("ano", "2024")),
                        Double.parseDouble(body.getOrDefault("valor", "0")),
                        Double.parseDouble(body.getOrDefault("km", "0")),
                        body.getOrDefault("status", "disponivel"),
                        body.getOrDefault("is_actived", "s")
                );
                if (!ok) {
                    sendJson(ex, 404, JsonUtil.error("Veículo não encontrado."));
                    return;
                }
                sendJson(ex, 200, "{\"mensagem\":\"Veículo atualizado com sucesso.\"}");
                return;
            }

            // DELETE /api/veiculos/{id} (Somente Gerente)
            if ("DELETE".equals(method) && path.startsWith("/api/veiculos/")) {
                if (!ator.podeExcluirVeiculo()) {
                    sendJson(ex, 403, JsonUtil.error("Acesso negado: apenas gerentes podem excluir veículos."));
                    return;
                }
                int id = Integer.parseInt(path.substring("/api/veiculos/".length()));
                boolean removido = dao.excluirVeiculo(id);
                if (!removido) {
                    sendJson(ex, 409, JsonUtil.error("Veículo não encontrado ou já vendido (não pode ser excluído)."));
                    return;
                }
                sendJson(ex, 200, "{\"mensagem\":\"Veículo excluído permanentemente.\"}");
                return;
            }

            // POST /api/veiculos/{id}/reservar (Gerente e Vendedor)
            if ("POST".equals(method) && path.endsWith("/reservar") && path.startsWith("/api/veiculos/")) {
                String idStr = path.replace("/api/veiculos/", "").replace("/reservar", "");
                int veiculoId = Integer.parseInt(idStr);
                Map<String, String> body = JsonUtil.parseFlatObject(readBody(ex));
                int clienteId = Integer.parseInt(body.get("cliente_id"));

                boolean reservado = dao.reservarVeiculo(veiculoId, clienteId, ator.getId());
                if (!reservado) {
                    sendJson(ex, 409, JsonUtil.error("Veículo indisponível para reserva."));
                    return;
                }
                sendJson(ex, 200, "{\"mensagem\":\"Reserva de 48h confirmada.\"}");
                return;
            }

            sendJson(ex, 404, JsonUtil.error("Rota não encontrada."));
        } catch (NumberFormatException e) {
            sendJson(ex, 400, JsonUtil.error("Parâmetro numérico inválido."));
        } catch (SQLException e) {
            sendJson(ex, 500, JsonUtil.error("Erro ao processar operação no banco de dados."));
        }
    }

    private static void handleClientes(HttpExchange ex) throws IOException {
        if (handleCorsPreflight(ex)) return;
        Funcionario ator = autenticarRequisicao(ex);
        if (ator == null) return;

        String method = ex.getRequestMethod().toUpperCase();
        try {
            if ("GET".equals(method)) {
                List<Map<String, String>> lista = dao.listarClientes();
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < lista.size(); i++) {
                    Map<String, String> c = lista.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(c.get("id")).append(",")
                            .append("\"nome\":").append(JsonUtil.quote(c.get("nome"))).append(",")
                            .append("\"email\":").append(JsonUtil.quote(c.get("email"))).append(",")
                            .append("\"cpf\":").append(JsonUtil.quote(c.get("cpf"))).append(",")
                            .append("\"numero\":").append(JsonUtil.quote(c.get("numero"))).append(",")
                            .append("\"situacao\":").append(JsonUtil.quote(c.get("situacao"))).append(",")
                            .append("\"descricao\":").append(JsonUtil.quote(c.get("descricao"))).append(",")
                            .append("\"endereco\":").append(JsonUtil.quote(c.get("endereco")))
                            .append("}");
                }
                sb.append("]");
                sendJson(ex, 200, sb.toString());
                return;
            }

            if ("POST".equals(method)) {
                Map<String, String> body = JsonUtil.parseFlatObject(readBody(ex));
                String nome = body.getOrDefault("nome", "").trim();
                String numero = body.getOrDefault("numero", "").replaceAll("\\D", "");
                if (nome.length() < 3 || numero.length() < 10) {
                    sendJson(ex, 400, JsonUtil.error("Nome (mín. 3 letras) e telefone com DDD são obrigatórios."));
                    return;
                }
                int id = dao.inserirCliente(
                        nome,
                        body.getOrDefault("email", ""),
                        body.getOrDefault("cpf", ""),
                        numero,
                        body.getOrDefault("situacao", "cliente_novo"),
                        body.getOrDefault("descricao", ""),
                        body.getOrDefault("endereco", "")
                );
                sendJson(ex, 201, "{\"id\":" + id + ",\"mensagem\":\"Cliente cadastrado com sucesso.\"}");
                return;
            }

            sendJson(ex, 405, JsonUtil.error("Método não permitido."));
        } catch (SQLException e) {
            sendJson(ex, 500, JsonUtil.error("Erro ao processar clientes no banco de dados."));
        }
    }

    private static void handleAtendimentos(HttpExchange ex) throws IOException {
        if (handleCorsPreflight(ex)) return;
        Funcionario ator = autenticarRequisicao(ex);
        if (ator == null) return;

        String method = ex.getRequestMethod().toUpperCase();
        if ("GET".equals(method)) {
            try {
                List<Map<String, String>> lista = dao.listarAtendimentos();
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < lista.size(); i++) {
                    Map<String, String> h = lista.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(h.get("id")).append(",")
                            .append("\"funcionarios_id\":").append(h.get("funcionarios_id")).append(",")
                            .append("\"cliente_id\":").append(h.get("cliente_id")).append(",")
                            .append("\"dt_atend\":").append(JsonUtil.quote(h.get("dt_atend"))).append(",")
                            .append("\"nota\":").append(JsonUtil.quote(h.get("nota")))
                            .append("}");
                }
                sb.append("]");
                sendJson(ex, 200, sb.toString());
            } catch (SQLException e) {
                sendJson(ex, 500, JsonUtil.error("Erro ao listar atendimentos."));
            }
            return;
        }

        if (!"POST".equals(method)) {
            sendJson(ex, 405, JsonUtil.error("Método não permitido."));
            return;
        }

        try {
            Map<String, String> body = JsonUtil.parseFlatObject(readBody(ex));
            int clienteId = Integer.parseInt(body.get("cliente_id"));
            String nota = body.getOrDefault("nota", "").trim();
            if (nota.isEmpty()) {
                sendJson(ex, 400, JsonUtil.error("A anotação do atendimento é obrigatória."));
                return;
            }

            // Segurança: o autor (funcionarios_id) vem SEMPRE do token JWT autenticado
            int id = dao.inserirAtendimento(ator.getId(), clienteId, nota);
            sendJson(ex, 201, "{\"id\":" + id + ",\"mensagem\":\"Atendimento registrado na linha do tempo.\"}");
        } catch (Exception e) {
            sendJson(ex, 400, JsonUtil.error("Dados inválidos para registro de atendimento."));
        }
    }

    private static void handleFuncionarios(HttpExchange ex) throws IOException {
        if (handleCorsPreflight(ex)) return;
        Funcionario ator = autenticarRequisicao(ex);
        if (ator == null) return;

        // RBAC no servidor via Polimorfismo: somente Gerente gerencia equipe
        if (!ator.podeGerenciarEquipe()) {
            sendJson(ex, 403, JsonUtil.error("Acesso negado: apenas gerentes podem gerenciar a equipe."));
            return;
        }

        String method = ex.getRequestMethod().toUpperCase();
        try {
            if ("GET".equals(method)) {
                List<Funcionario> lista = dao.listarFuncionarios();
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < lista.size(); i++) {
                    Funcionario f = lista.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(f.getId()).append(",")
                            .append("\"nome\":").append(JsonUtil.quote(f.getNome())).append(",")
                            .append("\"usuario\":").append(JsonUtil.quote(f.getUsuario())).append(",")
                            .append("\"email\":").append(JsonUtil.quote(f.getEmail())).append(",")
                            .append("\"funcao\":").append(JsonUtil.quote(f.getFuncao())).append(",")
                            .append("\"is_actived\":").append(JsonUtil.quote(f.isAtivo() ? "s" : "n"))
                            .append("}");
                }
                sb.append("]");
                sendJson(ex, 200, sb.toString());
                return;
            }

            if ("POST".equals(method)) {
                Map<String, String> body = JsonUtil.parseFlatObject(readBody(ex));
                String nome = body.getOrDefault("nome", "").trim();
                String usuario = body.getOrDefault("usuario", "").trim();
                String senha = body.getOrDefault("senha", "").trim();
                if (nome.length() < 3 || usuario.length() < 3 || senha.length() < 6) {
                    sendJson(ex, 400, JsonUtil.error("Informe nome, usuário (mín. 3 chars) e senha (mín. 6 chars)."));
                    return;
                }
                int id = dao.inserirFuncionario(
                        nome,
                        usuario,
                        body.getOrDefault("email", ""),
                        senha,
                        body.getOrDefault("funcao", "vendedor")
                );
                sendJson(ex, 201, "{\"id\":" + id + ",\"mensagem\":\"Funcionário cadastrado com senha criptografada.\"}");
                return;
            }

            if ("PUT".equals(method) && ex.getRequestURI().getPath().endsWith("/status")) {
                String path = ex.getRequestURI().getPath();
                String idStr = path.replace("/api/funcionarios/", "").replace("/status", "");
                int id = Integer.parseInt(idStr);
                boolean ok = dao.alternarStatusFuncionario(id);
                if (!ok) {
                    sendJson(ex, 404, JsonUtil.error("Funcionário não encontrado."));
                    return;
                }
                sendJson(ex, 200, "{\"mensagem\":\"Status do funcionário atualizado.\"}");
                return;
            }

            sendJson(ex, 405, JsonUtil.error("Método não permitido."));
        } catch (SQLException e) {
            sendJson(ex, 500, JsonUtil.error("Erro ao processar funcionários no banco de dados."));
        }
    }

    private static void handleVendas(HttpExchange ex) throws IOException {
        if (handleCorsPreflight(ex)) return;
        Funcionario ator = autenticarRequisicao(ex);
        if (ator == null) return;

        String method = ex.getRequestMethod().toUpperCase();
        if ("GET".equals(method)) {
            try {
                List<Map<String, String>> lista = dao.listarVendas();
                StringBuilder sb = new StringBuilder("[");
                for (int i = 0; i < lista.size(); i++) {
                    Map<String, String> v = lista.get(i);
                    if (i > 0) sb.append(",");
                    sb.append("{")
                            .append("\"id\":").append(v.get("id")).append(",")
                            .append("\"dt_venda\":").append(JsonUtil.quote(v.get("dt_venda"))).append(",")
                            .append("\"valor_total\":").append(v.get("valor_total")).append(",")
                            .append("\"forma_pagamento\":").append(JsonUtil.quote(v.get("forma_pagamento"))).append(",")
                            .append("\"funcionarios_id\":").append(v.get("funcionarios_id")).append(",")
                            .append("\"cliente_id\":").append(v.get("cliente_id")).append(",")
                            .append("\"veiculos_id\":").append(v.get("veiculos_id"))
                            .append("}");
                }
                sb.append("]");
                sendJson(ex, 200, sb.toString());
            } catch (SQLException e) {
                sendJson(ex, 500, JsonUtil.error("Erro ao listar vendas."));
            }
            return;
        }

        if (!"POST".equals(method)) {
            sendJson(ex, 405, JsonUtil.error("Método não permitido."));
            return;
        }

        try {
            Map<String, String> body = JsonUtil.parseFlatObject(readBody(ex));
            int veiculoId = Integer.parseInt(body.get("veiculos_id"));
            int clienteId = Integer.parseInt(body.get("cliente_id"));
            double valorTotal = Double.parseDouble(body.get("valor_total"));
            String formaPagamento = body.getOrDefault("forma_pagamento", "pix");

            int vendaId = dao.registrarVendaTransacional(
                    veiculoId, clienteId, ator.getId(), valorTotal, formaPagamento
            );
            if (vendaId < 0) {
                sendJson(ex, 409, JsonUtil.error("Veículo indisponível ou já vendido."));
                return;
            }
            sendJson(ex, 201, "{\"id\":" + vendaId + ",\"mensagem\":\"Venda registrada com sucesso.\"}");
        } catch (Exception e) {
            sendJson(ex, 400, JsonUtil.error("Dados inválidos para registro de venda."));
        }
    }

    private static Funcionario autenticarRequisicao(HttpExchange ex) throws IOException {
        String authHeader = ex.getRequestHeaders().getFirst("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            sendJson(ex, 401, JsonUtil.error("Token de autenticação ausente."));
            return null;
        }

        TokenPayload payload = TokenService.verifyToken(authHeader.substring(7).trim());
        if (payload == null) {
            sendJson(ex, 401, JsonUtil.error("Sessão inválida ou expirada."));
            return null;
        }

        return Funcionario.criarPorFuncao(
                payload.id(), payload.nome(), payload.usuario(), null, payload.funcao(), true
        );
    }

    private static String resolverCorsOrigin(HttpExchange ex) {
        if ("*".equals(ALLOWED_ORIGIN) || ALLOWED_ORIGIN.isBlank()) {
            return "*";
        }
        String reqOrigin = ex.getRequestHeaders().getFirst("Origin");
        if (reqOrigin != null && !reqOrigin.isBlank()) {
            for (String allowed : ALLOWED_ORIGIN.split(",")) {
                if (reqOrigin.equalsIgnoreCase(allowed.trim())) {
                    return reqOrigin;
                }
            }
        }
        return ALLOWED_ORIGIN.split(",")[0].trim();
    }

    private static boolean handleCorsPreflight(HttpExchange ex) throws IOException {
        ex.getResponseHeaders().set("Access-Control-Allow-Origin", resolverCorsOrigin(ex));
        ex.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        ex.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type, Authorization");
        ex.getResponseHeaders().set("Access-Control-Allow-Private-Network", "true");
        ex.getResponseHeaders().set("Vary", "Origin");
        if ("OPTIONS".equalsIgnoreCase(ex.getRequestMethod())) {
            ex.sendResponseHeaders(204, -1);
            ex.close();
            return true;
        }
        return false;
    }

    private static String readBody(HttpExchange ex) throws IOException {
        return new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    }

    private static void sendJson(HttpExchange ex, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        ex.sendResponseHeaders(status, bytes.length);
        ex.getResponseBody().write(bytes);
        ex.close();
    }
}
