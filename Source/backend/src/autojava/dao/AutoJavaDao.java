package autojava.dao;

import autojava.config.DatabaseConfig;
import autojava.model.Funcionario;
import autojava.model.Veiculo;
import autojava.security.PasswordHasher;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CopyOnWriteArrayList;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * Camada de acesso a dados (DAO).
 *
 * - Modo padrão (MySQL): usa 100% PreparedStatement (anti-SQL Injection) e transações SQL.
 * - Modo teste local (AUTOJAVA_USE_MEMORY=true): usa armazenamento em memória thread-safe
 *   com senhas hasheadas em PBKDF2 real para testar a integração Java <-> Vue sem depender
 *   do serviço MySQL instalado na máquina.
 */
public class AutoJavaDao {
    private static final boolean USE_MEMORY = "true".equalsIgnoreCase(
            System.getenv().getOrDefault("AUTOJAVA_USE_MEMORY", "false")
    );

    // Armazenamento em memória (usado somente quando AUTOJAVA_USE_MEMORY=true)
    private record FuncRecord(Funcionario func, String passwordHash) {}

    private final List<FuncRecord> memFuncionarios = new CopyOnWriteArrayList<>();
    private final List<Veiculo> memVeiculos = new CopyOnWriteArrayList<>();
    private final List<Map<String, String>> memClientes = new CopyOnWriteArrayList<>();
    private final List<Map<String, String>> memVendas = new CopyOnWriteArrayList<>();
    private final AtomicInteger seqFunc = new AtomicInteger(10);
    private final AtomicInteger seqVeic = new AtomicInteger(10);
    private final AtomicInteger seqCli = new AtomicInteger(10);
    private final AtomicInteger seqVenda = new AtomicInteger(10);
    private final AtomicInteger seqAtend = new AtomicInteger(10);

    public AutoJavaDao() {
        if (USE_MEMORY) {
            seedMemory();
        }
    }

    public static boolean isMemoryMode() {
        return USE_MEMORY;
    }

    private void seedMemory() {
        String hashPadrao = PasswordHasher.hash("1234");
        memFuncionarios.add(new FuncRecord(
                Funcionario.criarPorFuncao(1, "Carlos Eduardo Mendes", "gerente", "gerente@autojava.com.br", "gerente", true),
                hashPadrao
        ));
        memFuncionarios.add(new FuncRecord(
                Funcionario.criarPorFuncao(2, "Rafael Souza", "vendedor", "rafael.vendedor@autojava.com.br", "vendedor", true),
                hashPadrao
        ));
        memFuncionarios.add(new FuncRecord(
                Funcionario.criarPorFuncao(4, "Thiago Oliveira", "thiago", "thiago.ex@autojava.com.br", "vendedor", false),
                hashPadrao
        ));

        memVeiculos.add(Veiculo.criarPorCategoria(
                "carro", 1, "Volkswagen", "VW Gol 1.0", 2008, "9BWAA05W88P012345",
                "76 cv (1.0 Flex)", 24900.0, 128400.0, "disponivel", "seminovo", true
        ));
        memVeiculos.add(Veiculo.criarPorCategoria(
                "carro", 3, "Honda", "Honda Civic EXL", 2022, "93HFC2650NZ104512",
                "155 cv (2.0 i-VTEC)", 132900.0, 34500.0, "disponivel", "seminovo", true
        ));
        memVeiculos.add(Veiculo.criarPorCategoria(
                "utilitario", 6, "Fiat", "Fiat Strada Freedom", 2026, "9BD281B9PT1230001",
                "107 cv (1.3 Firefly)", 118990.0, 0.0, "disponivel", "novo", true
        ));

        Map<String, String> c1 = new LinkedHashMap<>();
        c1.put("id", "1");
        c1.put("nome", "Lucas Ferreira Almeida");
        c1.put("email", "lucas.almeida@email.com");
        c1.put("cpf", "384.912.450-11");
        c1.put("numero", "11987654321");
        c1.put("situacao", "cliente_novo");
        c1.put("descricao", "Interessado em sedã automático.");
        c1.put("endereco", "Rua das Palmeiras, 412 - Centro");
        memClientes.add(c1);
    }

    public Funcionario autenticar(String login, String senha) throws SQLException {
        if (USE_MEMORY) {
            for (FuncRecord r : memFuncionarios) {
                Funcionario f = r.func();
                boolean matchLogin = f.getUsuario().equalsIgnoreCase(login)
                        || (f.getEmail() != null && f.getEmail().equalsIgnoreCase(login));
                if (matchLogin && f.isAtivo() && PasswordHasher.verify(senha, r.passwordHash())) {
                    return f;
                }
            }
            return null;
        }

        String sql = "SELECT id, nome, usuario, email, senha, funcao, is_actived "
                + "FROM funcionarios WHERE (LOWER(usuario) = LOWER(?) OR LOWER(email) = LOWER(?))";

        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, login);
            stmt.setString(2, login);

            try (ResultSet rs = stmt.executeQuery()) {
                if (!rs.next()) return null;

                boolean ativo = "s".equalsIgnoreCase(rs.getString("is_actived"));
                String hashSalvo = rs.getString("senha");

                if (!ativo || !PasswordHasher.verify(senha, hashSalvo)) {
                    return null;
                }

                return Funcionario.criarPorFuncao(
                        rs.getInt("id"),
                        rs.getString("nome"),
                        rs.getString("usuario"),
                        rs.getString("email"),
                        rs.getString("funcao"),
                        true
                );
            }
        }
    }

    public List<Veiculo> listarVeiculos() throws SQLException {
        if (USE_MEMORY) {
            return new ArrayList<>(memVeiculos);
        }

        String sql = "SELECT id, marca, modelo, categoria, ano, numero_de_serie, potencia, "
                + "valor, km, status, condicao, is_actived FROM veiculos ORDER BY id DESC";
        List<Veiculo> lista = new ArrayList<>();

        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                lista.add(Veiculo.criarPorCategoria(
                        rs.getString("categoria"),
                        rs.getInt("id"),
                        rs.getString("marca"),
                        rs.getString("modelo"),
                        rs.getInt("ano"),
                        rs.getString("numero_de_serie"),
                        rs.getString("potencia"),
                        rs.getDouble("valor"),
                        rs.getDouble("km"),
                        rs.getString("status"),
                        rs.getString("condicao"),
                        "s".equalsIgnoreCase(rs.getString("is_actived"))
                ));
            }
        }
        return lista;
    }

    public int inserirVeiculo(
            String marca, String modelo, String categoria, int ano,
            String chassi, String potencia, double valor, double km, String condicao
    ) throws SQLException {
        if (USE_MEMORY) {
            int id = seqVeic.incrementAndGet();
            memVeiculos.add(0, Veiculo.criarPorCategoria(
                    categoria, id, marca, modelo, ano, chassi.toUpperCase(),
                    potencia, valor, km, "disponivel", condicao.toLowerCase(), true
            ));
            return id;
        }

        String sql = "INSERT INTO veiculos (marca, modelo, categoria, ano, numero_de_serie, potencia, valor, km, status, is_actived, condicao) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'disponivel', 's', ?)";

        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setString(1, marca);
            stmt.setString(2, modelo);
            stmt.setString(3, categoria);
            stmt.setInt(4, ano);
            stmt.setString(5, chassi.toUpperCase());
            stmt.setString(6, potencia);
            stmt.setDouble(7, valor);
            stmt.setDouble(8, km);
            stmt.setString(9, condicao.toLowerCase());
            stmt.executeUpdate();

            try (ResultSet keys = stmt.getGeneratedKeys()) {
                return keys.next() ? keys.getInt(1) : -1;
            }
        }
    }

    public boolean excluirVeiculo(int veiculoId) throws SQLException {
        if (USE_MEMORY) {
            return memVeiculos.removeIf(v -> v.getId() == veiculoId && !"vendido".equalsIgnoreCase(v.getStatus()));
        }

        String sql = "DELETE FROM veiculos WHERE id = ? AND status <> 'vendido'";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, veiculoId);
            return stmt.executeUpdate() > 0;
        }
    }

    public boolean atualizarVeiculo(
            int id, String modelo, String categoria, int ano, double valor, double km, String status, String isActived
    ) throws SQLException {
        String sql = "UPDATE veiculos SET modelo = ?, categoria = ?, ano = ?, valor = ?, km = ?, status = ?, is_actived = ? WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setString(1, modelo);
            stmt.setString(2, categoria.toLowerCase());
            stmt.setInt(3, ano);
            stmt.setDouble(4, valor);
            stmt.setDouble(5, km);
            stmt.setString(6, status.toLowerCase());
            stmt.setString(7, "s".equalsIgnoreCase(isActived) ? "s" : "n");
            stmt.setInt(8, id);
            return stmt.executeUpdate() > 0;
        }
    }

    public boolean reservarVeiculo(int veiculoId, int clienteId, int funcionarioId) throws SQLException {
        if (USE_MEMORY) {
            for (int i = 0; i < memVeiculos.size(); i++) {
                Veiculo v = memVeiculos.get(i);
                if (v.getId() == veiculoId && "disponivel".equalsIgnoreCase(v.getStatus())) {
                    memVeiculos.set(i, Veiculo.criarPorCategoria(
                            v.getCategoria(), v.getId(), v.getMarca(), v.getModelo(), v.getAno(),
                            v.getNumeroDeSerie(), v.getPotencia(), v.getValor(), v.getKm(),
                            "reservado", v.getCondicao(), v.isAtivo()
                    ));
                    return true;
                }
            }
            return false;
        }

        String sqlVeic = "UPDATE veiculos SET status = 'reservado', reservado_ate = DATE_ADD(NOW(), INTERVAL 48 HOUR) "
                + "WHERE id = ? AND status = 'disponivel' AND is_actived = 's'";
        String sqlCli = "UPDATE clientes SET situacao = 'cliente_reserva' WHERE id = ? AND situacao <> 'cliente_comprou'";
        String sqlHist = "INSERT INTO historico_atendimento (funcionarios_id, cliente_id, dt_atend, nota) "
                + "VALUES (?, ?, NOW(), ?)";

        try (Connection conn = DatabaseConfig.getConnection()) {
            conn.setAutoCommit(false);
            try {
                try (PreparedStatement s1 = conn.prepareStatement(sqlVeic)) {
                    s1.setInt(1, veiculoId);
                    if (s1.executeUpdate() == 0) {
                        conn.rollback();
                        return false;
                    }
                }
                try (PreparedStatement s2 = conn.prepareStatement(sqlCli)) {
                    s2.setInt(1, clienteId);
                    s2.executeUpdate();
                }
                try (PreparedStatement s3 = conn.prepareStatement(sqlHist)) {
                    s3.setInt(1, funcionarioId);
                    s3.setInt(2, clienteId);
                    s3.setString(3, "Veículo #" + veiculoId + " reservado por 48h.");
                    s3.executeUpdate();
                }
                conn.commit();
                return true;
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        }
    }

    public int registrarVendaTransacional(
            int veiculoId, int clienteId, int funcionarioId, double valorTotal, String formaPagamento
    ) throws SQLException {
        if (USE_MEMORY) {
            for (int i = 0; i < memVeiculos.size(); i++) {
                Veiculo v = memVeiculos.get(i);
                boolean vendavel = "disponivel".equalsIgnoreCase(v.getStatus()) || "reservado".equalsIgnoreCase(v.getStatus());
                if (v.getId() == veiculoId && vendavel) {
                    memVeiculos.set(i, Veiculo.criarPorCategoria(
                            v.getCategoria(), v.getId(), v.getMarca(), v.getModelo(), v.getAno(),
                            v.getNumeroDeSerie(), v.getPotencia(), v.getValor(), v.getKm(),
                            "vendido", v.getCondicao(), v.isAtivo()
                    ));
                    int vendaId = seqVenda.incrementAndGet();
                    Map<String, String> venda = new LinkedHashMap<>();
                    venda.put("id", String.valueOf(vendaId));
                    venda.put("dt_venda", LocalDate.now().toString());
                    venda.put("valor_total", String.valueOf(valorTotal));
                    venda.put("forma_pagamento", formaPagamento.toLowerCase());
                    venda.put("funcionarios_id", String.valueOf(funcionarioId));
                    venda.put("cliente_id", String.valueOf(clienteId));
                    venda.put("veiculos_id", String.valueOf(veiculoId));
                    memVendas.add(0, venda);
                    return vendaId;
                }
            }
            return -1;
        }

        String sqlTravaVeic = "UPDATE veiculos SET status = 'vendido', reservado_ate = NULL "
                + "WHERE id = ? AND status IN ('disponivel', 'reservado') AND is_actived = 's'";
        String sqlVenda = "INSERT INTO vendas (dt_venda, valor_total, forma_pagamento, funcionarios_id, cliente_id, veiculos_id) "
                + "VALUES (CURDATE(), ?, ?, ?, ?, ?)";
        String sqlCli = "UPDATE clientes SET situacao = 'cliente_comprou' WHERE id = ?";
        String sqlHist = "INSERT INTO historico_atendimento (funcionarios_id, cliente_id, dt_atend, nota) "
                + "VALUES (?, ?, NOW(), ?)";

        try (Connection conn = DatabaseConfig.getConnection()) {
            conn.setAutoCommit(false);
            try {
                try (PreparedStatement s1 = conn.prepareStatement(sqlTravaVeic)) {
                    s1.setInt(1, veiculoId);
                    if (s1.executeUpdate() == 0) {
                        conn.rollback();
                        return -1;
                    }
                }

                int vendaId;
                try (PreparedStatement s2 = conn.prepareStatement(sqlVenda, Statement.RETURN_GENERATED_KEYS)) {
                    s2.setDouble(1, valorTotal);
                    s2.setString(2, formaPagamento.toLowerCase());
                    s2.setInt(3, funcionarioId);
                    s2.setInt(4, clienteId);
                    s2.setInt(5, veiculoId);
                    s2.executeUpdate();
                    try (ResultSet keys = s2.getGeneratedKeys()) {
                        vendaId = keys.next() ? keys.getInt(1) : -1;
                    }
                }

                try (PreparedStatement s3 = conn.prepareStatement(sqlCli)) {
                    s3.setInt(1, clienteId);
                    s3.executeUpdate();
                }

                try (PreparedStatement s4 = conn.prepareStatement(sqlHist)) {
                    s4.setInt(1, funcionarioId);
                    s4.setInt(2, clienteId);
                    s4.setString(3, "Venda #" + vendaId + " concluída (veículo #" + veiculoId + ").");
                    s4.executeUpdate();
                }

                conn.commit();
                return vendaId;
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        }
    }

    public List<Map<String, String>> listarClientes() throws SQLException {
        if (USE_MEMORY) {
            return new ArrayList<>(memClientes);
        }

        String sql = "SELECT id, nome, email, cpf, numero, situacao, descricao, endereco FROM clientes ORDER BY id DESC";
        List<Map<String, String>> lista = new ArrayList<>();

        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                Map<String, String> c = new LinkedHashMap<>();
                c.put("id", String.valueOf(rs.getInt("id")));
                c.put("nome", rs.getString("nome"));
                c.put("email", rs.getString("email"));
                c.put("cpf", rs.getString("cpf"));
                c.put("numero", rs.getString("numero"));
                c.put("situacao", rs.getString("situacao"));
                c.put("descricao", rs.getString("descricao"));
                c.put("endereco", rs.getString("endereco"));
                lista.add(c);
            }
        }
        return lista;
    }

    public int inserirCliente(
            String nome, String email, String cpf, String numero, String situacao, String descricao, String endereco
    ) throws SQLException {
        if (USE_MEMORY) {
            int id = seqCli.incrementAndGet();
            Map<String, String> c = new LinkedHashMap<>();
            c.put("id", String.valueOf(id));
            c.put("nome", nome);
            c.put("email", email);
            c.put("cpf", cpf);
            c.put("numero", numero);
            c.put("situacao", situacao);
            c.put("descricao", descricao);
            c.put("endereco", endereco);
            memClientes.add(0, c);
            return id;
        }

        String sql = "INSERT INTO clientes (nome, email, cpf, numero, situacao, descricao, endereco) VALUES (?, ?, ?, ?, ?, ?, ?)";

        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setString(1, nome);
            stmt.setString(2, email);
            stmt.setString(3, (cpf == null || cpf.isBlank()) ? null : cpf);
            stmt.setString(4, numero);
            stmt.setString(5, situacao);
            stmt.setString(6, descricao);
            stmt.setString(7, endereco);
            stmt.executeUpdate();

            try (ResultSet keys = stmt.getGeneratedKeys()) {
                return keys.next() ? keys.getInt(1) : -1;
            }
        }
    }

    public int inserirAtendimento(int funcionarioId, int clienteId, String nota) throws SQLException {
        if (USE_MEMORY) {
            return seqAtend.incrementAndGet();
        }

        String sql = "INSERT INTO historico_atendimento (funcionarios_id, cliente_id, dt_atend, nota) VALUES (?, ?, NOW(), ?)";

        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setInt(1, funcionarioId);
            stmt.setInt(2, clienteId);
            stmt.setString(3, nota);
            stmt.executeUpdate();

            try (ResultSet keys = stmt.getGeneratedKeys()) {
                return keys.next() ? keys.getInt(1) : -1;
            }
        }
    }

    public List<Map<String, String>> listarAtendimentos() throws SQLException {
        String sql = "SELECT id, funcionarios_id, cliente_id, dt_atend, nota FROM historico_atendimento ORDER BY dt_atend DESC, id DESC";
        List<Map<String, String>> lista = new ArrayList<>();
        if (USE_MEMORY) return lista;

        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                Map<String, String> h = new LinkedHashMap<>();
                h.put("id", String.valueOf(rs.getInt("id")));
                h.put("funcionarios_id", String.valueOf(rs.getInt("funcionarios_id")));
                h.put("cliente_id", String.valueOf(rs.getInt("cliente_id")));
                h.put("dt_atend", rs.getTimestamp("dt_atend").toInstant().toString());
                h.put("nota", rs.getString("nota"));
                lista.add(h);
            }
        }
        return lista;
    }

    public boolean alternarStatusFuncionario(int id) throws SQLException {
        String sql = "UPDATE funcionarios SET "
                + "is_actived = CASE WHEN is_actived = 's' THEN 'n' ELSE 's' END, "
                + "dt_demissao = CASE WHEN is_actived = 's' THEN NOW() ELSE NULL END "
                + "WHERE id = ?";
        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {
            stmt.setInt(1, id);
            return stmt.executeUpdate() > 0;
        }
    }

    public List<Funcionario> listarFuncionarios() throws SQLException {
        if (USE_MEMORY) {
            List<Funcionario> lista = new ArrayList<>();
            for (FuncRecord r : memFuncionarios) lista.add(r.func());
            return lista;
        }

        String sql = "SELECT id, nome, usuario, email, funcao, is_actived FROM funcionarios ORDER BY id ASC";
        List<Funcionario> lista = new ArrayList<>();

        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                lista.add(Funcionario.criarPorFuncao(
                        rs.getInt("id"),
                        rs.getString("nome"),
                        rs.getString("usuario"),
                        rs.getString("email"),
                        rs.getString("funcao"),
                        "s".equalsIgnoreCase(rs.getString("is_actived"))
                ));
            }
        }
        return lista;
    }

    public int inserirFuncionario(String nome, String usuario, String email, String senhaPlana, String funcao) throws SQLException {
        String senhaHash = PasswordHasher.hash(senhaPlana);
        if (USE_MEMORY) {
            int id = seqFunc.incrementAndGet();
            Funcionario f = Funcionario.criarPorFuncao(id, nome, usuario.toLowerCase(), email, funcao, true);
            memFuncionarios.add(new FuncRecord(f, senhaHash));
            return id;
        }

        String sql = "INSERT INTO funcionarios (nome, usuario, email, senha, funcao, is_actived) VALUES (?, ?, ?, ?, ?, 's')";

        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            stmt.setString(1, nome);
            stmt.setString(2, usuario.toLowerCase());
            stmt.setString(3, (email == null || email.isBlank()) ? null : email.toLowerCase());
            stmt.setString(4, senhaHash);
            stmt.setString(5, "gerente".equalsIgnoreCase(funcao) ? "gerente" : "vendedor");
            stmt.executeUpdate();

            try (ResultSet keys = stmt.getGeneratedKeys()) {
                return keys.next() ? keys.getInt(1) : -1;
            }
        }
    }

    public List<Map<String, String>> listarVendas() throws SQLException {
        if (USE_MEMORY) {
            return new ArrayList<>(memVendas);
        }

        String sql = "SELECT id, dt_venda, valor_total, forma_pagamento, funcionarios_id, cliente_id, veiculos_id "
                + "FROM vendas ORDER BY dt_venda DESC, id DESC";
        List<Map<String, String>> lista = new ArrayList<>();

        try (Connection conn = DatabaseConfig.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                Map<String, String> v = new LinkedHashMap<>();
                v.put("id", String.valueOf(rs.getInt("id")));
                v.put("dt_venda", String.valueOf(rs.getDate("dt_venda")));
                v.put("valor_total", String.valueOf(rs.getDouble("valor_total")));
                v.put("forma_pagamento", rs.getString("forma_pagamento"));
                v.put("funcionarios_id", String.valueOf(rs.getInt("funcionarios_id")));
                v.put("cliente_id", String.valueOf(rs.getInt("cliente_id")));
                v.put("veiculos_id", String.valueOf(rs.getInt("veiculos_id")));
                lista.add(v);
            }
        }
        return lista;
    }
}
