<?php
declare(strict_types=1);

namespace AutoJava\Model;

/**
 * Classe abstrata base para todos os Funcionários da concessionária.
 *
 * Pilares de POO aplicados aqui:
 * 1. Abstração: "abstract class" impede criar um "Funcionário genérico" sem cargo definido.
 * 2. Encapsulamento: propriedades "private readonly" protegem os dados contra alterações indevidas.
 * 3. Polimorfismo: métodos abstratos obrigam Gerente e Vendedor a definir suas próprias permissões.
 */
abstract class Funcionario
{
    // Constructor Property Promotion (PHP 8+): declara e inicializa as propriedades direto no construtor
    public function __construct(
        private readonly int $id,
        private readonly string $nome,
        private readonly string $usuario,
        private readonly ?string $email,
        private readonly bool $ativo,
    ) {}

    // Contrato polimórfico: cada subclasse (Gerente ou Vendedor) responde de acordo com seu cargo
    abstract public function getFuncao(): string;
    abstract public function podeAlterarEstoque(): bool;
    abstract public function podeExcluirVeiculo(): bool;
    abstract public function podeGerenciarEquipe(): bool;

    // Getters públicos (leitura controlada dos atributos encapsulados)
    public function getId(): int { return $this->id; }
    public function getNome(): string { return $this->nome; }
    public function getUsuario(): string { return $this->usuario; }
    public function getEmail(): ?string { return $this->email; }
    public function isAtivo(): bool { return $this->ativo; }

    /**
     * Converte o objeto em array pronto para JSON (NUNCA inclui senha!).
     */
    public function toArray(): array
    {
        return [
            'id'         => $this->id,
            'nome'       => $this->nome,
            'usuario'    => $this->usuario,
            'email'      => $this->email,
            'funcao'     => $this->getFuncao(),
            'is_actived' => $this->ativo ? 's' : 'n',
        ];
    }

    /**
     * Método Fábrica (Factory Method): recebe o texto da coluna "funcao" do banco
     * e instancia automaticamente a subclasse correta (Gerente ou Vendedor).
     */
    public static function criarPorFuncao(
        int $id,
        string $nome,
        string $usuario,
        ?string $email,
        string $funcao,
        bool $ativo
    ): self {
        if (strtolower($funcao) === 'gerente') {
            return new Gerente($id, $nome, $usuario, $email, $ativo);
        }
        return new Vendedor($id, $nome, $usuario, $email, $ativo);
    }
}
