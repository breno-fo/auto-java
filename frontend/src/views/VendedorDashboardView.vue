<script setup>
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { useDealershipStore } from '../stores/dealershipStore'
import { computed, onMounted, ref } from 'vue'
import { formatCurrency, formatKm, formatEnumLabel, statusBadgeClass } from '../utils/formatters'
import ClientsTab from '../components/ClientsTab.vue'
import AiAssistantWidget from '../components/AiAssistantWidget.vue'

const router = useRouter()
const auth = useAuthStore()
const store = useDealershipStore()

const abaAtiva = ref('estoque') // 'estoque' | 'clientes'

onMounted(() => {
  store.carregarDados()
})
const busca = ref('')
const filtroCategoria = ref('TODAS') // 'TODAS' | 'CARRO' | 'MOTO' | 'UTILITARIO'
const apenasDisponiveis = ref(true)

// Modal de reserva rápida (48h)
const veiculoParaReservar = ref(null)
const clienteReservaId = ref('')

const veiculosFiltrados = computed(() => {
  // Pega o texto digitado, tira espaços extras e deixa tudo minúsculo
  const termo = busca.value.trim().toLowerCase()

  return store.veiculos.filter((v) => {
    const cat = String(v.categoria || 'CARRO').toUpperCase()
    // 1. Se o carro não estiver ativo no sistema, fica fora
    if (v.is_actived !== 's') return false

    // 2. Filtro por categoria (Carro / Moto / Utilitário)
    if (filtroCategoria.value !== 'TODAS' && cat !== filtroCategoria.value) return false

    // 3. Se o checkbox estiver marcado e o carro não for DISPONIVEL, fica fora
    if (apenasDisponiveis.value && v.status !== 'DISPONIVEL') return false

    // 3. Se o vendedor digitou algo na busca, checa se bate com modelo ou chassi
    if (termo) {
      const bateModelo = v.modelo.toLowerCase().includes(termo)
      const bateChassi = v.numero_de_serie.toLowerCase().includes(termo)
      if (!bateModelo && !bateChassi) return false
    }

    // Passou por todos os filtros: entra na lista!
    return true
  })
})

function sair() {
  auth.sair()
  router.push({ name: 'login' })
}

// Registra o atendimento vinculando automaticamente ao vendedor logado
function aoAdicionarAtendimento({ cliente_id, nota }) {
  store.adicionarAtendimento({
    cliente_id,
    funcionarios_id: auth.usuario.id,
    nota,
  })
}

function abrirModalReserva(veiculo) {
  veiculoParaReservar.value = veiculo
  clienteReservaId.value = store.clientes[0]?.id || ''
}

function confirmarReserva() {
  if (!veiculoParaReservar.value || !clienteReservaId.value) return
  store.reservarVeiculo({
    veiculos_id: veiculoParaReservar.value.id,
    cliente_id: Number(clienteReservaId.value),
    funcionarios_id: auth.usuario.id,
  })
  veiculoParaReservar.value = null
}
</script>

<template>
  <div class="vendedor-shell">
    <header class="vendedor-topbar">
      <div>
        <strong>Gerenciamento de Concessionária · Pátio</strong>
        <p>Olá, {{ auth.usuario?.nome }}</p>
      </div>
      <button class="btn btn-secondary btn-sm" @click="sair">Sair</button>
    </header>

    <nav class="vendedor-tabs" aria-label="Navegação do vendedor">
      <button
        class="tab-btn"
        :class="{ active: abaAtiva === 'estoque' }"
        @click="abaAtiva = 'estoque'"
      >
        Estoque ({{ veiculosFiltrados.length }})
      </button>
      <button
        class="tab-btn"
        :class="{ active: abaAtiva === 'clientes' }"
        @click="abaAtiva = 'clientes'"
      >
        Clientes ({{ store.clientes.length }})
      </button>
    </nav>

    <main class="vendedor-content">
      <Transition name="fade-slide" mode="out-in">
        <!-- Aba 1: Consulta Rápida de Estoque -->
        <div v-if="abaAtiva === 'estoque'" key="estoque" class="aba-stack">
          <div class="filtros card">
            <input
              v-model="busca"
              type="text"
              class="input"
              placeholder="Buscar por modelo ou chassi..."
            />
            <div class="categoria-pills">
              <button
                type="button"
                class="cat-pill"
                :class="{ active: filtroCategoria === 'TODAS' }"
                @click="filtroCategoria = 'TODAS'"
              >
                Todos
              </button>
              <button
                type="button"
                class="cat-pill"
                :class="{ active: filtroCategoria === 'CARRO' }"
                @click="filtroCategoria = 'CARRO'"
              >
                Carros
              </button>
              <button
                type="button"
                class="cat-pill"
                :class="{ active: filtroCategoria === 'MOTO' }"
                @click="filtroCategoria = 'MOTO'"
              >
                Motos
              </button>
              <button
                type="button"
                class="cat-pill"
                :class="{ active: filtroCategoria === 'UTILITARIO' }"
                @click="filtroCategoria = 'UTILITARIO'"
              >
                Utilitários
              </button>
            </div>
            <label class="checkbox-label">
              <input type="checkbox" v-model="apenasDisponiveis" />
              Mostrar apenas disponíveis
            </label>
          </div>

          <p v-if="veiculosFiltrados.length === 0" class="empty-msg">
            Nenhum veículo encontrado.
          </p>

          <div v-else class="lista-veiculos">
            <div v-for="v in veiculosFiltrados" :key="v.id" class="card veiculo-card">
              <div class="veiculo-topo">
                <div>
                  <span class="badge badge-neutral cat-badge">
                    {{ formatEnumLabel(v.categoria || 'CARRO') }}
                  </span>
                  <strong>{{ v.modelo }} ({{ v.ano }})</strong>
                </div>
                <span :class="['badge', statusBadgeClass(v.status)]">
                  {{ formatEnumLabel(v.status) }}
                </span>
              </div>

              <p class="veiculo-preco">{{ formatCurrency(v.valor) }}</p>

              <div class="veiculo-detalhes">
                <span>{{ formatKm(v.km) }}</span>
                <span>{{ v.potencia }}</span>
                <span class="mono">Chassi: {{ v.numero_de_serie }}</span>
              </div>

              <div v-if="v.status === 'DISPONIVEL'" class="veiculo-acoes">
                <button class="btn btn-primary btn-sm" @click="abrirModalReserva(v)">
                  Reservar (48h)
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Aba 2: Clientes & Atendimentos (componente reutilizado!) -->
        <ClientsTab
          v-else
          key="clientes"
          :clientes="store.clientes"
          :historico="store.historico"
          :vendas="store.vendas"
          :veiculos="store.veiculos"
          :funcionarios="store.funcionarios"
          @add-client="store.adicionarCliente"
          @add-attendance="aoAdicionarAtendimento"
        />
      </Transition>
    </main>

    <!-- Modal: Reserva Rápida de 48h -->
    <div
      v-if="veiculoParaReservar"
      class="modal-backdrop"
      @click.self="veiculoParaReservar = null"
    >
      <div class="modal">
        <div class="modal-header">
          <h3>Reservar Veículo (48h)</h3>
          <button class="btn btn-secondary btn-sm" @click="veiculoParaReservar = null">✕</button>
        </div>
        <form @submit.prevent="confirmarReserva">
          <div class="modal-body">
            <p class="reserva-info">
              Você está reservando <strong>{{ veiculoParaReservar.modelo }} ({{ veiculoParaReservar.ano }})</strong>
              — {{ formatCurrency(veiculoParaReservar.valor) }}.
            </p>
            <div class="form-field">
              <label for="clienteReserva">Selecione o cliente interessado *</label>
              <select id="clienteReserva" v-model="clienteReservaId" class="select" required>
                <option v-for="c in store.clientes" :key="c.id" :value="c.id">
                  {{ c.nome }} — {{ c.cpf || c.numero }}
                </option>
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="veiculoParaReservar = null">
              Cancelar
            </button>
            <button type="submit" class="btn btn-primary">
              Confirmar Reserva
            </button>
          </div>
        </form>
      </div>
    </div>

    <AiAssistantWidget modo="vendedor" :veiculos="store.veiculos" />
  </div>
</template>

<style scoped>
.vendedor-shell {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.vendedor-topbar {
  background: var(--sidebar-bg);
  color: #ffffff;
  padding: 14px 18px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.vendedor-topbar p {
  font-size: 0.8rem;
  color: #94a3b8;
}

.vendedor-tabs {
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  padding: 10px 18px;
  display: flex;
  gap: 8px;
}

.tab-btn {
  flex: 1;
  max-width: 220px;
  padding: 10px 14px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface-muted);
  color: var(--text);
  font-weight: 600;
  transition: all 0.15s ease;
}

.tab-btn.active {
  background: var(--primary-gradient);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3);
}

.aba-stack {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.empty-msg {
  color: var(--text-muted);
  text-align: center;
  padding: 24px;
}

.vendedor-content {
  padding: 18px;
  max-width: 1020px;
  width: 100%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filtros {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.categoria-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.cat-pill {
  padding: 6px 14px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: rgba(7, 11, 20, 0.55);
  color: var(--text-muted);
  font-size: 0.82rem;
  font-weight: 600;
  transition: all 0.18s ease;
}

.cat-pill:hover {
  border-color: var(--border-strong);
  color: var(--text);
}

.cat-pill.active {
  background: var(--primary-gradient);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.cat-badge {
  margin-bottom: 6px;
  display: inline-flex;
}

.veiculo-topo > div {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.checkbox-label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.9rem;
  color: var(--text);
  cursor: pointer;
}

.lista-veiculos {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.veiculo-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.veiculo-card:hover {
  transform: translateY(-4px);
  border-color: rgba(59, 130, 246, 0.45);
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.45), 0 0 20px rgba(59, 130, 246, 0.12);
}

.veiculo-topo {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
}

.veiculo-preco {
  font-size: 1.35rem;
  font-weight: 800;
  background: var(--primary-gradient);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.veiculo-detalhes {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 14px;
  font-size: 0.84rem;
  color: var(--text-muted);
  border-top: 1px solid var(--border);
  padding-top: 10px;
}

.veiculo-acoes {
  display: flex;
  justify-content: flex-end;
  padding-top: 4px;
}

.reserva-info {
  font-size: 0.92rem;
  color: var(--text-muted);
}
</style>
