package autojava.util;

import java.util.HashMap;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Utilitário leve para serialização e leitura de JSON simples em Java puro.
 */
public final class JsonUtil {
    private static final Pattern PAIR_PATTERN = Pattern.compile(
            "\"([^\"]+)\"\\s*:\\s*(?:\"((?:\\\\.|[^\"\\\\])*)\"|(-?\\d+(?:\\.\\d+)?|true|false|null))"
    );

    private JsonUtil() {}

    public static String quote(String value) {
        if (value == null) return "null";
        String escaped = value
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
        return "\"" + escaped + "\"";
    }

    public static String error(String message) {
        return "{\"erro\":" + quote(message) + "}";
    }

    public static Map<String, String> parseFlatObject(String json) {
        Map<String, String> result = new HashMap<>();
        if (json == null || json.isBlank()) return result;

        Matcher matcher = PAIR_PATTERN.matcher(json);
        while (matcher.find()) {
            String key = matcher.group(1);
            String strVal = matcher.group(2);
            String rawVal = matcher.group(3);
            if (strVal != null) {
                result.put(key, unescape(strVal));
            } else if (rawVal != null && !"null".equals(rawVal)) {
                result.put(key, rawVal);
            }
        }
        return result;
    }

    private static String unescape(String s) {
        return s.replace("\\\"", "\"")
                .replace("\\\\", "\\")
                .replace("\\n", "\n")
                .replace("\\r", "\r")
                .replace("\\t", "\t");
    }
}
