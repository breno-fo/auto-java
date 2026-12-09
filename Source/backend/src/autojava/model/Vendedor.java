package autojava.model;

/**
 * Perfil Vendedor (Herança de Funcionario + Polimorfismo de permissões).
 */
public class Vendedor extends Funcionario {
    public Vendedor(int id, String nome, String usuario, String email, boolean ativo) {
        super(id, nome, usuario, email, ativo);
    }

    @Override
    public String getFuncao() {
        return "vendedor";
    }

    @Override
    public boolean podeAlterarEstoque() {
        return false;
    }

    @Override
    public boolean podeExcluirVeiculo() {
        return false;
    }

    @Override
    public boolean podeGerenciarEquipe() {
        return false;
    }
}
