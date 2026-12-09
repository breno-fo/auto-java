<script setup>
import { computed, ref } from 'vue'
import {
  formatCurrency,
  formatEnumLabel,
  formatKm,
  statusBadgeClass,
} from '../utils/formatters'
import { validarVeiculo } from '../utils/validators'

const props = defineProps({
  veiculos: { type: Array, required: true },
})

const emit = defineEmits(['add-vehicle', 'update-vehicle', 'delete-vehicle'])

const modoVisao = ref('AGRUPADA') // 'AGRUPADA' | 'UNITARIA'
const busca = ref('')
const filtroCategoria = ref('TODAS')
const filtroStatus = ref('TODOS')
const filtroCondicao = ref('TODAS')
const mostrarInativos = ref(false)
const gruposExpandidos = ref({})

// Modais e erros de validação
const modalCadastroAberto = ref(false)
const veiculoEmEdicao = ref(null)
const veiculoParaExcluir = ref(null)
const erroFormulario = ref('')

const novoVeiculo = ref({
  modelo: '',
  categoria: 'CARRO',
  ano: 2024,
  numero_de_serie: '',
  potencia: '',
  valor: '',
  km: 0,
  status: 'DISPONIVEL',
  condicao: 'SEMINOVO',
  is_actived: 's',
})

const veiculosFiltrados = computed(() => {
  const termo = busca.value.trim().toLowerCase()
  return props.veiculos.filter((v) => {
    const cat = String(v.categoria || 'CARRO').toUpperCase()
    if (!mostrarInativos.value && v.is_actived !== 's') return false
    if (filtroCategoria.value !== 'TODAS' && cat !== filtroCategoria.value) return false
    if (filtroStatus.value !== 'TODOS' && v.status !== filtroStatus.value) return false
    if (filtroCondicao.value !== 'TODAS' && v.condicao !== filtroCondicao.value) return false
    if (termo) {
      const matchModelo = v.modelo.toLowerCase().includes(termo)
      const matchChassi = v.numero_de_serie.toLowerCase().includes(termo)
      const matchAno = String(v.ano).includes(termo)
      if (!matchModelo && !matchChassi && !matchAno) return false
    }
    return true
  })
})

// Agrupamento no frontend simulando o endpoint agregado do backend Java (Modelo + Ano)
const gruposVeiculos = computed(() => {
  const mapa = new Map()
  for (const v of veiculosFiltrados.value) {
    const chave = `${v.modelo}__${v.ano}`
    if (!mapa.has(chave)) {
      mapa.set(chave, {
        chave,
        modelo: v.modelo,
        ano: v.ano,
        unidades: [],
        disponiveis: 0,
        reservados: 0,
        vendidos: 0,
        menorValor: Number(v.valor),
        maiorValor: Number(v.valor),
      })
    }
    const g = mapa.get(chave)
    g.unidades.push(v)
    if (v.status === 'DISPONIVEL') g.disponiveis += 1
    if (v.status === 'RESERVADO') g.reservados += 1
    if (v.status === 'VENDIDO') g.vendidos += 1
    if (Number(v.valor) < g.menorValor) g.menorValor = Number(v.valor)
    if (Number(v.valor) > g.maiorValor) g.maiorValor = Number(v.valor)
  }
  return Array.from(mapa.values())
})

function toggleGrupo(chave) {
  gruposExpandidos.value[chave] = !gruposExpandidos.value[chave]
}

function abrirCadastro() {
  erroFormulario.value = ''
  novoVeiculo.value = {
    modelo: '',
    categoria: 'CARRO',
    ano: 2024,
    numero_de_serie: '',
    potencia: '',
    valor: '',
    km: 0,
    status: 'DISPONIVEL',
    condicao: 'SEMINOVO',
    is_actived: 's',
  }
  modalCadastroAberto.value = true
}

function salvarNovoVeiculo() {
  const erro = validarVeiculo(novoVeiculo.value, props.veiculos)
  if (erro) {
    erroFormulario.value = erro
    return
  }

  emit('add-vehicle', {
    ...novoVeiculo.value,
    modelo: novoVeiculo.value.modelo.trim(),
    ano: Number(novoVeiculo.value.ano),
    valor: Number(novoVeiculo.value.valor),
    km: Number(novoVeiculo.value.km || 0),
    numero_de_serie: novoVeiculo.value.numero_de_serie.toUpperCase().trim(),
  })
  erroFormulario.value = ''
  modalCadastroAberto.value = false
}

function abrirEdicao(veiculo) {
  erroFormulario.value = ''
  veiculoEmEdicao.value = { ...veiculo }
}

function salvarEdicao() {
  if (!veiculoEmEdicao.value) return
  const erro = validarVeiculo(
    veiculoEmEdicao.value,
    props.veiculos,
    veiculoEmEdicao.value.id
  )
  if (erro) {
    erroFormulario.value = erro
    return
  }

  emit('update-vehicle', {
    ...veiculoEmEdicao.value,
    modelo: veiculoEmEdicao.value.modelo.trim(),
    ano: Number(veiculoEmEdicao.value.ano),
    valor: Number(veiculoEmEdicao.value.valor),
    km: Number(veiculoEmEdicao.value.km),
  })
  erroFormulario.value = ''
  veiculoEmEdicao.value = null
}

function abrirExclusao(veiculo) {
  if (veiculo.status === 'VENDIDO') return
  veiculoParaExcluir.value = veiculo
}

function confirmarExclusao() {
  if (!veiculoParaExcluir.value) return
  emit('delete-vehicle', veiculoParaExcluir.value.id)
  veiculoParaExcluir.value = null
}

function alternarAtivo(veiculo) {
  emit('update-vehicle', {
    ...veiculo,
    is_actived: veiculo.is_actived === 's' ? 'n' : 's',
  })
}
</script>

<template>
  <div class="vehicles-tab">
    <!-- Barra de ações e filtros -->
    <div class="card toolbar">
      <div class="toolbar-top">
        <div class="view-switch">
          <button
            class="switch-btn"
            :class="{ active: modoVisao === 'AGRUPADA' }"
            @click="modoVisao = 'AGRUPADA'"
          >
            Visão Agrupada (Modelo + Ano)
          </button>
          <button
            class="switch-btn"
            :class="{ active: modoVisao === 'UNITARIA' }"
            @click="modoVisao = 'UNITARIA'"
          >
            Visão Unitária (Chassi / Série)
          </button>
        </div>

        <button class="btn btn-primary" @click="abrirCadastro">
          + Cadastrar Veículo
        </button>
      </div>

      <div class="filters-row">
        <input
          v-model="busca"
          type="text"
          class="input search-input"
          placeholder="Buscar por modelo, ano ou nº de série (chassi)..."
        />

        <select v-model="filtroCategoria" class="select filter-select">
          <option value="TODAS">Todas as categorias</option>
          <option value="CARRO">Carro</option>
          <option value="MOTO">Moto</option>
          <option value="UTILITARIO">Utilitário</option>
        </select>

        <select v-model="filtroStatus" class="select filter-select">
          <option value="TODOS">Todos os status</option>
          <option value="DISPONIVEL">Disponível</option>
          <option value="RESERVADO">Reservado</option>
          <option value="VENDIDO">Vendido</option>
        </select>

        <select v-model="filtroCondicao" class="select filter-select">
          <option value="TODAS">Novo e Seminovo</option>
          <option value="NOVO">0 km (Novo)</option>
          <option value="SEMINOVO">Seminovo</option>
        </select>

        <label class="checkbox-inline">
          <input v-model="mostrarInativos" type="checkbox" />
          Mostrar inativos
        </label>
      </div>
    </div>

    <!-- MODO AGRUPADO (Modelo + Ano) -->
    <div v-if="modoVisao === 'AGRUPADA'" class="groups-list">
      <div v-if="gruposVeiculos.length === 0" class="card empty-state">
        Nenhum veículo encontrado com os filtros selecionados.
      </div>

      <div v-for="grupo in gruposVeiculos" :key="grupo.chave" class="card group-card">
        <div class="group-header" @click="toggleGrupo(grupo.chave)">
          <div class="group-title">
            <span class="chevron">{{ gruposExpandidos[grupo.chave] ? '▼' : '▶' }}</span>
            <div>
              <h3>{{ grupo.modelo }} <span class="year-tag">{{ grupo.ano }}</span></h3>
              <p class="group-sub">
                {{ grupo.unidades.length }} unidade(s) no banco •
                <span v-if="grupo.menorValor === grupo.maiorValor">
                  {{ formatCurrency(grupo.menorValor) }}
                </span>
                <span v-else>
                  De {{ formatCurrency(grupo.menorValor) }} até {{ formatCurrency(grupo.maiorValor) }}
                </span>
              </p>
            </div>
          </div>

          <div class="group-badges">
            <span v-if="grupo.disponiveis" class="badge badge-success">
              {{ grupo.disponiveis }} disponível(is)
            </span>
            <span v-if="grupo.reservados" class="badge badge-warning">
              {{ grupo.reservados }} reservado(s)
            </span>
            <span v-if="grupo.vendidos" class="badge badge-info">
              {{ grupo.vendidos }} vendido(s)
            </span>
          </div>
        </div>

        <!-- Drill-down com cada unidade física (numero_de_serie individual) -->
        <div v-if="gruposExpandidos[grupo.chave]" class="group-units table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nº de Série (Chassi)</th>
                <th>Potência</th>
                <th>KM</th>
                <th>Condição</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Ações do Gerente</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in grupo.unidades" :key="u.id" :class="{ inactive: u.is_actived === 'n' }">
                <td class="mono">{{ u.numero_de_serie }}</td>
                <td>{{ u.potencia }}</td>
                <td>{{ formatKm(u.km) }}</td>
                <td>{{ formatEnumLabel(u.condicao) }}</td>
                <td><strong>{{ formatCurrency(u.valor) }}</strong></td>
                <td>
                  <span class="badge" :class="statusBadgeClass(u.status)">
                    {{ formatEnumLabel(u.status) }}
                  </span>
                </td>
                <td class="actions-cell">
                  <button class="btn btn-secondary btn-sm" @click="abrirEdicao(u)">
                    Editar
                  </button>
                  <button class="btn btn-secondary btn-sm" @click="alternarAtivo(u)">
                    {{ u.is_actived === 's' ? 'Inativar' : 'Reativar' }}
                  </button>
                  <button
                    class="btn btn-danger-outline btn-sm"
                    :disabled="u.status === 'VENDIDO'"
                    :title="u.status === 'VENDIDO' ? 'Veículos vendidos não podem ser excluídos' : 'Excluir veículo permanentemente'"
                    @click="abrirExclusao(u)"
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- MODO UNITÁRIO (Tabela direta da entidade veiculos) -->
    <div v-else class="card table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Modelo</th>
            <th>Ano</th>
            <th>Nº de Série</th>
            <th>Potência</th>
            <th>KM</th>
            <th>Condição</th>
            <th>Valor</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="v in veiculosFiltrados" :key="v.id" :class="{ inactive: v.is_actived === 'n' }">
            <td>#{{ v.id }}</td>
            <td><strong>{{ v.modelo }}</strong></td>
            <td>{{ v.ano }}</td>
            <td class="mono">{{ v.numero_de_serie }}</td>
            <td>{{ v.potencia }}</td>
            <td>{{ formatKm(v.km) }}</td>
            <td>{{ formatEnumLabel(v.condicao) }}</td>
            <td><strong>{{ formatCurrency(v.valor) }}</strong></td>
            <td>
              <span class="badge" :class="statusBadgeClass(v.status)">
                {{ formatEnumLabel(v.status) }}
              </span>
            </td>
            <td class="actions-cell">
              <button class="btn btn-secondary btn-sm" @click="abrirEdicao(v)">Editar</button>
              <button class="btn btn-secondary btn-sm" @click="alternarAtivo(v)">
                {{ v.is_actived === 's' ? 'Inativar' : 'Reativar' }}
              </button>
              <button
                class="btn btn-danger-outline btn-sm"
                :disabled="v.status === 'VENDIDO'"
                :title="v.status === 'VENDIDO' ? 'Veículos vendidos não podem ser excluídos' : 'Excluir veículo permanentemente'"
                @click="abrirExclusao(v)"
              >
                Excluir
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal: Cadastrar Veículo -->
    <div v-if="modalCadastroAberto" class="modal-backdrop" @click.self="modalCadastroAberto = false">
      <div class="modal">
        <div class="modal-header">
          <h3>Cadastrar Novo Veículo</h3>
          <button class="btn btn-secondary btn-sm" @click="modalCadastroAberto = false">✕</button>
        </div>
        <form @submit.prevent="salvarNovoVeiculo">
          <div class="modal-body">
            <p v-if="erroFormulario" class="form-error" role="alert">{{ erroFormulario }}</p>
            <div class="form-grid">
              <div class="form-field">
                <label>Tipo / Categoria *</label>
                <select v-model="novoVeiculo.categoria" class="select" required>
                  <option value="CARRO">Carro</option>
                  <option value="MOTO">Moto</option>
                  <option value="UTILITARIO">Utilitário</option>
                </select>
              </div>
              <div class="form-field">
                <label>Modelo *</label>
                <input
                  v-model="novoVeiculo.modelo"
                  class="input"
                  maxlength="50"
                  :placeholder="novoVeiculo.categoria === 'MOTO' ? 'Ex: Honda CB 500F' : 'Ex: VW Gol 1.0'"
                  required
                />
              </div>
              <div class="form-field">
                <label>Ano *</label>
                <input v-model="novoVeiculo.ano" type="number" class="input" min="1950" max="2030" required />
              </div>
              <div class="form-field">
                <label>Nº de Série / Chassi (17 chars) *</label>
                <input v-model="novoVeiculo.numero_de_serie" class="input mono" maxlength="17" placeholder="9BWAA05W88P..." required />
              </div>
              <div class="form-field">
                <label>{{ novoVeiculo.categoria === 'MOTO' ? 'Cilindrada / Potência' : 'Potência / Motor' }}</label>
                <input
                  v-model="novoVeiculo.potencia"
                  class="input"
                  maxlength="40"
                  :placeholder="novoVeiculo.categoria === 'MOTO' ? 'Ex: 500 cc (50 cv)' : 'Ex: 76 cv (1.0 Flex)'"
                />
              </div>
              <div class="form-field">
                <label>Valor (R$) *</label>
                <input v-model="novoVeiculo.valor" type="number" step="0.01" class="input" placeholder="25000.00" required />
              </div>
              <div class="form-field">
                <label>Quilometragem (KM)</label>
                <input v-model="novoVeiculo.km" type="number" step="0.1" class="input" min="0" />
              </div>
              <div class="form-field">
                <label>Condição</label>
                <select v-model="novoVeiculo.condicao" class="select">
                  <option value="SEMINOVO">Seminovo</option>
                  <option value="NOVO">0 km (Novo)</option>
                </select>
              </div>
              <div class="form-field">
                <label>Status Inicial</label>
                <select v-model="novoVeiculo.status" class="select">
                  <option value="DISPONIVEL">Disponível</option>
                  <option value="RESERVADO">Reservado</option>
                </select>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="modalCadastroAberto = false">Cancelar</button>
            <button type="submit" class="btn btn-primary">Salvar Veículo</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Editar Veículo (Preço / Status / Dados) -->
    <div v-if="veiculoEmEdicao" class="modal-backdrop" @click.self="veiculoEmEdicao = null">
      <div class="modal">
        <div class="modal-header">
          <h3>Editar Veículo #{{ veiculoEmEdicao.id }}</h3>
          <button class="btn btn-secondary btn-sm" @click="veiculoEmEdicao = null">✕</button>
        </div>
        <form @submit.prevent="salvarEdicao">
          <div class="modal-body">
            <p v-if="erroFormulario" class="form-error" role="alert">{{ erroFormulario }}</p>
            <div class="form-grid">
              <div class="form-field">
                <label>Tipo / Categoria</label>
                <select v-model="veiculoEmEdicao.categoria" class="select">
                  <option value="CARRO">Carro</option>
                  <option value="MOTO">Moto</option>
                  <option value="UTILITARIO">Utilitário</option>
                </select>
              </div>
              <div class="form-field">
                <label>Modelo</label>
                <input v-model="veiculoEmEdicao.modelo" class="input" maxlength="50" required />
              </div>
              <div class="form-field">
                <label>Ano</label>
                <input v-model="veiculoEmEdicao.ano" type="number" class="input" required />
              </div>
              <div class="form-field">
                <label>Valor (R$)</label>
                <input v-model="veiculoEmEdicao.valor" type="number" step="0.01" class="input" required />
              </div>
              <div class="form-field">
                <label>Status</label>
                <select v-model="veiculoEmEdicao.status" class="select">
                  <option value="DISPONIVEL">Disponível</option>
                  <option value="RESERVADO">Reservado</option>
                  <option value="VENDIDO">Vendido</option>
                </select>
              </div>
              <div class="form-field">
                <label>KM</label>
                <input v-model="veiculoEmEdicao.km" type="number" step="0.1" class="input" />
              </div>
              <div class="form-field">
                <label>Ativo no sistema (`is_actived`)</label>
                <select v-model="veiculoEmEdicao.is_actived" class="select">
                  <option value="s">Sim ('s')</option>
                  <option value="n">Não ('n')</option>
                </select>
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="veiculoEmEdicao = null">Cancelar</button>
            <button type="submit" class="btn btn-primary">Salvar Alterações</button>
          </div>
        </form>
      </div>
    </div>

    <!-- Modal: Confirmar Exclusão Irreversível -->
    <div v-if="veiculoParaExcluir" class="modal-backdrop" @click.self="veiculoParaExcluir = null">
      <div class="modal">
        <div class="modal-header">
          <h3>Confirmar Exclusão de Veículo</h3>
          <button class="btn btn-secondary btn-sm" @click="veiculoParaExcluir = null">✕</button>
        </div>
        <div class="modal-body">
          <div class="danger-box" role="alert">
            <strong>Atenção: esta ação é irreversível!</strong>
            <p>
              Ao confirmar, o veículo será removido permanentemente do banco de dados
              e não poderá ser recuperado.
            </p>
          </div>

          <div class="delete-summary">
            <p><strong>Modelo:</strong> {{ veiculoParaExcluir.modelo }} ({{ veiculoParaExcluir.ano }})</p>
            <p><strong>Chassi:</strong> <span class="mono">{{ veiculoParaExcluir.numero_de_serie }}</span></p>
            <p><strong>Valor:</strong> {{ formatCurrency(veiculoParaExcluir.valor) }}</p>
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-secondary" @click="veiculoParaExcluir = null">
            Cancelar
          </button>
          <button type="button" class="btn btn-danger" @click="confirmarExclusao">
            Sim, excluir permanentemente
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.form-error {
  background: var(--danger-soft);
  color: var(--danger);
  border: 1px solid rgba(248, 113, 113, 0.35);
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
  margin-bottom: 12px;
}

.danger-box {
  background: var(--danger-soft);
  color: var(--danger);
  border: 1px solid rgba(248, 113, 113, 0.35);
  border-radius: 10px;
  padding: 14px;
  margin-bottom: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.88rem;
}

.delete-summary {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 0.9rem;
}

.btn-danger {
  background: var(--danger);
  color: #ffffff;
}

.btn-danger:hover {
  background: #991b1b;
}

button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.vehicles-tab {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar {
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.toolbar-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.view-switch {
  display: inline-flex;
  background: var(--bg);
  padding: 4px;
  border-radius: 10px;
  border: 1px solid var(--border);
}

.switch-btn {
  border: none;
  background: transparent;
  padding: 7px 14px;
  border-radius: 7px;
  font-weight: 600;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.switch-btn.active {
  background: var(--surface);
  color: var(--primary);
  box-shadow: var(--shadow);
}

.filters-row {
  display: flex;
  gap: 10px;
  align-items: center;
  flex-wrap: wrap;
}

.search-input {
  flex: 1;
  min-width: 220px;
}

.filter-select {
  width: 180px;
}

.checkbox-inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  color: var(--text-muted);
  cursor: pointer;
}

.groups-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.group-card {
  overflow: hidden;
}

.group-header {
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  cursor: pointer;
  transition: background 0.15s ease;
}

.group-header:hover {
  background: var(--surface-muted);
}

.group-title {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chevron {
  font-size: 0.78rem;
  color: var(--text-muted);
  width: 16px;
}

.group-title h3 {
  font-size: 1.02rem;
}

.year-tag {
  font-weight: 500;
  color: var(--text-muted);
}

.group-sub {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.group-badges {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.group-units {
  border-top: 1px solid var(--border);
}

.actions-cell {
  display: flex;
  gap: 6px;
}

.inactive {
  opacity: 0.55;
}

.empty-state {
  padding: 36px;
  text-align: center;
  color: var(--text-muted);
}
</style>
