<?php
declare(strict_types=1);

namespace AutoJava\Model;

/**
 * Subclasse Gerente — aplica Herança ("extends Funcionario") e Polimorfismo.
 *
 * O Gerente tem acesso total: cadastra/edita/exclui veículos e gerencia a equipe.
 */
class Gerente extends Funcionario
{
    public function getFuncao(): string { return 'gerente'; }
    public function podeAlterarEstoque(): bool { return true; }
    public function podeExcluirVeiculo(): bool { return true; }
    public function podeGerenciarEquipe(): bool { return true; }
}
