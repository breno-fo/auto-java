import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.HashMap;
import java.util.Map;

public class ServerLogin {
    private static final String DB_URL = "jdbc:mysql://localhost:3306/conserc_db";
    private static final String DB_USER = "root";
    private static final String DB_PASSWORD = "";

    public static void main(String[] args) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(8080), 0);

        server.createContext("/login", ServerLogin::processarLogin);
        server.createContext("/", ServerLogin::servirArquivoHtml);

        server.setExecutor(null);
        server.start();
        System.out.println("Server iniciou na porta 8080: http://localhost:8080/login/index.html");
    }

    private static void processarLogin(HttpExchange exchange) throws IOException {
        if (!"POST".equalsIgnoreCase(exchange.getRequestMethod())) {
            exchange.sendResponseHeaders(405, -1);
            exchange.close();
            return;
        }

        String corpo = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        Map<String, String> dados = lerFormulario(corpo);

        String usuario = dados.getOrDefault("usuario", "").trim();
        String senha = dados.getOrDefault("senha", "").trim();

        String sql = "SELECT id, nome, funcao, is_actived FROM funcionarios WHERE usuario = ? AND senha = ?";

        try (Connection conn = DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, usuario);
            stmt.setString(2, senha);

            try (ResultSet rs = stmt.executeQuery()) {
                if (rs.next()) {
                    String ativo = rs.getString("is_actived");
                    String funcao = rs.getString("funcao");

                    if (!"s".equalsIgnoreCase(ativo) && !"1".equalsIgnoreCase(ativo)) {
                        redirecionar(exchange, "/login/index.html?erro=1");
                        return;
                    }

                    if ("GERENTE".equalsIgnoreCase(funcao)) {
                        redirecionar(exchange, "/gerente/index.html");
                    } else if ("VENDEDOR".equalsIgnoreCase(funcao) || "FUNCIONARIO".equalsIgnoreCase(funcao)) {
                        redirecionar(exchange, "/vendedor/index.html");
                    } else {
                        redirecionar(exchange, "/login/index.html?erro=1");
                    }
                } else {
                    redirecionar(exchange, "/login/index.html?erro=1");
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
            redirecionar(exchange, "/login/index.html?erro=1");
        }
    }

    private static void servirArquivoHtml(HttpExchange exchange) throws IOException {
        String caminho = exchange.getRequestURI().getPath();
        if (caminho.equals("/")) {
            caminho = "/login/index.html";
        }

        // Busca relativa à pasta onde o servidor foi iniciado (ex: Source)
        // Aceita /login/index.html ou /Login/index.html
        String caminhoRelativo = caminho.substring(1);
        Path arquivo = Path.of(caminhoRelativo).normalize();
        if (!Files.exists(arquivo) && caminhoRelativo.startsWith("login/")) {
            arquivo = Path.of("Login" + caminhoRelativo.substring(5)).normalize();
        }

        if (!Files.exists(arquivo) || Files.isDirectory(arquivo)) {
            byte[] naoEncontrado = "404 Not Found".getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(404, naoEncontrado.length);
            exchange.getResponseBody().write(naoEncontrado);
            exchange.close();
            return;
        }

        byte[] conteudo = Files.readAllBytes(arquivo);
        exchange.getResponseHeaders().set("Content-Type", "text/html; charset=UTF-8");
        exchange.sendResponseHeaders(200, conteudo.length);
        exchange.getResponseBody().write(conteudo);
        exchange.close();
    }

    private static void redirecionar(HttpExchange exchange, String destino) throws IOException {
        exchange.getResponseHeaders().set("Location", destino);
        exchange.sendResponseHeaders(302, -1);
        exchange.close();
    }

    private static Map<String, String> lerFormulario(String corpo) {
        Map<String, String> mapa = new HashMap<>();
        if (corpo == null || corpo.isEmpty()) {
            return mapa;
        }

        for (String par : corpo.split("&")) {
            String[] partes = par.split("=", 2);
            if (partes.length == 2) {
                String chave = URLDecoder.decode(partes[0], StandardCharsets.UTF_8);
                String valor = URLDecoder.decode(partes[1], StandardCharsets.UTF_8);
                mapa.put(chave, valor);
            }
        }
        return mapa;
    }
}
