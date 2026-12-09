package autojava.model;

/**
 * Classe abstrata base para Funcionários (Abstração + Encapsulamento).
 * As subclasses Gerente e Vendedor aplicam Herança e Polimorfismo
 * para definir suas permissões específicas no sistema.
 */
public abstract class Funcionario {
    private final int id;
    private final String nome;
    private final String usuario;
    private final String email;
    private final boolean ativo;

    protected Funcionario(int id, String nome, String usuario, String email, boolean ativo) {
        this.id = id;
        this.nome = nome;
        this.usuario = usuario;
        this.email = email;
        this.ativo = ativo;
    }

    // Métodos polimórficos implementados por cada perfil
    public abstract String getFuncao();
    public abstract boolean podeAlterarEstoque();
    public abstract boolean podeExcluirVeiculo();
    public abstract boolean podeGerenciarEquipe();

    public int getId() { return id; }
    public String getNome() { return nome; }
    public String getUsuario() { return usuario; }
    public String getEmail() { return email; }
    public boolean isAtivo() { return ativo; }

    public static Funcionario criarPorFuncao(int id, String nome, String usuario, String email, String funcao, boolean ativo) {
        if ("gerente".equalsIgnoreCase(funcao)) {
            return new Gerente(id, nome, usuario, email, ativo);
        }
        return new Vendedor(id, nome, usuario, email, ativo);
    }
}
