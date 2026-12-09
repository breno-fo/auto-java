package autojava.security;

import autojava.model.Funcionario;
import autojava.util.JsonUtil;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;

/**
 * Emissão e validação de tokens JWT (HS256 / HMAC-SHA256) em Java puro.
 *
 * Garante que apenas usuários autenticados acessem a API REST e que
 * o cargo ('gerente' ou 'vendedor') não possa ser falsificado no frontend.
 */
public final class TokenService {
    private static final String HMAC_ALG = "HmacSHA256";
    private static final long EXPIRATION_SECONDS = 8 * 60 * 60; // 8 horas
    private static final byte[] SECRET = initSecret();

    private TokenService() {}

    public record TokenPayload(int id, String usuario, String nome, String funcao, long exp) {}

    public static String generateToken(Funcionario funcionario) {
        String headerJson = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
        long exp = Instant.now().getEpochSecond() + EXPIRATION_SECONDS;

        String payloadJson = "{"
                + "\"id\":" + funcionario.getId() + ","
                + "\"usuario\":" + JsonUtil.quote(funcionario.getUsuario()) + ","
                + "\"nome\":" + JsonUtil.quote(funcionario.getNome()) + ","
                + "\"funcao\":" + JsonUtil.quote(funcionario.getFuncao()) + ","
                + "\"exp\":" + exp
                + "}";

        String encodedHeader = base64UrlEncode(headerJson.getBytes(StandardCharsets.UTF_8));
        String encodedPayload = base64UrlEncode(payloadJson.getBytes(StandardCharsets.UTF_8));
        String signingInput = encodedHeader + "." + encodedPayload;
        String signature = base64UrlEncode(hmacSha256(signingInput));

        return signingInput + "." + signature;
    }

    public static TokenPayload verifyToken(String token) {
        if (token == null || token.isBlank()) return null;
        String[] parts = token.split("\\.");
        if (parts.length != 3) return null;

        String signingInput = parts[0] + "." + parts[1];
        byte[] expectedSig = hmacSha256(signingInput);
        byte[] actualSig;
        try {
            actualSig = Base64.getUrlDecoder().decode(parts[2]);
        } catch (IllegalArgumentException e) {
            return null;
        }

        if (!MessageDigest.isEqual(expectedSig, actualSig)) {
            return null;
        }

        String payloadJson = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
        Map<String, String> claims = JsonUtil.parseFlatObject(payloadJson);

        try {
            long exp = Long.parseLong(claims.getOrDefault("exp", "0"));
            if (Instant.now().getEpochSecond() > exp) {
                return null; // Token expirado
            }
            return new TokenPayload(
                    Integer.parseInt(claims.get("id")),
                    claims.getOrDefault("usuario", ""),
                    claims.getOrDefault("nome", ""),
                    claims.getOrDefault("funcao", ""),
                    exp
            );
        } catch (Exception e) {
            return null;
        }
    }

    private static byte[] initSecret() {
        String envSecret = System.getenv("AUTOJAVA_JWT_SECRET");
        if (envSecret != null && envSecret.length() >= 32) {
            return envSecret.getBytes(StandardCharsets.UTF_8);
        }
        // Fallback aleatório por execução em dev (em produção defina AUTOJAVA_JWT_SECRET)
        byte[] randomKey = new byte[32];
        new SecureRandom().nextBytes(randomKey);
        return randomKey;
    }

    private static byte[] hmacSha256(String data) {
        try {
            Mac mac = Mac.getInstance(HMAC_ALG);
            mac.init(new SecretKeySpec(SECRET, HMAC_ALG));
            return mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Erro ao assinar JWT", e);
        }
    }

    private static String base64UrlEncode(byte[] bytes) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
