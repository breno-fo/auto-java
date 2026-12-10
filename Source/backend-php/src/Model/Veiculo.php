<?php
declare(strict_types=1);

namespace AutoJava\Model;

/**
 * Classe abstrata base de Veículo (Abstração + Encapsulamento).
 *
 * Todo veículo da concessionária compartilha atributos comuns (modelo, ano, chassi, valor, km),
 * mas cada categoria concreta (Carro, Moto, Utilitario) implementa sua própria regra polimórfica
 * de taxa de documentação (calcularTaxaDocumentacao).
 */
abstract class Veiculo
{
    public function __construct(
        private readonly int $id,
        private readonly ?string $marca,
        private readonly string $modelo,
        private readonly int $ano,
        private readonly string $numeroDeSerie,
        private readonly ?string $potencia,
        private readonly float $valor,
        private readonly float $km,
        private readonly string $status,
        private readonly string $condicao,
        private readonly bool $ativo,
    ) {}

    // Métodos polimórficos implementados por Carro, Moto e Utilitario
    abstract public function getCategoria(): string;
    abstract public function calcularTaxaDocumentacao(): float;

    public function getCondicao(): string { return $this->condicao; }

    /**
     * Serializa o veículo exatamente no contrato JSON esperado pelo Frontend Vue.js.
     */
    public function toArray(): array
    {
        return [
            'id'                => $this->id,
            'marca'             => $this->marca ?? '',
            'modelo'            => $this->modelo,
            'categoria'         => $this->getCategoria(),
            'ano'               => $this->ano,
            'numero_de_serie'   => $this->numeroDeSerie,
            'potencia'          => $this->potencia ?? '',
            'valor'             => $this->valor,
            'km'                => $this->km,
            'status'            => $this->status,
            'condicao'          => $this->condicao,
            'taxa_documentacao' => $this->calcularTaxaDocumentacao(),
            'is_actived'        => $this->ativo ? 's' : 'n',
        ];
    }

    /**
     * Método Fábrica (Factory Method): recebe uma linha vinda do MySQL
     * e devolve automaticamente um objeto Carro, Moto ou Utilitario.
     */
    public static function criarPorCategoria(array $row): self
    {
        $cat = strtolower((string) ($row['categoria'] ?? 'carro'));

        // Argumentos comuns na mesma ordem do construtor da classe Veiculo
        $args = [
            (int) $row['id'],
            $row['marca'] !== null ? (string) $row['marca'] : null,
            (string) $row['modelo'],
            (int) $row['ano'],
            (string) $row['numero_de_serie'],
            $row['potencia'] !== null ? (string) $row['potencia'] : null,
            (float) $row['valor'],
            (float) $row['km'],
            (string) $row['status'],
            (string) $row['condicao'],
            strtolower((string) ($row['is_actived'] ?? 's')) === 's',
        ];

        // Expressão match (PHP 8+): alternativa moderna e estrita ao switch
        return match ($cat) {
            'moto'       => new Moto(...$args),
            'utilitario' => new Utilitario(...$args),
            default      => new Carro(...$args),
        };
    }
}
