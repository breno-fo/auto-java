<?php
declare(strict_types=1);

namespace AutoJava\Model;

/**
 * Subclasse Moto — herda de Veiculo e define a regra de taxa de documentação para motocicletas.
 */
class Moto extends Veiculo
{
    public function getCategoria(): string { return 'moto'; }

    public function calcularTaxaDocumentacao(): float
    {
        // Motos possuem taxa de documentação reduzida em relação a carros e utilitários
        return strtolower($this->getCondicao()) === 'novo' ? 600.0 : 350.0;
    }
}
