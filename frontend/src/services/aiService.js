import { IS_MOCK_MODE, apiRequest } from './api'

/**
 * Serviço de comunicação com o Chatbot IA (Google AI Studio via Backend)
 * e com a Vitrine Pública de Veículos.
 */

export async function enviarMensagemIaApi(mensagem) {
  return apiRequest('/api/ai/chat', {
    method: 'POST',
    body: { mensagem },
  })
}

export async function listarVeiculosPublicosApi() {
  if (IS_MOCK_MODE) {
    return null
  }
  const dados = await apiRequest('/api/public/veiculos')
  return dados.map((v) => ({
    ...v,
    categoria: String(v.categoria || 'carro').toUpperCase(),
    status: String(v.status || 'disponivel').toUpperCase(),
    condicao: String(v.condicao || 'seminovo').toUpperCase(),
    valor: Number(v.valor || 0),
    km: Number(v.km || 0),
  }))
}
