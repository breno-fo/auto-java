package autojava.model;

/**
 * Classe abstrata base de Veículo (Abstração + Encapsulamento).
 * Subclasses Carro, Moto e Utilitario aplicam Herança e Polimorfismo.
 */
public abstract class Veiculo {
    private final int id;
    private final String marca;
    private final String modelo;
    private final int ano;
    private final String numeroDeSerie;
    private final String potencia;
    private final double valor;
    private final double km;
    private final String status;
    private final String condicao;
    private final boolean ativo;

    protected Veiculo(
            int id, String marca, String modelo, int ano, String numeroDeSerie,
            String potencia, double valor, double km, String status, String condicao, boolean ativo
    ) {
        this.id = id;
        this.marca = marca;
        this.modelo = modelo;
        this.ano = ano;
        this.numeroDeSerie = numeroDeSerie;
        this.potencia = potencia;
        this.valor = valor;
        this.km = km;
        this.status = status;
        this.condicao = condicao;
        this.ativo = ativo;
    }

    public abstract String getCategoria();
    public abstract double calcularTaxaDocumentacao();

    public int getId() { return id; }
    public String getMarca() { return marca; }
    public String getModelo() { return modelo; }
    public int getAno() { return ano; }
    public String getNumeroDeSerie() { return numeroDeSerie; }
    public String getPotencia() { return potencia; }
    public double getValor() { return valor; }
    public double getKm() { return km; }
    public String getStatus() { return status; }
    public String getCondicao() { return condicao; }
    public boolean isAtivo() { return ativo; }

    public static Veiculo criarPorCategoria(
            String categoria, int id, String marca, String modelo, int ano, String chassi,
            String potencia, double valor, double km, String status, String condicao, boolean ativo
    ) {
        if ("moto".equalsIgnoreCase(categoria)) {
            return new Moto(id, marca, modelo, ano, chassi, potencia, valor, km, status, condicao, ativo);
        }
        if ("utilitario".equalsIgnoreCase(categoria)) {
            return new Utilitario(id, marca, modelo, ano, chassi, potencia, valor, km, status, condicao, ativo);
        }
        return new Carro(id, marca, modelo, ano, chassi, potencia, valor, km, status, condicao, ativo);
    }
}
