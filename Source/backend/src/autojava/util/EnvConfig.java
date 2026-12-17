package autojava.util;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

/**
 * Leitura centralizada de variáveis de ambiente com fallback para arquivos .env locais.
 * Ordem de prioridade: variável de ambiente do sistema -> .env local -> valor padrão.
 */
public final class EnvConfig {
    private static final List<String> ENV_PATHS = List.of(
            ".env",
            "Source/.env",
            "../.env",
            "backend-php/.env",
            "../backend-php/.env"
    );

    private EnvConfig() {}

    public static String get(String key) {
        return get(key, null);
    }

    public static String get(String key, String fallback) {
        String env = System.getenv(key);
        if (env != null && !env.isBlank()) {
            return env.trim();
        }
        for (String caminho : ENV_PATHS) {
            try {
                Path p = Path.of(caminho);
                if (!Files.exists(p)) continue;
                for (String linha : Files.readAllLines(p, StandardCharsets.UTF_8)) {
                    String t = linha.trim();
                    if (t.isEmpty() || t.startsWith("#")) continue;
                    int eq = t.indexOf('=');
                    if (eq > 0 && t.substring(0, eq).trim().equals(key)) {
                        String val = t.substring(eq + 1).trim();
                        if ((val.startsWith("\"") && val.endsWith("\""))
                                || (val.startsWith("'") && val.endsWith("'"))) {
                            val = val.substring(1, val.length() - 1);
                        }
                        if (!val.isBlank()) {
                            return val;
                        }
                    }
                }
            } catch (Exception ignored) {
                // Ignora arquivo .env inacessível
            }
        }
        return fallback;
    }
}
