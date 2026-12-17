package autojava.config;

import autojava.util.EnvConfig;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * Configuração centralizada do banco de dados MySQL.
 *
 * Boa prática de segurança: credenciais são lidas de variáveis de ambiente
 * ou arquivo .env local (AUTOJAVA_DB_URL, AUTOJAVA_DB_USER, AUTOJAVA_DB_PASSWORD)
 * para nunca expor senhas reais de produção no código-fonte.
 */
public final class DatabaseConfig {
    private static final String DB_URL = getEnvOrDefault(
            "AUTOJAVA_DB_URL",
            "jdbc:mysql://localhost:3306/conserc_db?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=America/Sao_Paulo"
    );
    private static final String DB_USER = getEnvOrDefault("AUTOJAVA_DB_USER", "root");
    private static final String DB_PASSWORD = getPassword();

    private DatabaseConfig() {}

    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(DB_URL, DB_USER, DB_PASSWORD);
    }

    private static String getEnvOrDefault(String key, String fallback) {
        String val = EnvConfig.get(key);
        return (val != null && !val.isBlank()) ? val : fallback;
    }

    private static String getPassword() {
        String p1 = EnvConfig.get("AUTOJAVA_DB_PASSWORD");
        if (p1 != null) return p1;
        String p2 = EnvConfig.get("AUTOJAVA_DB_PASS");
        return p2 != null ? p2 : "";
    }
}
