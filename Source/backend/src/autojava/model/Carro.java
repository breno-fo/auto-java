package autojava.model;

public class Carro extends Veiculo {
    public Carro(
            int id, String marca, String modelo, int ano, String numeroDeSerie,
            String potencia, double valor, double km, String status, String condicao, boolean ativo
    ) {
        super(id, marca, modelo, ano, numeroDeSerie, potencia, valor, km, status, condicao, ativo);
    }

    @Override
    public String getCategoria() {
        return "carro";
    }

    @Override
    public double calcularTaxaDocumentacao() {
        return "novo".equalsIgnoreCase(getCondicao()) ? 1200.0 : 650.0;
    }
}
