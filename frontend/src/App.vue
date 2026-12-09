<script setup>
import { computed, ref } from 'vue'
import {
  initialClientes,
  initialFuncionarios,
  initialHistoricoAtendimento,
  initialVeiculos,
  initialVendas,
} from './data/mockDatabase'
import LoginView from './components/LoginView.vue'
import OverviewTab from './components/OverviewTab.vue'
import VehiclesTab from './components/VehiclesTab.vue'
import SalesTab from './components/SalesTab.vue'
import ClientsTab from './components/ClientsTab.vue'
import TeamTab from './components/TeamTab.vue'
import AiAssistantWidget from './components/AiAssistantWidget.vue'

// Estado de autenticação exemplificativa
const usuarioLogado = ref(null) // null | { email, perfil }
const abaAtiva = ref('overview') // 'overview' | 'veiculos' | 'vendas' | 'clientes' | 'equipe'

// Estado reativo simulando as 5 tabelas do MySQL
const funcionarios = ref([...initialFuncionarios])
const veiculos = ref([...initialVeiculos])
const clientes = ref([...initialClientes])
const vendas = ref([...initialVendas])
const historico = ref([...initialHistoricoAtendimento])

const gerenteAtual = computed(
  () => funcionarios.value.find((f) => f.funcao === 'GERENTE' && f.is_actived === 's') || funcionarios.value[0]
)

const titulosAba = {
  overview: {
    titulo: 'Visão Geral do Gerente',
    subtitulo: 'Resumo de estoque, vendas recentes e clientes em negociação',
  },
  veiculos: {
    titulo: 'Estoque & Veículos',
    subtitulo: 'Consulte agrupado por Modelo + Ano ou unidade por unidade via Chassi',
  },
  vendas: {
    titulo: 'Vendas & Histórico',
    subtitulo: 'Acompanhe quem vendeu, para qual cliente e registre novas vendas',
  },
  clientes: {
    titulo: 'Clientes & Atendimentos',
    subtitulo: 'Histórico completo, linha do tempo e contato direto via WhatsApp/E-mail',
  },
  equipe: {
    titulo: 'Equipe da Concessionária',
    subtitulo: 'Gerentes e vendedores cadastrados no sistema',
  },
}

function aoLogar(dados) {
  usuarioLogado.value = dados
  abaAtiva.value = 'overview'
}

function sair() {
  usuarioLogado.value = null
}

// Handlers simulando persistência (futuramente chamadas fetch() na API Java)
function adicionarVeiculo(payload) {
  const nextId = Math.max(0, ...veiculos.value.map((v) => v.id)) + 1
  veiculos.value.unshift({ id: nextId, ...payload })
}

function atualizarVeiculo(atualizado) {
  const idx = veiculos.value.findIndex((v) => v.id === atualizado.id)
  if (idx !== -1) {
    veiculos.value[idx] = { ...atualizado }
  }
}

function registrarVenda(payload) {
  const nextId = Math.max(0, ...vendas.value.map((v) => v.id)) + 1
  vendas.value.unshift({ id: nextId, ...payload })

  // Baixa automática no veículo
  const veic = veiculos.value.find((v) => v.id === payload.veiculos_id)
  if (veic) veic.status = 'VENDIDO'

  // Atualiza situação do cliente
  const cli = clientes.value.find((c) => c.id === payload.cliente_id)
  if (cli) cli.situacao = 'COMPROU'

  // Registro automático na linha do tempo
  const nextHistId = Math.max(0, ...historico.value.map((h) => h.id)) + 1
  historico.value.push({
    id: nextHistId,
    funcionarios_id: payload.funcionarios_id,
    cliente_id: payload.cliente_id,
    dt_atend: new Date().toISOString(),
    nota: `Venda concluída (${veic ? veic.modelo : 'Veículo'}).`,
  })
}

function adicionarCliente(payload) {
  const nextId = Math.max(0, ...clientes.value.map((c) => c.id)) + 1
  clientes.value.unshift({ id: nextId, ...payload })
}

function adicionarAtendimento({ cliente_id, nota }) {
  const nextId = Math.max(0, ...historico.value.map((h) => h.id)) + 1
  historico.value.push({
    id: nextId,
    funcionarios_id: gerenteAtual.value.id,
    cliente_id,
    dt_atend: new Date().toISOString(),
    nota,
  })
}

function adicionarFuncionario(payload) {
  const nextId = Math.max(0, ...funcionarios.value.map((f) => f.id)) + 1
  funcionarios.value.push({
    id: nextId,
    is_actived: 's',
    dt_demissao: null,
    ...payload,
  })
}

function alternarStatusFuncionario(func) {
  const alvo = funcionarios.value.find((f) => f.id === func.id)
  if (!alvo) return
  if (alvo.is_actived === 's') {
    alvo.is_actived = 'n'
    alvo.dt_demissao = new Date().toISOString()
  } else {
    alvo.is_actived = 's'
    alvo.dt_demissao = null
  }
}
</script>

<template>
  <!-- Tela de Login -->
  <LoginView v-if="!usuarioLogado" @login="aoLogar" />

  <!-- Aviso caso escolha perfil Vendedor neste protótipo focado no Gerente -->
  <div v-else-if="usuarioLogado.perfil === 'VENDEDOR'" class="vendedor-placeholder">
    <div class="card placeholder-card">
      <span class="badge badge-warning">Em construção</span>
      <h2>Dashboard do Vendedor</h2>
      <p>
        Você entrou como <strong>{{ usuarioLogado.email }}</strong> (Perfil Vendedor).
        Nesta primeira etapa estamos validando o <strong>Dashboard do Gerente</strong>.
        Na próxima etapa montaremos o painel simplificado de pátio para o vendedor!
      </p>
      <div class="placeholder-actions">
        <button class="btn btn-primary" @click="usuarioLogado.perfil = 'GERENTE'">
          Acessar Dashboard do Gerente
        </button>
        <button class="btn btn-secondary" @click="sair">Voltar ao Login</button>
      </div>
    </div>
  </div>

  <!-- Dashboard do Gerente -->
  <div v-else class="app-shell">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-badge">AJ</div>
        <div>
          <strong>Auto Java</strong>
          <span>Painel do Gerente</span>
        </div>
      </div>

      <nav class="sidebar-nav">
        <button
          class="nav-item"
          :class="{ active: abaAtiva === 'overview' }"
          @click="abaAtiva = 'overview'"
        >
          Visão Geral
        </button>
        <button
          class="nav-item"
          :class="{ active: abaAtiva === 'veiculos' }"
          @click="abaAtiva = 'veiculos'"
        >
          Estoque & Veículos
        </button>
        <button
          class="nav-item"
          :class="{ active: abaAtiva === 'vendas' }"
          @click="abaAtiva = 'vendas'"
        >
          Vendas & Histórico
        </button>
        <button
          class="nav-item"
          :class="{ active: abaAtiva === 'clientes' }"
          @click="abaAtiva = 'clientes'"
        >
          Clientes & Contato
        </button>
        <button
          class="nav-item"
          :class="{ active: abaAtiva === 'equipe' }"
          @click="abaAtiva = 'equipe'"
        >
          Equipe (Funcionários)
        </button>
      </nav>

      <div class="sidebar-footer">
        <div class="user-info">
          <strong>{{ gerenteAtual?.nome }}</strong>
          <span>{{ usuarioLogado.email }}</span>
        </div>
        <button class="btn-logout" @click="sair">Sair</button>
      </div>
    </aside>

    <div class="main-area">
      <header class="topbar">
        <div>
          <h1>{{ titulosAba[abaAtiva].titulo }}</h1>
          <p>{{ titulosAba[abaAtiva].subtitulo }}</p>
        </div>
        <span class="badge badge-info">Protótipo Frontend (Mock MySQL)</span>
      </header>

      <main class="content">
        <OverviewTab
          v-if="abaAtiva === 'overview'"
          :veiculos="veiculos"
          :vendas="vendas"
          :clientes="clientes"
          :funcionarios="funcionarios"
          @navigate="(tab) => (abaAtiva = tab)"
        />

        <VehiclesTab
          v-else-if="abaAtiva === 'veiculos'"
          :veiculos="veiculos"
          @add-vehicle="adicionarVeiculo"
          @update-vehicle="atualizarVeiculo"
        />

        <SalesTab
          v-else-if="abaAtiva === 'vendas'"
          :vendas="vendas"
          :veiculos="veiculos"
          :clientes="clientes"
          :funcionarios="funcionarios"
          @register-sale="registrarVenda"
        />

        <ClientsTab
          v-else-if="abaAtiva === 'clientes'"
          :clientes="clientes"
          :historico="historico"
          :vendas="vendas"
          :veiculos="veiculos"
          :funcionarios="funcionarios"
          @add-client="adicionarCliente"
          @add-attendance="adicionarAtendimento"
        />

        <TeamTab
          v-else-if="abaAtiva === 'equipe'"
          :funcionarios="funcionarios"
          :vendas="vendas"
          @add-employee="adicionarFuncionario"
          @toggle-employee="alternarStatusFuncionario"
        />
      </main>
    </div>

    <AiAssistantWidget :veiculos="veiculos" :vendas="vendas" :clientes="clientes" />
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 250px;
  background: var(--sidebar-bg);
  color: var(--sidebar-text);
  display: flex;
  flex-direction: column;
  padding: 20px 14px;
  flex-shrink: 0;
}

.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 8px 22px;
  border-bottom: 1px solid #1e293b;
}

.brand-badge {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: var(--primary);
  color: #ffffff;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}

.sidebar-brand strong {
  display: block;
  color: #ffffff;
  font-size: 1.05rem;
}

.sidebar-brand span {
  font-size: 0.76rem;
  color: #94a3b8;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 20px;
  flex: 1;
}

.nav-item {
  width: 100%;
  text-align: left;
  border: none;
  background: transparent;
  color: var(--sidebar-text);
  padding: 11px 14px;
  border-radius: 8px;
  font-weight: 600;
  font-size: 0.92rem;
  transition: all 0.15s ease;
}

.nav-item:hover {
  background: var(--sidebar-active);
  color: #ffffff;
}

.nav-item.active {
  background: var(--primary);
  color: #ffffff;
}

.sidebar-footer {
  border-top: 1px solid #1e293b;
  padding-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.user-info strong {
  display: block;
  color: #ffffff;
  font-size: 0.85rem;
}

.user-info span {
  font-size: 0.74rem;
  color: #94a3b8;
  word-break: break-all;
}

.btn-logout {
  border: 1px solid #334155;
  background: transparent;
  color: #cbd5e1;
  padding: 7px;
  border-radius: 8px;
  font-weight: 600;
}

.btn-logout:hover {
  background: #1e293b;
  color: #ffffff;
}

.main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 18px 28px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.topbar h1 {
  font-size: 1.3rem;
}

.topbar p {
  font-size: 0.84rem;
  color: var(--text-muted);
}

.content {
  padding: 24px 28px 80px;
}

.vendedor-placeholder {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.placeholder-card {
  max-width: 480px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

.placeholder-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

@media (max-width: 820px) {
  .app-shell {
    flex-direction: column;
  }
  .sidebar {
    width: 100%;
    padding: 14px;
  }
  .sidebar-nav {
    flex-direction: row;
    overflow-x: auto;
    margin-top: 12px;
  }
  .nav-item {
    white-space: nowrap;
    width: auto;
  }
  .content {
    padding: 16px 14px 80px;
  }
}
</style>
