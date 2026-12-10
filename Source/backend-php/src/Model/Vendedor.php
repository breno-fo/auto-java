<?php
declare(strict_types=1);

namespace AutoJava\Model;

/**
 * Subclasse Vendedor — aplica Herança ("extends Funcionario") e Polimorfismo.
 *
 * O Vendedor consulta estoque, faz reservas e atende clientes,
 * mas NÃO pode alterar preços, excluir veículos nem gerenciar outros funcionários.
 */
class Vendedor extends Funcionario
{
    public function getFuncao(): string { return 'vendedor'; }
    public function podeAlterarEstoque(): bool { return false; }
    public function podeExcluirVeiculo(): bool { return false; }
    public function podeGerenciarEquipe(): bool { return false; }
}
