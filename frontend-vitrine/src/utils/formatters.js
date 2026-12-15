export const TELEFONE_LOJA = '91999998888'
export const TELEFONE_EXIBICAO = '(91) 99999-8888'
export const PORTAL_INTERNO_URL = 'http://localhost:5173/login'

export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 2,
  }).format(Number(value || 0))
}

export function formatCurrencyCompact(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))
}

export function formatKm(value) {
  const num = Number(value || 0)
  if (num === 0) return '0 km'
  return `${new Intl.NumberFormat('pt-BR').format(num)} km`
}

export function formatCategoria(cat) {
  const map = {
    CARRO: 'Carro',
    MOTO: 'Moto',
    UTILITARIO: 'Utilitário',
  }
  return map[String(cat || '').toUpperCase()] || 'Veículo'
}

export function formatCondicao(cond) {
  const map = {
    NOVO: '0 km',
    SEMINOVO: 'Seminovo',
    USADO: 'Usado',
  }
  return map[String(cond || '').toUpperCase()] || cond
}

export function imagemPorCategoria(cat) {
  const norm = String(cat || 'CARRO').toUpperCase()
  if (norm === 'MOTO') return '/images/cat-moto.jpg'
  if (norm === 'UTILITARIO') return '/images/cat-utilitario.jpg'
  return '/images/cat-carro.jpg'
}

export function whatsappLink(mensagem) {
  const text = encodeURIComponent(mensagem || 'Olá! Gostaria de falar com um consultor da Horizonte Veículos.')
  return `https://wa.me/55${TELEFONE_LOJA}?text=${text}`
}

export function whatsappVeiculoLink(veiculo, simulacaoTexto = '') {
  const base = `Olá! Vi o ${veiculo.modelo} (${veiculo.ano}) por ${formatCurrency(veiculo.valor)} no site da Horizonte Veículos e gostaria de mais informações.`
  const extra = simulacaoTexto ? ` ${simulacaoTexto}` : ''
  return whatsappLink(base + extra)
}

/**
 * Simulação ilustrativa de financiamento (Tabela Price, taxa mensal estimada 1,49% a.m.)
 */
export function simularFinanciamento(valorVeiculo, percentualEntrada = 30, parcelas = 48) {
  const preco = Number(valorVeiculo || 0)
  const entrada = preco * (percentualEntrada / 100)
  const financiado = Math.max(0, preco - entrada)
  const taxaMensal = 0.0149
  if (financiado <= 0 || parcelas <= 0) {
    return { entrada, financiado: 0, valorParcela: 0 }
  }
  const fator = Math.pow(1 + taxaMensal, parcelas)
  const valorParcela = (financiado * (taxaMensal * fator)) / (fator - 1)
  return { entrada, financiado, valorParcela }
}
