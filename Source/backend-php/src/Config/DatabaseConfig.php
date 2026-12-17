<?php
declare(strict_types=1);

namespace AutoJava\Config;

use PDO;

/**
 * Classe responsável por centralizar a conexão com o banco de dados MySQL via PDO.
 *
 * Por que usar "final" e construtor privado?
 * - "final" impede que outra classe herde dela por engano.
 * - Construtor privado impede fazer "new DatabaseConfig()", pois só usamos o método estático getConnection().
 */
final class DatabaseConfig
{
    private function __construct() {}

    /**
     * Abre e devolve uma conexão PDO configurada com boas práticas de segurança.
     */
    public static function getConnection(): PDO
    {
        // Lê configurações de variáveis de ambiente (nunca deixe senhas reais de produção fixas no código!)
        $host = getenv('AUTOJAVA_DB_HOST') ?: '127.0.0.1';
        $port = getenv('AUTOJAVA_DB_PORT') ?: '3306';
        $db   = getenv('AUTOJAVA_DB_NAME') ?: 'conserc_db';
        $user = getenv('AUTOJAVA_DB_USER') ?: 'root';

        // Compatibilidade com AUTOJAVA_DB_URL (formato jdbc:mysql://host:port/db) compartilhado com Java
        $jdbcUrl = getenv('AUTOJAVA_DB_URL');
        if ($jdbcUrl !== false && preg_match('#mysql://([^:/]+)(?::(\d+))?/([^?]+)#i', $jdbcUrl, $m)) {
            $host = $m[1];
            if (!empty($m[2])) {
                $port = $m[2];
            }
            $db = $m[3];
        }

        // getenv() retorna false quando a variável não existe; se existir vazia (""), respeitamos
        $pass = getenv('AUTOJAVA_DB_PASSWORD');
        if ($pass === false) {
            $pass = getenv('AUTOJAVA_DB_PASS');
        }
        $pass = ($pass === false) ? '' : $pass;

        // DSN = Data Source Name (string de conexão com charset utf8mb4 para acentos e emojis)
        $dsn = "mysql:host={$host};port={$port};dbname={$db};charset=utf8mb4";

        return new PDO($dsn, $user, $pass, [
            // Lança exceção em qualquer erro SQL (facilita rollback de transações e logs)
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            // Retorna cada linha do SELECT como array associativo (['id' => 1, 'nome' => '...'])
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            // Segurança crítica: força Prepared Statements nativos no MySQL (proteção real contra SQL Injection)
            PDO::ATTR_EMULATE_PREPARES   => false,
        ]);
    }
}
