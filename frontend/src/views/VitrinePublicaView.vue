<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { initialVeiculos } from '../data/mockDatabase'
import { IS_MOCK_MODE } from '../services/api'
import { listarVeiculosPublicosApi } from '../services/aiService'
import {
  formatCurrency,
  formatEnumLabel,
  formatKm,
  whatsappLink,
} from '../utils/formatters'
import AiAssistantWidget from '../components/AiAssistantWidget.vue'

// Número comercial configurável da concessionária (ex.: DDD 91 - Belém/PA)
const TELEFONE_LOJA = '91999998888'
const TELEFONE_EXIBICAO = '(91) 99999-8888'

const veiculos = ref([])
const carregando = ref(false)
const busca = ref('')
const filtroCategoria = ref('TODAS')
const filtroCondicao = ref('TODAS')
const veiculoSelecionado = ref(null)

async function carregarVitrine() {
  if (IS_MOCK_MODE) {
    veiculos.value = initialVeiculos.filter(
      (v) => v.is_actived === 's' && v.status === 'DISPONIVEL'
    )
    return
  }

  carregando.value = true
  try {
    const lista = await listarVeiculosPublicosApi()
    veiculos.value = lista || []
  } catch {
    // Se a API estiver offline, exibe catálogo demonstrativo sem quebrar a página
    veiculos.value = initialVeiculos.filter(
      (v) => v.is_actived === 's' && v.status === 'DISPONIVEL'
    )
  } finally {
    carregando.value = false
  }
}

onMounted(carregarVitrine)

const veiculosFiltrados = computed(() => {
  const termo = busca.value.trim().toLowerCase()
  return veiculos.value.filter((v) => {
    const cat = String(v.categoria || 'CARRO').toUpperCase()
    const cond = String(v.condicao || 'SEMINOVO').toUpperCase()
    if (filtroCategoria.value !== 'TODAS' && cat !== filtroCategoria.value) return false
    if (filtroCondicao.value !== 'TODAS' && cond !== filtroCondicao.value) return false
    if (termo) {
      const m1 = String(v.modelo || '').toLowerCase().includes(termo)
      const m2 = String(v.ano || '').includes(termo)
      const m3 = String(v.potencia || '').toLowerCase().includes(termo)
      if (!m1 && !m2 && !m3) return false
    }
    return true
  })
})

function linkWhatsappVeiculo(v) {
  const msg = `Olá! Vi o ${v.modelo} (${v.ano}) por ${formatCurrency(v.valor)} na vitrine do sistema de Gerenciamento de Concessionária e gostaria de mais informações.`
  return whatsappLink(TELEFONE_LOJA, msg)
}
</script>

<template>
  <div class="vitrine-page">
    <!-- Barra Superior -->
    <header class="vitrine-header">
      <div class="header-inner">
        <div class="brand">
          <div class="brand-badge">GC</div>
          <div>
            <strong>Gerenciamento de Concessionária</strong>
            <span>Showroom de Carros, Motos & Utilitários</span>
          </div>
        </div>

        <div class="header-actions">
          <a :href="`tel:+55${TELEFONE_LOJA}`" class="btn btn-secondary btn-sm">
            Ligar: {{ TELEFONE_EXIBICAO }}
          </a>
          <a
            :href="whatsappLink(TELEFONE_LOJA, 'Olá! Gostaria de falar com um vendedor da concessionária.')"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-success btn-sm"
          >
            WhatsApp
          </a>
          <RouterLink to="/login" class="btn btn-secondary btn-sm">
            Entrar
          </RouterLink>
        </div>
      </div>
    </header>

    <!-- Hero -->
    <section class="vitrine-hero">
      <div class="hero-inner">
        <span class="badge badge-info">Estoque Atualizado em Tempo Real</span>
        <h1>Encontre seu próximo veículo</h1>
        <p>
          Carros, motos e utilitários revisados com procedência garantida.
          Fale direto com nossos vendedores pelo WhatsApp ou tire dúvidas agora com nossa IA.
        </p>

        <div class="hero-stats">
          <div class="stat-pill">
            <strong>{{ veiculos.length }}</strong>
            <span>disponíveis no pátio</span>
          </div>
          <div class="stat-pill">
            <strong>0 km & Seminovos</strong>
            <span>com garantia</span>
          </div>
          <div class="stat-pill">
            <strong>Atendimento rápido</strong>
            <span>WhatsApp e IA 24h</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Filtros + Catálogo -->
    <main class="vitrine-main">
      <div class="card filtros-bar">
        <input
          v-model="busca"
          type="text"
          class="input search-field"
          placeholder="Buscar por modelo, ano ou motorização..."
        />

        <div class="pills-row">
          <button
            v-for="cat in [
              { id: 'TODAS', label: 'Todos' },
              { id: 'CARRO', label: 'Carros' },
              { id: 'MOTO', label: 'Motos' },
              { id: 'UTILITARIO', label: 'Utilitários' },
            ]"
            :key="cat.id"
            type="button"
            class="cat-pill"
            :class="{ active: filtroCategoria === cat.id }"
            @click="filtroCategoria = cat.id"
          >
            {{ cat.label }}
          </button>

          <select v-model="filtroCondicao" class="select cond-select">
            <option value="TODAS">0 km e Seminovos</option>
            <option value="NOVO">Apenas 0 km</option>
            <option value="SEMINOVO">Apenas Seminovos</option>
          </select>
        </div>
      </div>

      <p v-if="carregando" class="state-msg">Carregando veículos disponíveis...</p>
      <p v-else-if="veiculosFiltrados.length === 0" class="state-msg">
        Nenhum veículo encontrado com esses filtros. Experimente limpar a busca ou falar conosco no WhatsApp!
      </p>

      <div v-else class="catalog-grid">
        <article
          v-for="v in veiculosFiltrados"
          :key="v.id"
          class="card vehicle-card"
        >
          <div class="card-top">
            <span class="badge badge-neutral">
              {{ formatEnumLabel(v.categoria || 'CARRO') }}
            </span>
            <span
              class="badge"
              :class="String(v.condicao).toUpperCase() === 'NOVO' ? 'badge-success' : 'badge-info'"
            >
              {{ formatEnumLabel(v.condicao) }}
            </span>
          </div>

          <h2 class="vehicle-title">{{ v.modelo }}</h2>
          <p class="vehicle-sub">Ano {{ v.ano }} · {{ v.potencia || 'Consulte motorização' }}</p>

          <p class="vehicle-price">{{ formatCurrency(v.valor) }}</p>

          <div class="vehicle-specs">
            <span>{{ formatKm(v.km) }}</span>
            <span>Pronta entrega</span>
          </div>

          <div class="card-actions">
            <a
              :href="linkWhatsappVeiculo(v)"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-success btn-sm flex-1"
            >
              WhatsApp
            </a>
            <a :href="`tel:+55${TELEFONE_LOJA}`" class="btn btn-secondary btn-sm">
              Ligar
            </a>
            <button class="btn btn-primary btn-sm" @click="veiculoSelecionado = v">
              Detalhes
            </button>
          </div>
        </article>
      </div>
    </main>

    <!-- Modal de Detalhes do Veículo -->
    <div
      v-if="veiculoSelecionado"
      class="modal-backdrop"
      @click.self="veiculoSelecionado = null"
    >
      <div class="modal">
        <div class="modal-header">
          <h3>{{ veiculoSelecionado.modelo }} ({{ veiculoSelecionado.ano }})</h3>
          <button class="btn btn-secondary btn-sm" @click="veiculoSelecionado = null">✕</button>
        </div>
        <div class="modal-body">
          <p class="modal-price">{{ formatCurrency(veiculoSelecionado.valor) }}</p>
          <div class="detail-list">
            <p><strong>Categoria:</strong> {{ formatEnumLabel(veiculoSelecionado.categoria || 'CARRO') }}</p>
            <p><strong>Condição:</strong> {{ formatEnumLabel(veiculoSelecionado.condicao) }}</p>
            <p><strong>Quilometragem:</strong> {{ formatKm(veiculoSelecionado.km) }}</p>
            <p><strong>Potência / Motor:</strong> {{ veiculoSelecionado.potencia || 'Sob consulta' }}</p>
            <p><strong>Atendimento direto:</strong> {{ TELEFONE_EXIBICAO }}</p>
          </div>
        </div>
        <div class="modal-footer">
          <a :href="`tel:+55${TELEFONE_LOJA}`" class="btn btn-secondary">
            Ligar Agora
          </a>
          <a
            :href="linkWhatsappVeiculo(veiculoSelecionado)"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-success"
          >
            Chamar no WhatsApp
          </a>
        </div>
      </div>
    </div>

    <!-- Assistente IA para Clientes (Google AI Studio) -->
    <AiAssistantWidget modo="cliente" :veiculos="veiculos" />
  </div>
</template>

<style scoped>
.vitrine-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.vitrine-header {
  background: rgba(9, 14, 26, 0.92);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
  position: sticky;
  top: 0;
  z-index: 30;
}

.header-inner {
  max-width: 1180px;
  margin: 0 auto;
  padding: 14px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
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

.brand strong {
  display: block;
  font-size: 1.05rem;
}

.brand span {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.header-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.vitrine-hero {
  padding: 42px 20px 26px;
}

.hero-inner {
  max-width: 1180px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}

.hero-inner h1 {
  font-size: clamp(1.6rem, 3.5vw, 2.4rem);
  line-height: 1.15;
  letter-spacing: -0.02em;
}

.hero-inner p {
  max-width: 680px;
  color: var(--text-muted);
  font-size: 0.98rem;
}

.hero-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 6px;
}

.stat-pill {
  background: rgba(15, 22, 36, 0.8);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px 16px;
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.stat-pill strong {
  color: #60a5fa;
  font-size: 0.98rem;
}

.stat-pill span {
  color: var(--text-muted);
  font-size: 0.82rem;
}

.vitrine-main {
  max-width: 1180px;
  width: 100%;
  margin: 0 auto;
  padding: 8px 20px 96px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.filtros-bar {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.pills-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.cat-pill {
  padding: 7px 15px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: rgba(7, 11, 20, 0.55);
  color: var(--text-muted);
  font-size: 0.84rem;
  font-weight: 600;
  transition: all 0.18s ease;
}

.cat-pill.active {
  background: var(--primary-gradient);
  color: #ffffff;
  border-color: transparent;
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.cond-select {
  width: auto;
  min-width: 180px;
  margin-left: auto;
}

.catalog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 18px;
}

.vehicle-card {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.vehicle-card:hover {
  transform: translateY(-4px);
  border-color: rgba(59, 130, 246, 0.45);
  box-shadow: 0 14px 32px rgba(0, 0, 0, 0.5), 0 0 22px rgba(59, 130, 246, 0.12);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.vehicle-title {
  font-size: 1.15rem;
  margin-top: 2px;
}

.vehicle-sub {
  font-size: 0.84rem;
  color: var(--text-muted);
}

.vehicle-price {
  font-size: 1.45rem;
  font-weight: 800;
  background: var(--primary-gradient);
  background-clip: text;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.vehicle-specs {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  color: var(--text-muted);
  border-top: 1px solid var(--border);
  padding-top: 10px;
}

.card-actions {
  display: flex;
  gap: 8px;
  margin-top: 4px;
}

.flex-1 {
  flex: 1;
}

a.btn {
  text-decoration: none;
}

.state-msg {
  text-align: center;
  color: var(--text-muted);
  padding: 32px;
}

.modal-price {
  font-size: 1.5rem;
  font-weight: 800;
  color: #60a5fa;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.92rem;
}

@media (max-width: 640px) {
  .cond-select {
    margin-left: 0;
    width: 100%;
  }
}
</style>
