<?php
declare(strict_types=1);

namespace AutoJava\Security;

use AutoJava\Model\Funcionario;

/**
 * Serviço responsável por criar e validar tokens JWT (JSON Web Token) com assinatura HS256.
 *
 * Um JWT tem 3 partes separadas por ponto: HEADER.PAYLOAD.ASSINATURA
 * - HEADER: algoritmo usado (HS256)
 * - PAYLOAD: dados do usuário autenticado (id, usuario, nome, funcao, exp)
 * - ASSINATURA: garante que ninguém alterou o payload no navegador (ex.: mudar vendedor -> gerente)
 */
final class TokenService
{
    // Tempo de validade da sessão: 8 horas (em segundos)
    private const EXPIRATION_SECONDS = 8 * 60 * 60;

    private function __construct() {}

    /**
     * Gera um JWT assinado para o funcionário que acabou de fazer login.
     */
    public static function generateToken(Funcionario $funcionario): string
    {
        // 1. Cabeçalho do JWT em Base64URL
        $header = self::base64UrlEncode(json_encode([
            'alg' => 'HS256',
            'typ' => 'JWT',
        ], JSON_THROW_ON_ERROR));

        // 2. Dados da sessão (nunca coloque senha ou dados sensíveis aqui, pois Base64 pode ser lido)
        $payload = self::base64UrlEncode(json_encode([
            'id'      => $funcionario->getId(),
            'usuario' => $funcionario->getUsuario(),
            'nome'    => $funcionario->getNome(),
            'funcao'  => $funcionario->getFuncao(),
            'exp'     => time() + self::EXPIRATION_SECONDS,
        ], JSON_THROW_ON_ERROR));

        // 3. Assina "header.payload" usando HMAC-SHA256 com a chave secreta do servidor
        $signingInput = "{$header}.{$payload}";
        $signature = self::base64UrlEncode(hash_hmac('sha256', $signingInput, self::getSecret(), true));

        return "{$signingInput}.{$signature}";
    }

    /**
     * Valida a assinatura e a validade (expiração) de um JWT recebido no header Authorization.
     * Retorna os dados do payload se for válido, ou null se for inválido/expirado/adulterado.
     *
     * @return array{id:int, usuario:string, nome:string, funcao:string, exp:int}|null
     */
    public static function verifyToken(?string $token): ?array
    {
        if ($token === null || trim($token) === '') {
            return null;
        }

        // Um JWT válido sempre possui exatamente 3 blocos separados por "."
        $parts = explode('.', $token);
        if (count($parts) !== 3) {
            return null;
        }

        [$encodedHeader, $encodedPayload, $encodedSig] = $parts;

        // Recalcula a assinatura esperada e compara em tempo constante (hash_equals)
        $signingInput = "{$encodedHeader}.{$encodedPayload}";
        $expectedSig = self::base64UrlEncode(hash_hmac('sha256', $signingInput, self::getSecret(), true));

        if (!hash_equals($expectedSig, $encodedSig)) {
            return null; // Token adulterado ou assinado com outra chave
        }

        // Decodifica o JSON do payload
        $decoded = self::base64UrlDecode($encodedPayload);
        if ($decoded === false) {
            return null;
        }

        $claims = json_decode($decoded, true);
        if (!is_array($claims) || !isset($claims['id'], $claims['funcao'], $claims['exp'])) {
            return null;
        }

        // Verifica se o token já passou da data/hora de expiração
        if (time() > (int) $claims['exp']) {
            return null;
        }

        return [
            'id'      => (int) $claims['id'],
            'usuario' => (string) ($claims['usuario'] ?? ''),
            'nome'    => (string) ($claims['nome'] ?? ''),
            'funcao'  => (string) $claims['funcao'],
            'exp'     => (int) $claims['exp'],
        ];
    }

    /**
     * Obtém a chave secreta para assinar os tokens.
     * Em produção, defina a variável de ambiente AUTOJAVA_JWT_SECRET com pelo menos 32 caracteres.
     */
    private static function getSecret(): string
    {
        $envSecret = getenv('AUTOJAVA_JWT_SECRET');
        if ($envSecret !== false && strlen($envSecret) >= 32) {
            return $envSecret;
        }
        // Fallback apenas para testes locais em desenvolvimento
        return hash('sha256', 'autojava-php-dev-secret-change-in-prod', true);
    }

    /**
     * Codificação Base64URL (padrão RFC 7519 do JWT: troca +/ por -_ e remove "=").
     */
    private static function base64UrlEncode(string $data): string
    {
        return rtrim(strtr(base64_encode($data), '+/', '-_'), '=');
    }

    /**
     * Decodificação Base64URL inversa.
     */
    private static function base64UrlDecode(string $data): string|false
    {
        $padding = strlen($data) % 4;
        if ($padding > 0) {
            $data .= str_repeat('=', 4 - $padding);
        }
        return base64_decode(strtr($data, '-_', '+/'), true);
    }
}
