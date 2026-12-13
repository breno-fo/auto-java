<script setup>
import { computed, ref } from 'vue'
import {
  formatCurrency,
  formatDate,
  formatEnumLabel,
} from '../utils/formatters'
import { exportarParaCsv } from '../utils/exportCsv'
import { useToastStore } from '../stores/toastStore'

const toast = useToastStore()

const props = defineProps({
  vendas: { type: Array, required: true },
  veiculos: { type: Array, required: true },
  clientes: { type: Array, required: true },
  funcionarios: { type: Array, required: true },
})

const emit = defineEmits(['register-sale'])

const busca = ref('')
const filtroVendedor = ref('TODOS')
const modalVendaAberto = ref(false)

const novaVenda = ref({
  veiculos_id: '',
  cliente_id: '',
  funcionarios_id: '',
  valor_total: '',
  forma_pagamento: 'PIX',
  dt_venda: new Date().toISOString().slice(0, 10),
})

const veiculosVendaveis = computed(() =>
  props.veiculos.filter(
    (v) => v.is_actived === 's' && (v.status === 'DISPONIVEL' || v.status === 'RESERVADO')
  )
)

const vendedoresAtivos = computed(() =>
  props.funcionarios.filter((f) => f.is_actived === 's')
)

const vendasEnriquecidas = computed(() => {
  const termo = busca.value.trim().toLowerCase()
  return [...props.vendas]
    .sort((a, b) => new Date(b.dt_venda) - new Date(a.dt_venda))
    .map((v) => {
      const veiculo = props.veiculos.find((car) => car.id === v.veiculos_id)
      const cliente = props.clientes.find((c) => c.id === v.cliente_id)
      const funcionario = props.funcionarios.find((f) => f.id === v.funcionarios_id)
      return {
        ...v,
        veiculoModelo: veiculo ? `${veiculo.modelo} (${veiculo.ano})` : 'Veículo removido',
        veiculoChassi: veiculo ? veiculo.numero_de_serie : '—',
        clienteNome: cliente ? cliente.nome : 'Cliente não encontrado',
        clienteTelefone: cliente ? cliente.numero : '',
        vendedorNome: funcionario ? funcionario.nome : '—',
      }
    })
    .filter((item) => {
      if (
        filtroVendedor.value !== 'TODOS' &&
        String(item.funcionarios_id) !== String(filtroVendedor.value)
      ) {
        return false
      }
      if (termo) {
        const m1 = item.veiculoModelo.toLowerCase().includes(termo)
        const m2 = item.clienteNome.toLowerCase().includes(termo)
        const m3 = item.veiculoChassi.toLowerCase().includes(termo)
        return m1 || m2 || m3
      }
      return true
    })
})

const somaFiltrada = computed(() =>
  vendasEnriquecidas.value.reduce((acc, v) => acc + Number(v.valor_total), 0)
)

function abrirModalVenda() {
  const primeiroVeiculo = veiculosVendaveis.value[0]
  novaVenda.value = {
    veiculos_id: primeiroVeiculo ? primeiroVeiculo.id : '',
    cliente_id: props.clientes[0]?.id || '',
    funcionarios_id: vendedoresAtivos.value[0]?.id || '',
    valor_total: primeiroVeiculo ? primeiroVeiculo.valor : '',
    forma_pagamento: 'PIX',
    dt_venda: new Date().toISOString().slice(0, 10),
  }
  modalVendaAberto.value = true
}

function aoSelecionarVeiculo() {
  const veic = props.veiculos.find((v) => v.id === Number(novaVenda.value.veiculos_id))
  if (veic) {
    novaVenda.value.valor_total = veic.valor
  }
}

function salvarVenda() {
  if (!novaVenda.value.veiculos_id || !novaVenda.value.cliente_id || !novaVenda.value.funcionarios_id) {
    return
  }
  emit('register-sale', {
    veiculos_id: Number(novaVenda.value.veiculos_id),
    cliente_id: Number(novaVenda.value.cliente_id),
    funcionarios_id: Number(novaVenda.value.funcionarios_id),
    valor_total: Number(novaVenda.value.valor_total),
    forma_pagamento: novaVenda.value.forma_pagamento,
    dt_venda: novaVenda.value.dt_venda,
  })
  modalVendaAberto.value = false
}

function exportarRelatorioCsv() {
  const colunas = [
    { key: 'id', label: 'ID' },
    { key: 'data', label: 'Data' },
    { key: 'veiculo', label: 'Veículo' },
    { key: 'chassi', label: 'Chassi' },
    { key: 'cliente', label: 'Cliente' },
    { key: 'vendedor', label: 'Vendedor' },
    { key: 'pagamento', label: 'Forma de Pagamento' },
    { key: 'valor', label: 'Valor Total' },
  ]

  const linhas = vendasEnriquecidas.value.map((v) => ({
    id: v.id,
    data: formatDate(v.dt_venda),
    veiculo: v.veiculoModelo,
    chassi: v.veiculoChassi,
    cliente: v.clienteNome,
    vendedor: v.vendedorNome,
    pagamento: formatEnumLabel(v.forma_pagamento),
    valor: formatCurrency(v.valor_total),
  }))

  exportarParaCsv(`vendas-concessionaria-${new Date().toISOString().slice(0, 10)}.csv`, colunas, linhas)
  toast.sucesso('Relatório CSV exportado com sucesso!')
}
</script>

<template>
  <div class="sales-tab">
    <div class="card toolbar">
      <div class="toolbar-row">
        <input
          v-model="busca"
          type="text"
          class="input search-input"
          placeholder="Buscar por modelo, chassi ou nome do cliente..."
        />

        <select v-model="filtroVendedor" class="select filter-select">
          <option value="TODOS">Todos os vendedores</option>
          <option v-for="f in funcionarios" :key="f.id" :value="f.id">
            {{ f.nome }} ({{ formatEnumLabel(f.funcao) }})
          </option>
        </select>

        <button
          class="btn btn-secondary"
          @click="exportarRelatorioCsv"
          :disabled="vendasEnriquecidas.length === 0"
        >
          Exportar CSV
        </button>

        <button class="btn btn-primary" @click="abrirModalVenda" :disabled="veiculosVendaveis.length === 0">
          + Registrar Venda
        </button>
      </div>

      <div class="summary-bar">
        <span>Exibindo <strong>{{ vendasEnriquecidas.length }}</strong> venda(s)</span>
        <span>Volume total filtrado: <strong>{{ formatCurrency(somaFiltrada) }}</strong></span>
      </div>
    </div>

    <div class="card table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Data</th>
            <th>Veículo Vendido</th>
            <th>Nº de Série (Chassi)</th>
            <th>Cliente Comprador</th>
            <th>Responsável</th>
            <th>Pagamento</th>
            <th>Valor Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="vendasEnriquecidas.length === 0">
            <td colspan="8" class="empty-cell">Nenhuma venda encontrada.</td>
          </tr>
          <tr v-for="v in vendasEnriquecidas" :key="v.id">
            <td>#{{ v.id }}</td>
            <td>{{ formatDate(v.dt_venda) }}</td>
            <td><strong>{{ v.veiculoModelo }}</strong></td>
            <td class="mono">{{ v.veiculoChassi }}</td>
            <td>{{ v.clienteNome }}</td>
            <td>{{ v.vendedorNome }}</td>
            <td>
              <span class="badge badge-info">{{ formatEnumLabel(v.forma_pagamento) }}</span>
            </td>
            <td><strong>{{ formatCurrency(v.valor_total) }}</strong></td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Registrar Venda -->
    <div v-if="modalVendaAberto" class="modal-backdrop" @click.self="modalVendaAberto = false">
      <div class="modal">
        <div class="modal-header">
          <h3>Registrar Nova Venda</h3>
          <button class="btn btn-secondary btn-sm" @click="modalVendaAberto = false">✕</button>
        </div>
        <form @submit.prevent="salvarVenda">
          <div class="modal-body">
            <div class="form-field">
              <label>Veículo (Disponível ou Reservado)</label>
              <select v-model="novaVenda.veiculos_id" class="select" @change="aoSelecionarVeiculo" required>
                <option v-for="car in veiculosVendaveis" :key="car.id" :value="car.id">
                  {{ car.modelo }} ({{ car.ano }}) — Chassi {{ car.numero_de_serie }} [{{ formatEnumLabel(car.status) }}]
                </option>
              </select>
            </div>

            <div class="form-grid">
              <div class="form-field">
                <label>Cliente Comprador</label>
                <select v-model="novaVenda.cliente_id" class="select" required>
                  <option v-for="c in clientes" :key="c.id" :value="c.id">
                    {{ c.nome }} ({{ c.cpf }})
                  </option>
                </select>
              </div>

              <div class="form-field">
                <label>Funcionário Responsável</label>
                <select v-model="novaVenda.funcionarios_id" class="select" required>
                  <option v-for="f in vendedoresAtivos" :key="f.id" :value="f.id">
                    {{ f.nome }} ({{ formatEnumLabel(f.funcao) }})
                  </option>
                </select>
              </div>

              <div class="form-field">
                <label>Valor Total Negociado (R$)</label>
                <input v-model="novaVenda.valor_total" type="number" step="0.01" class="input" required />
              </div>

              <div class="form-field">
                <label>Forma de Pagamento</label>
                <select v-model="novaVenda.forma_pagamento" class="select">
                  <option value="PIX">PIX</option>
                  <option value="FINANCIAMENTO">Financiamento</option>
                  <option value="CONSORCIO">Consórcio</option>
                  <option value="A_VISTA">À vista</option>
                  <option value="CARTAO">Cartão</option>
                </select>
              </div>

              <div class="form-field">
                <label>Data da Venda</label>
                <input v-model="novaVenda.dt_venda" type="date" class="input" required />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="modalVendaAberto = false">Cancelar</button>
            <button type="submit" class="btn btn-primary">Confirmar Venda e Baixar Estoque</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.sales-tab {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.toolbar-row {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
}

.search-input {
  flex: 1;
  min-width: 220px;
}

.filter-select {
  width: 240px;
}

.summary-bar {
  display: flex;
  justify-content: space-between;
  font-size: 0.85rem;
  color: var(--text-muted);
  border-top: 1px solid var(--border);
  padding-top: 10px;
}

.empty-cell {
  text-align: center;
  padding: 28px;
  color: var(--text-muted);
}
</style>
