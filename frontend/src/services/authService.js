import { initialFuncionarios } from '../data/mockDatabase'
import { IS_MOCK_MODE, apiRequest } from './api'

/**
 * Camada de Serviço de Autenticação.
 *
 * Quando VITE_API_URL estiver definida no arquivo .env, consome
 * POST /api/auth/login do backend Java (ou Python).
 * Caso contrário, opera em modo mock para desenvolvimento local.
 */

/**
 * Realiza login validando credenciais e identificando o perfil automaticamente
 * (gerente ou vendedor), conforme regra de negócio do Auto Java.
 *
 * @param {{ usuario: string, senha: string }} credenciais
 * @returns {Promise<{ usuario: object, token: string }>}
 */
export async function loginService({ usuario, senha }) {
  const loginLimpo = String(usuario || '').trim().toLowerCase()
  const senhaLimpa = String(senha || '').trim()

  if (!loginLimpo || !senhaLimpa) {
    throw new Error('Preencha usuário e senha para continuar.')
  }

  // Modo produção / integração real com Backend Java ou Python
  if (!IS_MOCK_MODE) {
    try {
      return await apiRequest('/api/auth/login', {
        method: 'POST',
        body: { usuario: loginLimpo, senha: senhaLimpa },
      })
    } catch {
      // Segurança: mensagem genérica para evitar enumeração de contas
      throw new Error('Usuário ou senha inválidos.')
    }
  }

  // --- MODO MOCK (apenas para desenvolvimento local) ---
  await new Promise((resolve) => setTimeout(resolve, 250))

  const funcionario = initialFuncionarios.find(
    (f) =>
      f.usuario.toLowerCase() === loginLimpo ||
      f.email.toLowerCase() === loginLimpo
  )

  const senhaValidaMock = senhaLimpa === '1234' || senhaLimpa === '123456'

  if (!funcionario || !senhaValidaMock || funcionario.is_actived !== 's') {
    throw new Error('Usuário ou senha inválidos.')
  }

  // Retorna apenas dados seguros (NUNCA incluir senha no objeto de sessão)
  return {
    token: `mock-token-${funcionario.id}-${Date.now()}`,
    usuario: {
      id: funcionario.id,
      nome: funcionario.nome,
      usuario: funcionario.usuario,
      email: funcionario.email,
      // Normalizado em minúsculo para bater 100% com o ENUM do MySQL ('gerente' | 'vendedor')
      funcao: funcionario.funcao.toLowerCase(),
    },
  }
}
