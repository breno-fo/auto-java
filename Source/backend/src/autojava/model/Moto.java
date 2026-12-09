package autojava.model;

public class Moto extends Veiculo {
    public Moto(
            int id, String marca, String modelo, int ano, String numeroDeSerie,
            String potencia, double valor, double km, String status, String condicao, boolean ativo
    ) {
        super(id, marca, modelo, ano, numeroDeSerie, potencia, valor, km, status, condicao, ativo);
    }

    @Override
    public String getCategoria() {
        return "moto";
    }

    @Override
    public double calcularTaxaDocumentacao() {
        return "novo".equalsIgnoreCase(getCondicao()) ? 600.0 : 350.0;
    }
}
