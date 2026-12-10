<?php
declare(strict_types=1);

namespace AutoJava\Security;

/**
 * Utilitário de segurança para gerar e verificar hashes de senhas.
 *
 * Regra de ouro de segurança:
 * NUNCA salve senhas em texto puro no banco. Mesmo se o banco vazar,
 * o invasor não consegue descobrir a senha original a partir do hash.
 */
final class PasswordHasher
{
    private function __construct() {}

    /**
     * Gera um hash seguro (BCrypt por padrão no PHP) com salt aleatório automático.
     */
    public static function hash(string $plainPassword): string
    {
        return password_hash($plainPassword, PASSWORD_DEFAULT);
    }

    /**
     * Compara a senha digitada no login com o valor armazenado na coluna "senha" do MySQL.
     */
    public static function verify(string $plainPassword, string $storedValue): bool
    {
        // Rejeita imediatamente se a senha digitada ou o valor do banco estiverem vazios
        if ($plainPassword === '' || trim($storedValue) === '') {
            return false;
        }

        // Caso 1: Hash moderno gerado pelo PHP (BCrypt "$2y$" ou Argon2 "$argon2")
        if (str_starts_with($storedValue, '$2y$') || str_starts_with($storedValue, '$argon2')) {
            return password_verify($plainPassword, $storedValue);
        }

        // Caso 2: Compatibilidade com hash PBKDF2 gerado pelo nosso backend Java
        // Formato: pbkdf2$<iteracoes>$<saltBase64>$<hashBase64>
        if (str_starts_with($storedValue, 'pbkdf2$')) {
            $parts = explode('$', $storedValue);
            if (count($parts) !== 4) {
                return false;
            }
            $iterations = (int) $parts[1];
            $salt = base64_decode($parts[2], true);
            $expected = base64_decode($parts[3], true);
            if ($salt === false || $expected === false) {
                return false;
            }

            // Recalcula o PBKDF2 com o mesmo salt e compara em tempo constante (contra timing attacks)
            $actual = hash_pbkdf2('sha256', $plainPassword, $salt, $iterations, strlen($expected), true);
            return hash_equals($expected, $actual);
        }

        // Caso 3: Compatibilidade temporária para os usuários de teste iniciais ('1234')
        // hash_equals() evita vazamento de informação pelo tempo de comparação
        return hash_equals($storedValue, $plainPassword);
    }
}
