/**
 * Cliente HTTP centralizado para comunicação com a API REST (Java ou Python).
 *
 * Benefícios desta camada:
 * 1. Um único lugar configura a URL base (via variável de ambiente VITE_API_URL).
 * 2. Envia automaticamente o token de autenticação no header Authorization.
 * 3. Padroniza o tratamento de erros HTTP (401, 403, 404, 500).
 */

export const API_URL = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '')
export const IS_MOCK_MODE = !API_URL

const STORAGE_KEY = 'autojava_sessao'

function obterTokenSessao() {
  try {
    const salvo = sessionStorage.getItem(STORAGE_KEY)
    return salvo ? JSON.parse(salvo)?.token : null
  } catch {
    return null
  }
}

/**
 * Executa uma requisição JSON autenticada para o backend.
 *
 * @param {string} endpoint Ex.: '/api/veiculos'
 * @param {{ method?: string, body?: object, headers?: Record<string, string> }} options
 */
export async function apiRequest(endpoint, options = {}) {
  if (IS_MOCK_MODE) {
    throw new Error('API_URL não configurada (projeto em modo mock).')
  }

  const token = obterTokenSessao()
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  })

  // Sessão expirada ou inválida no servidor: limpa estado local
  if (response.status === 401) {
    sessionStorage.removeItem(STORAGE_KEY)
  }

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : null

  if (!response.ok) {
    const mensagem = data?.erro || data?.message || `Erro HTTP ${response.status}`
    throw new Error(mensagem)
  }

  return data
}
