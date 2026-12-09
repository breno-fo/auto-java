package autojava.model;

public class Utilitario extends Veiculo {
    public Utilitario(
            int id, String marca, String modelo, int ano, String numeroDeSerie,
            String potencia, double valor, double km, String status, String condicao, boolean ativo
    ) {
        super(id, marca, modelo, ano, numeroDeSerie, potencia, valor, km, status, condicao, ativo);
    }

    @Override
    public String getCategoria() {
        return "utilitario";
    }

    @Override
    public double calcularTaxaDocumentacao() {
        return "novo".equalsIgnoreCase(getCondicao()) ? 1600.0 : 900.0;
    }
}
