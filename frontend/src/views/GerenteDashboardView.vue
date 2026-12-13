<script setup>
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useDealershipStore } from '../stores/dealershipStore'

import OverviewTab from '../components/OverviewTab.vue'
import VehiclesTab from '../components/VehiclesTab.vue'
import SalesTab from '../components/SalesTab.vue'
import ClientsTab from '../components/ClientsTab.vue'
import TeamTab from '../components/TeamTab.vue'
import AiAssistantWidget from '../components/AiAssistantWidget.vue'

const router = useRouter()
const auth = useAuthStore()
const store = useDealershipStore()

const abaAtiva = ref('overview')

onMounted(() => {
  store.carregarDados()
})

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

function sair() {
  auth.sair()
  router.push({ name: 'login' })
}

function aoAdicionarAtendimento({ cliente_id, nota }) {
  store.adicionarAtendimento({
    cliente_id,
    funcionarios_id: auth.usuario.id,
    nota,
  })
}
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <div class="sidebar-brand">
        <div class="brand-badge">GC</div>
        <div>
          <strong>Gerenciamento de Concessionária</strong>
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
          <strong>{{ auth.usuario?.nome }}</strong>
          <span>@{{ auth.usuario?.usuario }}</span>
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
        <span class="badge badge-info">Perfil: Gerente</span>
      </header>

      <main class="content">
        <Transition name="fade-slide" mode="out-in">
          <OverviewTab
            v-if="abaAtiva === 'overview'"
            key="overview"
            :veiculos="store.veiculos"
            :vendas="store.vendas"
            :clientes="store.clientes"
            :funcionarios="store.funcionarios"
            @navigate="(tab) => (abaAtiva = tab)"
          />

          <VehiclesTab
            v-else-if="abaAtiva === 'veiculos'"
            key="veiculos"
            :veiculos="store.veiculos"
            @add-vehicle="store.adicionarVeiculo"
            @update-vehicle="store.atualizarVeiculo"
            @delete-vehicle="store.excluirVeiculo"
          />

          <SalesTab
            v-else-if="abaAtiva === 'vendas'"
            key="vendas"
            :vendas="store.vendas"
            :veiculos="store.veiculos"
            :clientes="store.clientes"
            :funcionarios="store.funcionarios"
            @register-sale="store.registrarVenda"
          />

          <ClientsTab
            v-else-if="abaAtiva === 'clientes'"
            key="clientes"
            :clientes="store.clientes"
            :historico="store.historico"
            :vendas="store.vendas"
            :veiculos="store.veiculos"
            :funcionarios="store.funcionarios"
            @add-client="store.adicionarCliente"
            @add-attendance="aoAdicionarAtendimento"
          />

          <TeamTab
            v-else-if="abaAtiva === 'equipe'"
            key="equipe"
            :funcionarios="store.funcionarios"
            :vendas="store.vendas"
            @add-employee="store.adicionarFuncionario"
            @toggle-employee="store.alternarStatusFuncionario"
          />
        </Transition>
      </main>
    </div>

    <AiAssistantWidget
      modo="gerente"
      :veiculos="store.veiculos"
      :vendas="store.vendas"
      :clientes="store.clientes"
    />
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 260px;
  background: rgba(9, 14, 26, 0.94);
  backdrop-filter: blur(14px);
  border-right: 1px solid var(--border);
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
  border-bottom: 1px solid var(--border);
}

.brand-badge {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background: var(--primary-gradient);
  color: #ffffff;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--glow-primary);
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
  transform: translateX(3px);
}

.nav-item.active {
  background: var(--primary-gradient);
  color: #ffffff;
  box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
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
