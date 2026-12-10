<?php
// Ativa tipagem estrita no PHP 8.3: evita conversões silenciosas de tipos (ex.: string virando int sem querer)
declare(strict_types=1);

/**
 * Autoloader PSR-4 simples em PHP puro (sem precisar instalar Composer para rodar).
 *
 * Como funciona:
 * Toda vez que o PHP encontra um "use AutoJava\Model\Gerente", ele chama esta função
 * automaticamente para localizar e carregar o arquivo "src/Model/Gerente.php".
 */
spl_autoload_register(function (string $class): void {
    // Prefixo raiz do nosso projeto (equivalente ao pacote "autojava" no Java)
    $prefix = 'AutoJava\\';

    // Se a classe não começar com "AutoJava\", ignoramos (pode ser de outra biblioteca)
    if (!str_starts_with($class, $prefix)) {
        return;
    }

    // Remove o prefixo "AutoJava\" deixando apenas o caminho relativo (ex.: "Model\Gerente")
    $relative = substr($class, strlen($prefix));

    // Troca a barra invertida "\" de namespace pela barra "/" de diretório e adiciona ".php"
    $file = __DIR__ . '/' . str_replace('\\', '/', $relative) . '.php';

    // Carrega o arquivo apenas uma vez se ele realmente existir no disco
    if (is_file($file)) {
        require_once $file;
    }
});
