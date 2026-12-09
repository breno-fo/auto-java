import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { loginService } from '../services/authService'

const STORAGE_KEY = 'autojava_sessao'

/**
 * Store de Autenticação (Pinia).
 *
 * Centraliza quem está logado, seu perfil ('gerente' | 'vendedor')
 * e as ações de entrar/sair para qualquer tela ou rota consultar.
 */
export const useAuthStore = defineStore('auth', () => {
  // Estado reativo
  const usuario = ref(null)
  const token = ref(null)
  const carregando = ref(false)
  const erro = ref('')

  // Getters (valores calculados automaticamente quando o estado muda)
  const estaAutenticado = computed(() => Boolean(usuario.value && token.value))
  const isGerente = computed(() => usuario.value?.funcao === 'gerente')
  const isVendedor = computed(() => usuario.value?.funcao === 'vendedor')

  const rotaInicial = computed(() => {
    if (isGerente.value) return '/gerente'
    if (isVendedor.value) return '/vendedor'
    return '/login'
  })

  // Restaura a sessão ao recarregar a página (F5)
  // Usamos sessionStorage em vez de localStorage: em computadores compartilhados
  // da concessionária, fechar a aba encerra a sessão automaticamente.
  function restaurarSessao() {
    try {
      const salvo = sessionStorage.getItem(STORAGE_KEY)
      if (!salvo) return

      const dados = JSON.parse(salvo)
      if (dados?.usuario?.id && dados?.token) {
        usuario.value = dados.usuario
        token.value = dados.token
      }
    } catch {
      // Se o dado estiver corrompido, limpa com segurança
      sessionStorage.removeItem(STORAGE_KEY)
    }
  }

  async function entrar(credenciais) {
    carregando.value = true
    erro.value = ''

    try {
      const resposta = await loginService(credenciais)
      usuario.value = resposta.usuario
      token.value = resposta.token

      sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          usuario: resposta.usuario,
          token: resposta.token,
        })
      )

      return true
    } catch (e) {
      erro.value = e.message || 'Não foi possível realizar o login.'
      return false
    } finally {
      carregando.value = false
    }
  }

  function sair() {
    usuario.value = null
    token.value = null
    erro.value = ''
    sessionStorage.removeItem(STORAGE_KEY)
  }

  // Já tenta restaurar a sessão assim que a store é criada
  restaurarSessao()

  return {
    usuario,
    token,
    carregando,
    erro,
    estaAutenticado,
    isGerente,
    isVendedor,
    rotaInicial,
    entrar,
    sair,
    restaurarSessao,
  }
})
