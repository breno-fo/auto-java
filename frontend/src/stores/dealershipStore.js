import { ref } from 'vue'
import { defineStore } from 'pinia'
import {
  initialClientes,
  initialFuncionarios,
  initialHistoricoAtendimento,
  initialVeiculos,
  initialVendas,
} from '../data/mockDatabase'
import { IS_MOCK_MODE } from '../services/api'
import {
  alternarStatusFuncionarioApi,
  atualizarVeiculoApi,
  criarAtendimentoApi,
  criarClienteApi,
  criarFuncionarioApi,
  criarVeiculoApi,
  excluirVeiculoApi,
  listarAtendimentosApi,
  listarClientesApi,
  listarFuncionariosApi,
  listarVeiculosApi,
  listarVendasApi,
  registrarVendaApi,
  reservarVeiculoApi,
} from '../services/dealershipService'
import { useAuthStore } from './authStore'
import { useToastStore } from './toastStore'

/**
 * Store Principal da Concessionária (Pinia).
 *
 * - Em modo mock (sem VITE_API_URL): opera sobre os dados locais.
 * - Em modo integrado (com VITE_API_URL): lê e persiste tudo na API REST Java + MySQL!
 */
export const useDealershipStore = defineStore('dealership', () => {
  const toast = useToastStore()
  const auth = useAuthStore()

  const carregando = ref(false)
  const funcionarios = ref(IS_MOCK_MODE ? [...initialFuncionarios] : [])
  const veiculos = ref(IS_MOCK_MODE ? [...initialVeiculos] : [])
  const clientes = ref(IS_MOCK_MODE ? [...initialClientes] : [])
  const vendas = ref(IS_MOCK_MODE ? [...initialVendas] : [])
  const historico = ref(IS_MOCK_MODE ? [...initialHistoricoAtendimento] : [])

  async function carregarDados() {
    if (IS_MOCK_MODE) return
    carregando.value = true
    try {
      const [veic, cli, vend, hist] = await Promise.all([
        listarVeiculosApi(),
        listarClientesApi(),
        listarVendasApi(),
        listarAtendimentosApi(),
      ])
      veiculos.value = veic
      clientes.value = cli
      vendas.value = vend
      historico.value = hist

      // Somente gerente tem permissão de listar equipe no servidor
      if (auth.isGerente) {
        funcionarios.value = await listarFuncionariosApi()
      } else if (auth.usuario) {
        funcionarios.value = [
          {
            ...auth.usuario,
            funcao: String(auth.usuario.funcao || 'vendedor').toUpperCase(),
            is_actived: 's',
          },
        ]
      }
    } catch (e) {
      toast.erro(e.message || 'Erro ao carregar dados do servidor Java.')
    } finally {
      carregando.value = false
    }
  }

  async function adicionarVeiculo(payload) {
    if (IS_MOCK_MODE) {
      const nextId = Math.max(0, ...veiculos.value.map((v) => v.id)) + 1
      veiculos.value.unshift({ id: nextId, ...payload })
      toast.sucesso(`Veículo "${payload.modelo}" cadastrado no estoque!`)
      return
    }
    try {
      await criarVeiculoApi(payload)
      await carregarDados()
      toast.sucesso(`Veículo "${payload.modelo}" salvo no MySQL!`)
    } catch (e) {
      toast.erro(e.message)
    }
  }

  async function atualizarVeiculo(atualizado) {
    if (IS_MOCK_MODE) {
      const idx = veiculos.value.findIndex((v) => v.id === atualizado.id)
      if (idx !== -1) {
        veiculos.value[idx] = { ...atualizado }
        toast.sucesso(`Veículo "${atualizado.modelo}" atualizado.`)
      }
      return
    }
    try {
      await atualizarVeiculoApi(atualizado)
      await carregarDados()
      toast.sucesso(`Veículo "${atualizado.modelo}" atualizado no MySQL!`)
    } catch (e) {
      toast.erro(e.message)
    }
  }

  async function excluirVeiculo(id) {
    const alvo = veiculos.value.find((v) => v.id === id)
    if (!alvo) return
    if (alvo.status === 'VENDIDO') {
      toast.erro('Veículos vendidos não podem ser excluídos.')
      return
    }

    if (IS_MOCK_MODE) {
      veiculos.value = veiculos.value.filter((v) => v.id !== id)
      toast.aviso(`Veículo "${alvo.modelo}" removido permanentemente.`)
      return
    }
    try {
      await excluirVeiculoApi(id)
      await carregarDados()
      toast.aviso(`Veículo "${alvo.modelo}" removido do MySQL!`)
    } catch (e) {
      toast.erro(e.message)
    }
  }

  async function reservarVeiculo({ veiculos_id, cliente_id, funcionarios_id }) {
    if (IS_MOCK_MODE) {
      const veic = veiculos.value.find((v) => v.id === veiculos_id)
      const cli = clientes.value.find((c) => c.id === cliente_id)
      if (!veic || veic.status !== 'DISPONIVEL') {
        toast.erro('Este veículo não está mais disponível para reserva.')
        return false
      }
      veic.status = 'RESERVADO'
      if (cli && cli.situacao !== 'COMPROU') cli.situacao = 'EM_ATENDIMENTO'
      const nextHistId = Math.max(0, ...historico.value.map((h) => h.id)) + 1
      historico.value.push({
        id: nextHistId,
        funcionarios_id,
        cliente_id,
        dt_atend: new Date().toISOString(),
        nota: `Veículo reservado por 48h: ${veic.modelo} (${veic.ano}).`,
      })
      toast.sucesso(`Reserva de 48h confirmada para ${veic.modelo}!`)
      return true
    }

    try {
      await reservarVeiculoApi(veiculos_id, cliente_id)
      await carregarDados()
      toast.sucesso('Reserva de 48h gravada no MySQL!')
      return true
    } catch (e) {
      toast.erro(e.message)
      return false
    }
  }

  async function registrarVenda(payload) {
    if (IS_MOCK_MODE) {
      const nextId = Math.max(0, ...vendas.value.map((v) => v.id)) + 1
      vendas.value.unshift({ id: nextId, ...payload })
      const veic = veiculos.value.find((v) => v.id === payload.veiculos_id)
      if (veic) veic.status = 'VENDIDO'
      const cli = clientes.value.find((c) => c.id === payload.cliente_id)
      if (cli) cli.situacao = 'COMPROU'
      const nextHistId = Math.max(0, ...historico.value.map((h) => h.id)) + 1
      historico.value.push({
        id: nextHistId,
        funcionarios_id: payload.funcionarios_id,
        cliente_id: payload.cliente_id,
        dt_atend: new Date().toISOString(),
        nota: `Venda concluída (${veic ? veic.modelo : 'Veículo'}).`,
      })
      toast.sucesso('Venda registrada com sucesso!')
      return
    }

    try {
      await registrarVendaApi(payload)
      await carregarDados()
      toast.sucesso('Venda registrada em transação SQL no MySQL!')
    } catch (e) {
      toast.erro(e.message)
    }
  }

  async function adicionarCliente(payload) {
    if (IS_MOCK_MODE) {
      const nextId = Math.max(0, ...clientes.value.map((c) => c.id)) + 1
      clientes.value.unshift({ id: nextId, ...payload })
      toast.sucesso(`Cliente "${payload.nome}" cadastrado!`)
      return
    }

    try {
      await criarClienteApi(payload)
      await carregarDados()
      toast.sucesso(`Cliente "${payload.nome}" salvo no MySQL!`)
    } catch (e) {
      toast.erro(e.message)
    }
  }

  async function adicionarAtendimento({ cliente_id, funcionarios_id, nota }) {
    if (IS_MOCK_MODE) {
      const nextId = Math.max(0, ...historico.value.map((h) => h.id)) + 1
      historico.value.push({
        id: nextId,
        funcionarios_id,
        cliente_id,
        dt_atend: new Date().toISOString(),
        nota,
      })
      toast.sucesso('Atendimento registrado na linha do tempo!')
      return
    }

    try {
      await criarAtendimentoApi(cliente_id, nota)
      await carregarDados()
      toast.sucesso('Atendimento salvo no MySQL!')
    } catch (e) {
      toast.erro(e.message)
    }
  }

  async function adicionarFuncionario(payload) {
    if (IS_MOCK_MODE) {
      const nextId = Math.max(0, ...funcionarios.value.map((f) => f.id)) + 1
      funcionarios.value.push({
        id: nextId,
        is_actived: 's',
        dt_demissao: null,
        ...payload,
      })
      toast.sucesso(`Funcionário "${payload.nome}" adicionado à equipe!`)
      return
    }

    try {
      await criarFuncionarioApi(payload)
      await carregarDados()
      toast.sucesso(`Funcionário "${payload.nome}" salvo no MySQL com senha criptografada!`)
    } catch (e) {
      toast.erro(e.message)
    }
  }

  async function alternarStatusFuncionario(func) {
    if (IS_MOCK_MODE) {
      const alvo = funcionarios.value.find((f) => f.id === func.id)
      if (!alvo) return
      if (alvo.is_actived === 's') {
        alvo.is_actived = 'n'
        alvo.dt_demissao = new Date().toISOString()
        toast.aviso(`Acesso de ${alvo.nome} desativado.`)
      } else {
        alvo.is_actived = 's'
        alvo.dt_demissao = null
        toast.sucesso(`Acesso de ${alvo.nome} reativado.`)
      }
      return
    }

    try {
      await alternarStatusFuncionarioApi(func.id)
      await carregarDados()
      toast.info(`Status de ${func.nome} atualizado no MySQL!`)
    } catch (e) {
      toast.erro(e.message)
    }
  }

  return {
    carregando,
    funcionarios,
    veiculos,
    clientes,
    vendas,
    historico,
    carregarDados,
    adicionarVeiculo,
    atualizarVeiculo,
    excluirVeiculo,
    reservarVeiculo,
    registrarVenda,
    adicionarCliente,
    adicionarAtendimento,
    adicionarFuncionario,
    alternarStatusFuncionario,
  }
})
