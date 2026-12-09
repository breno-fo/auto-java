package autojava.model;

/**
 * Perfil Gerente (Herança de Funcionario + Polimorfismo de permissões).
 */
public class Gerente extends Funcionario {
    public Gerente(int id, String nome, String usuario, String email, boolean ativo) {
        super(id, nome, usuario, email, ativo);
    }

    @Override
    public String getFuncao() {
        return "gerente";
    }

    @Override
    public boolean podeAlterarEstoque() {
        return true;
    }

    @Override
    public boolean podeExcluirVeiculo() {
        return true;
    }

    @Override
    public boolean podeGerenciarEquipe() {
        return true;
    }
}
