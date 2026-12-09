import { apiRequest } from './api'

/**
 * Camada de Serviço REST da Concessionária.
 *
 * Faz a ponte entre os nomes/ENUMs do MySQL (minúsculo) e os componentes Vue,
 * mantendo todo acesso HTTP isolado fora das telas e stores.
 */

const SITUACAO_DB_PARA_UI = {
  cliente_novo: 'INTERESSADO',
  cliente_reserva: 'EM_ATENDIMENTO',
  cliente_comprou: 'COMPROU',
}

const SITUACAO_UI_PARA_DB = {
  INTERESSADO: 'cliente_novo',
  EM_ATENDIMENTO: 'cliente_reserva',
  COMPROU: 'cliente_comprou',
}

const PAGAMENTO_UI_PARA_DB = {
  PIX: 'pix',
  FINANCIAMENTO: 'financiamento',
  CONSORCIO: 'consorcio',
  DINHEIRO: 'dinheiro',
  A_VISTA: 'dinheiro',
  CARTAO: 'cartao_credito',
  CARTAO_CREDITO: 'cartao_credito',
}

function normalizarVeiculo(v) {
  return {
    ...v,
    categoria: String(v.categoria || 'carro').toUpperCase(),
    status: String(v.status || 'disponivel').toUpperCase(),
    condicao: String(v.condicao || 'seminovo').toUpperCase(),
    valor: Number(v.valor || 0),
    km: Number(v.km || 0),
  }
}

function normalizarCliente(c) {
  const sit = String(c.situacao || 'cliente_novo').toLowerCase()
  return {
    ...c,
    situacao: SITUACAO_DB_PARA_UI[sit] || sit.toUpperCase(),
  }
}

function normalizarFuncionario(f) {
  return {
    ...f,
    funcao: String(f.funcao || 'vendedor').toUpperCase(),
  }
}

function normalizarVenda(v) {
  return {
    ...v,
    valor_total: Number(v.valor_total || 0),
    forma_pagamento: String(v.forma_pagamento || 'pix').toUpperCase(),
  }
}

export async function listarVeiculosApi() {
  const dados = await apiRequest('/api/veiculos')
  return dados.map(normalizarVeiculo)
}

export async function criarVeiculoApi(payload) {
  return apiRequest('/api/veiculos', {
    method: 'POST',
    body: {
      marca: payload.marca || '',
      modelo: payload.modelo,
      categoria: String(payload.categoria || 'carro').toLowerCase(),
      ano: payload.ano,
      numero_de_serie: payload.numero_de_serie,
      potencia: payload.potencia || '',
      valor: payload.valor,
      km: payload.km || 0,
      condicao: String(payload.condicao || 'seminovo').toLowerCase(),
    },
  })
}

export async function atualizarVeiculoApi(veiculo) {
  return apiRequest(`/api/veiculos/${veiculo.id}`, {
    method: 'PUT',
    body: {
      modelo: veiculo.modelo,
      categoria: String(veiculo.categoria || 'carro').toLowerCase(),
      ano: veiculo.ano,
      valor: veiculo.valor,
      km: veiculo.km,
      status: String(veiculo.status || 'disponivel').toLowerCase(),
      is_actived: veiculo.is_actived || 's',
    },
  })
}

export async function excluirVeiculoApi(id) {
  return apiRequest(`/api/veiculos/${id}`, { method: 'DELETE' })
}

export async function reservarVeiculoApi(veiculoId, clienteId) {
  return apiRequest(`/api/veiculos/${veiculoId}/reservar`, {
    method: 'POST',
    body: { cliente_id: clienteId },
  })
}

export async function listarClientesApi() {
  const dados = await apiRequest('/api/clientes')
  return dados.map(normalizarCliente)
}

export async function criarClienteApi(payload) {
  return apiRequest('/api/clientes', {
    method: 'POST',
    body: {
      nome: payload.nome,
      email: payload.email || '',
      cpf: payload.cpf || '',
      numero: payload.numero,
      situacao: SITUACAO_UI_PARA_DB[payload.situacao] || 'cliente_novo',
      descricao: payload.descricao || '',
      endereco: payload.endereco || '',
    },
  })
}

export async function listarAtendimentosApi() {
  return apiRequest('/api/atendimentos')
}

export async function criarAtendimentoApi(clienteId, nota) {
  return apiRequest('/api/atendimentos', {
    method: 'POST',
    body: { cliente_id: clienteId, nota },
  })
}

export async function listarVendasApi() {
  const dados = await apiRequest('/api/vendas')
  return dados.map(normalizarVenda)
}

export async function registrarVendaApi(payload) {
  return apiRequest('/api/vendas', {
    method: 'POST',
    body: {
      veiculos_id: payload.veiculos_id,
      cliente_id: payload.cliente_id,
      valor_total: payload.valor_total,
      forma_pagamento: PAGAMENTO_UI_PARA_DB[payload.forma_pagamento] || 'pix',
    },
  })
}

export async function listarFuncionariosApi() {
  const dados = await apiRequest('/api/funcionarios')
  return dados.map(normalizarFuncionario)
}

export async function criarFuncionarioApi(payload) {
  const usuarioGerado =
    payload.usuario ||
    String(payload.email || payload.nome)
      .split('@')[0]
      .toLowerCase()
      .replace(/[^a-z0-9._]/g, '')

  return apiRequest('/api/funcionarios', {
    method: 'POST',
    body: {
      nome: payload.nome,
      usuario: usuarioGerado,
      email: payload.email || '',
      senha: payload.senha || '123456',
      funcao: String(payload.funcao || 'vendedor').toLowerCase(),
    },
  })
}

export async function alternarStatusFuncionarioApi(id) {
  return apiRequest(`/api/funcionarios/${id}/status`, { method: 'PUT' })
}
