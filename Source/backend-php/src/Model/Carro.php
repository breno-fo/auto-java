<?php
declare(strict_types=1);

namespace AutoJava\Model;

/**
 * Subclasse Carro — herda de Veiculo e define a regra de taxa de documentação para automóveis.
 */
class Carro extends Veiculo
{
    public function getCategoria(): string { return 'carro'; }

    public function calcularTaxaDocumentacao(): float
    {
        // Carro 0 km tem custo de emplacamento maior do que transferência de seminovo/usado
        return strtolower($this->getCondicao()) === 'novo' ? 1200.0 : 650.0;
    }
}
