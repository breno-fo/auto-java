<?php
declare(strict_types=1);

namespace AutoJava\Model;

/**
 * Subclasse Utilitario — herda de Veiculo e define a regra de taxa para picapes/utilitários.
 */
class Utilitario extends Veiculo
{
    public function getCategoria(): string { return 'utilitario'; }

    public function calcularTaxaDocumentacao(): float
    {
        // Utilitários/picapes têm taxa diferenciada para registro e documentação
        return strtolower($this->getCondicao()) === 'novo' ? 1600.0 : 900.0;
    }
}
