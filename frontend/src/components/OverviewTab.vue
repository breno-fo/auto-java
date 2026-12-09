<script setup>
import { computed } from 'vue'
import {
  formatCurrency,
  formatDate,
  formatEnumLabel,
  statusBadgeClass,
} from '../utils/formatters'

const props = defineProps({
  veiculos: { type: Array, required: true },
  vendas: { type: Array, required: true },
  clientes: { type: Array, required: true },
  funcionarios: { type: Array, required: true },
})

const emit = defineEmits(['navigate'])

const ativos = computed(() => props.veiculos.filter((v) => v.is_actived === 's'))
const disponiveis = computed(() => ativos.value.filter((v) => v.status === 'DISPONIVEL'))
const reservados = computed(() => ativos.value.filter((v) => v.status === 'RESERVADO'))

const valorEstoqueDisponivel = computed(() =>
  disponiveis.value.reduce((acc, v) => acc + Number(v.valor), 0)
)

const totalVendido = computed(() =>
  props.vendas.reduce((acc, v) => acc + Number(v.valor_total), 0)
)

// Agrupamento exatamente como o backend fará: modelo + ano (sem considerar numero_de_serie)
const estoqueAgrupado = computed(() => {
  const mapa = new Map()
  for (const v of ativos.value) {
    if (v.status === 'VENDIDO') continue
    const chave = `${v.modelo}__${v.ano}`
    if (!mapa.has(chave)) {
      mapa.set(chave, {
        modelo: v.modelo,
        ano: v.ano,
        condicao: v.condicao,
        disponiveis: 0,
        reservados: 0,
        menorValor: Number(v.valor),
      })
    }
    const item = mapa.get(chave)
    if (v.status === 'DISPONIVEL') item.disponiveis += 1
    if (v.status === 'RESERVADO') item.reservados += 1
    if (Number(v.valor) < item.menorValor) item.menorValor = Number(v.valor)
  }
  return Array.from(mapa.values()).sort((a, b) => b.disponiveis - a.disponiveis)
})

const ultimasVendas = computed(() => {
  return [...props.vendas]
    .sort((a, b) => new Date(b.dt_venda) - new Date(a.dt_venda))
    .slice(0, 5)
    .map((venda) => {
      const veiculo = props.veiculos.find((v) => v.id === venda.veiculos_id)
      const cliente = props.clientes.find((c) => c.id === venda.cliente_id)
      const vendedor = props.funcionarios.find((f) => f.id === venda.funcionarios_id)
      return {
        ...venda,
        veiculoLabel: veiculo ? `${veiculo.modelo} (${veiculo.ano})` : '—',
        clienteNome: cliente ? cliente.nome : '—',
        vendedorNome: vendedor ? vendedor.nome : '—',
      }
    })
})

const clientesRecentes = computed(() =>
  props.clientes.filter((c) => c.situacao === 'INTERESSADO' || c.situacao === 'EM_ATENDIMENTO')
)

// Gráfico de desempenho por vendedor (barras proporcionais ao maior volume)
const desempenhoVendedores = computed(() => {
  const mapa = new Map()
  for (const venda of props.vendas) {
    const func = props.funcionarios.find((f) => f.id === venda.funcionarios_id)
    const nome = func ? func.nome : `Funcionário #${venda.funcionarios_id}`
    const atual = mapa.get(venda.funcionarios_id) || {
      id: venda.funcionarios_id,
      nome,
      quantidade: 0,
      volume: 0,
    }
    atual.quantidade += 1
    atual.volume += Number(venda.valor_total)
    mapa.set(venda.funcionarios_id, atual)
  }

  const lista = Array.from(mapa.values()).sort((a, b) => b.volume - a.volume)
  const maior = lista[0]?.volume || 1
  return lista.map((item) => ({
    ...item,
    percentual: Math.max(12, Math.round((item.volume / maior) * 100)),
  }))
})
</script>

<template>
  <div class="overview">
    <!-- KPIs principais -->
    <section class="kpi-grid">
      <div class="card kpi-card">
        <span class="kpi-label">Veículos Disponíveis</span>
        <strong class="kpi-value">{{ disponiveis.length }}</strong>
        <span class="kpi-sub">Valor em pátio: {{ formatCurrency(valorEstoqueDisponivel) }}</span>
      </div>

      <div class="card kpi-card">
        <span class="kpi-label">Veículos Reservados</span>
        <strong class="kpi-value text-warning">{{ reservados.length }}</strong>
        <span class="kpi-sub">Aguardando fechamento ou liberação</span>
      </div>

      <div class="card kpi-card">
        <span class="kpi-label">Vendas Registradas</span>
        <strong class="kpi-value text-success">{{ vendas.length }}</strong>
        <span class="kpi-sub">Total: {{ formatCurrency(totalVendido) }}</span>
      </div>

      <div class="card kpi-card">
        <span class="kpi-label">Clientes em Negociação</span>
        <strong class="kpi-value text-primary">{{ clientesRecentes.length }}</strong>
        <span class="kpi-sub">Base total: {{ clientes.length }} clientes</span>
      </div>
    </section>

    <!-- Gráfico de Desempenho da Equipe -->
    <section v-if="desempenhoVendedores.length > 0" class="card chart-card">
      <div class="chart-header">
        <div>
          <h3>Desempenho de Vendas por Vendedor</h3>
          <p>Volume total negociado por integrante da equipe</p>
        </div>
        <button class="btn btn-secondary btn-sm" @click="emit('navigate', 'vendas')">
          Ver relatório completo
        </button>
      </div>
      <div class="chart-bars">
        <div v-for="item in desempenhoVendedores" :key="item.id" class="chart-row">
          <div class="chart-row-top">
            <strong>{{ item.nome }}</strong>
            <span>{{ item.quantidade }} venda(s) · <strong>{{ formatCurrency(item.volume) }}</strong></span>
          </div>
          <div class="bar-track">
            <div class="bar-fill" :style="{ width: `${item.percentual}%` }"></div>
          </div>
        </div>
      </div>
    </section>

    <div class="overview-columns">
      <!-- Resumo do Estoque Agrupado -->
      <section class="card panel">
        <div class="panel-header">
          <div>
            <h3>Estoque Agrupado (Modelo + Ano)</h3>
            <p>Contabilização consolidada sem distinguir número de série</p>
          </div>
          <button class="btn btn-secondary btn-sm" @click="emit('navigate', 'veiculos')">
            Ver estoque completo
          </button>
        </div>

        <div class="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Modelo / Ano</th>
                <th>Condição</th>
                <th>Disponíveis</th>
                <th>Reservados</th>
                <th>A partir de</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in estoqueAgrupado" :key="`${item.modelo}-${item.ano}`">
                <td>
                  <strong>{{ item.modelo }}</strong>
                  <span class="muted-inline"> • {{ item.ano }}</span>
                </td>
                <td>
                  <span class="badge badge-neutral">{{ formatEnumLabel(item.condicao) }}</span>
                </td>
                <td>
                  <span class="badge badge-success">{{ item.disponiveis }} un.</span>
                </td>
                <td>
                  <span v-if="item.reservados > 0" class="badge badge-warning">
                    {{ item.reservados }} un.
                  </span>
                  <span v-else class="muted-inline">—</span>
                </td>
                <td><strong>{{ formatCurrency(item.menorValor) }}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Últimas Vendas -->
      <section class="card panel">
        <div class="panel-header">
          <div>
            <h3>Últimas Vendas Realizadas</h3>
            <p>Veículo, cliente comprador e vendedor responsável</p>
          </div>
          <button class="btn btn-secondary btn-sm" @click="emit('navigate', 'vendas')">
            Ver todas
          </button>
        </div>

        <div class="sales-list">
          <div v-for="v in ultimasVendas" :key="v.id" class="sale-row">
            <div>
              <strong>{{ v.veiculoLabel }}</strong>
              <p class="sale-meta">
                Cliente: <span>{{ v.clienteNome }}</span> • Vendedor: <span>{{ v.vendedorNome }}</span>
              </p>
            </div>
            <div class="sale-right">
              <strong>{{ formatCurrency(v.valor_total) }}</strong>
              <span class="sale-date">{{ formatDate(v.dt_venda) }} • {{ formatEnumLabel(v.forma_pagamento) }}</span>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Atenção do Gerente: Veículos Reservados & Leads -->
    <section class="card panel">
      <div class="panel-header">
        <div>
          <h3>Radar do Gerente — Reservas e Clientes Quentes</h3>
          <p>Itens que exigem acompanhamento rápido da gerência</p>
        </div>
        <button class="btn btn-secondary btn-sm" @click="emit('navigate', 'clientes')">
          Ir para Clientes
        </button>
      </div>

      <div class="radar-grid">
        <div v-for="v in reservados" :key="v.id" class="radar-item radar-warning">
          <span class="badge badge-warning">Reservado</span>
          <strong>{{ v.modelo }} ({{ v.ano }})</strong>
          <span class="mono">Chassi: {{ v.numero_de_serie }}</span>
          <span>Valor: {{ formatCurrency(v.valor) }}</span>
        </div>

        <div v-for="c in clientesRecentes" :key="c.id" class="radar-item radar-info">
          <span class="badge" :class="statusBadgeClass(c.situacao)">
            {{ formatEnumLabel(c.situacao) }}
          </span>
          <strong>{{ c.nome }}</strong>
          <p class="radar-desc">{{ c.descricao }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.chart-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.chart-header h3 {
  font-size: 1rem;
}

.chart-header p {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.chart-bars {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.chart-row {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.chart-row-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.88rem;
  gap: 8px;
}

.chart-row-top span {
  color: var(--text-muted);
  font-size: 0.84rem;
}

.bar-track {
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.12);
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--primary-gradient);
  box-shadow: 0 0 14px rgba(59, 130, 246, 0.45);
  transition: width 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}

.overview {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.kpi-card {
  padding: 18px 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.kpi-label {
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.kpi-value {
  font-size: 1.85rem;
  font-weight: 800;
  line-height: 1.2;
}

.kpi-sub {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.text-warning {
  color: var(--warning);
}
.text-success {
  color: var(--success);
}
.text-primary {
  color: var(--primary);
}

.overview-columns {
  display: grid;
  grid-template-columns: 1.2fr 1fr;
  gap: 18px;
}

.panel {
  overflow: hidden;
}

.panel-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.panel-header h3 {
  font-size: 1rem;
}

.panel-header p {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.muted-inline {
  color: var(--text-muted);
  font-size: 0.84rem;
}

.sales-list {
  display: flex;
  flex-direction: column;
}

.sale-row {
  padding: 14px 20px;
  border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.sale-row:last-child {
  border-bottom: none;
}

.sale-meta {
  font-size: 0.8rem;
  color: var(--text-muted);
  margin-top: 2px;
}

.sale-right {
  text-align: right;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sale-date {
  font-size: 0.76rem;
  color: var(--text-muted);
}

.radar-grid {
  padding: 16px 20px;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
}

.radar-item {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  background: var(--surface-muted);
}

.radar-warning {
  border-left: 4px solid #d97706;
}

.radar-info {
  border-left: 4px solid var(--primary);
}

.radar-desc {
  font-size: 0.8rem;
  color: var(--text-muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@media (max-width: 1100px) {
  .kpi-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .overview-columns {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}
</style>
