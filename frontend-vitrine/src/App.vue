<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { carregarEstoquePublico } from './services/showroomApi'
import {
  TELEFONE_EXIBICAO,
  TELEFONE_LOJA,
  formatCurrency,
  whatsappLink,
} from './utils/formatters'
import NavbarHeader from './components/NavbarHeader.vue'
import HorizonteLogo from './components/HorizonteLogo.vue'
import HeroShowroom from './components/HeroShowroom.vue'
import CategoryShowcase from './components/CategoryShowcase.vue'
import BrandMarquee from './components/BrandMarquee.vue'
import VehicleCard from './components/VehicleCard.vue'
import VehicleDetailModal from './components/VehicleDetailModal.vue'
import CompareModal from './components/CompareModal.vue'
import AiSpotlightSection from './components/AiSpotlightSection.vue'
import AiChatDrawer from './components/AiChatDrawer.vue'
import WhatsAppIcon from './components/WhatsAppIcon.vue'
import AiRobotIcon from './components/AiRobotIcon.vue'

const veiculos = ref([])
const aoVivo = ref(false)
const carregando = ref(true)
const secaoAtiva = ref('topo')
const temaEscuro = ref(false)

function aplicarTema(escuro) {
  temaEscuro.value = escuro
  document.documentElement.setAttribute('data-theme', escuro ? 'dark' : 'light')
  try {
    localStorage.setItem('horizonte_theme', escuro ? 'dark' : 'light')
  } catch {
    // ignora erro de storage privado
  }
}

function alternarTema() {
  aplicarTema(!temaEscuro.value)
}

// Filtros do catálogo
const busca = ref('')
const filtroCategoria = ref('TODAS')
const filtroCondicao = ref('TODAS')
const filtroMarca = ref('TODAS')
const ordenacao = ref('MENOR_PRECO')

// Modais e comparador
const veiculoDetalhe = ref(null)
const idsComparar = ref([])
const comparadorAberto = ref(false)
const chatRef = ref(null)

let revealObserver = null
let sectionObserver = null

const capitulos = [
  { id: 'topo', label: 'Início' },
  { id: 'categorias', label: 'Categorias' },
  { id: 'estoque', label: 'Estoque' },
  { id: 'diferenciais', label: 'Experiência' },
  { id: 'consultor-ia', label: 'Consultor IA' },
  { id: 'contato', label: 'Visita' },
]

const categorias = [
  { id: 'TODAS', label: 'Todos' },
  { id: 'CARRO', label: 'Carros' },
  { id: 'MOTO', label: 'Motos' },
  { id: 'UTILITARIO', label: 'Utilitários' },
]

const etapasExperiencia = [
  {
    num: '01',
    titulo: 'Estoque Real em Tempo Real',
    texto:
      'Todos os modelos exibidos nesta página refletem diretamente o pátio atualizado da Horizonte Veículos. Se está disponível aqui, está pronto para visita ou reserva.',
    destaque: 'Atualização contínua',
  },
  {
    num: '02',
    titulo: 'Documentação & Simulação Claras',
    texto:
      'Cada categoria informa de maneira transparente a taxa estimada de documentação e permite simular entrada e parcelas antes mesmo de sair de casa.',
    destaque: 'Sem surpresas no fechamento',
  },
  {
    num: '03',
    titulo: 'Privacidade LGPD & Procedência',
    texto:
      'Dados sensíveis como o número de chassi ficam protegidos online e são apresentados com total segurança diretamente com nossos vendedores.',
    destaque: 'Segurança de dados garantida',
  },
  {
    num: '04',
    titulo: 'Atendimento Híbrido: IA + Consultor',
    texto:
      'Tire dúvidas instantâneas 24h com nosso Consultor IA e transfira para o WhatsApp de um vendedor em um clique com o modelo já escolhido.',
    destaque: 'Resposta em ~2 segundos',
  },
]

const veiculosFiltrados = computed(() => {
  const termo = busca.value.trim().toLowerCase()
  const base = veiculos.value.filter((v) => {
    if (filtroCategoria.value !== 'TODAS' && v.categoria !== filtroCategoria.value) return false
    if (filtroCondicao.value !== 'TODAS' && v.condicao !== filtroCondicao.value) return false
    if (filtroMarca.value !== 'TODAS' && v.marca !== filtroMarca.value) return false
    if (termo) {
      const texto = `${v.marca} ${v.modelo} ${v.ano} ${v.potencia} ${v.categoria}`.toLowerCase()
      if (!texto.includes(termo)) return false
    }
    return true
  })

  return [...base].sort((a, b) => {
    if (ordenacao.value === 'MAIOR_PRECO') return b.valor - a.valor
    if (ordenacao.value === 'MAIS_NOVO') return b.ano - a.ano
    if (ordenacao.value === 'MENOR_KM') return a.km - b.km
    return a.valor - b.valor
  })
})

const itensComparacao = computed(() =>
  idsComparar.value
    .map((id) => veiculos.value.find((v) => v.id === id))
    .filter(Boolean)
)

const filtrosAtivos = computed(
  () =>
    busca.value.trim() !== '' ||
    filtroCategoria.value !== 'TODAS' ||
    filtroCondicao.value !== 'TODAS' ||
    filtroMarca.value !== 'TODAS'
)

function limparFiltros() {
  busca.value = ''
  filtroCategoria.value = 'TODAS'
  filtroCondicao.value = 'TODAS'
  filtroMarca.value = 'TODAS'
}

function irParaSecao(id) {
  const el = document.getElementById(id)
  if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function onQuickSearch(termo) {
  busca.value = termo
  filtroMarca.value = 'TODAS'
  irParaSecao('estoque')
}

function onSelectCategory(cat) {
  filtroCategoria.value = cat
  irParaSecao('estoque')
}

function onSelectBrand(marca) {
  filtroMarca.value = marca
  irParaSecao('estoque')
}

function toggleComparar(veiculo) {
  const idx = idsComparar.value.indexOf(veiculo.id)
  if (idx >= 0) {
    idsComparar.value.splice(idx, 1)
  } else if (idsComparar.value.length < 3) {
    idsComparar.value.push(veiculo.id)
  } else {
    idsComparar.value = [...idsComparar.value.slice(1), veiculo.id]
  }
}

function removerComparacao(id) {
  idsComparar.value = idsComparar.value.filter((item) => item !== id)
}

function abrirChat(prompt = '') {
  if (chatRef.value) {
    chatRef.value.abrirComPergunta(prompt)
  }
}

function perguntarSobreVeiculo(v) {
  abrirChat(
    `Me conte mais sobre o ${v.modelo} (${v.ano}) por ${formatCurrency(
      v.valor
    )} e compare com outra opção parecida do estoque.`
  )
}

function configurarAnimacoesScroll() {
  const revealEls = document.querySelectorAll('.reveal')
  if (!('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'))
    return
  }

  // Reveal bidirecional suave conforme os tópicos entram na tela
  revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
        } else if (entry.boundingClientRect.top > window.innerHeight * 0.9) {
          // Permite reanimar suavemente ao descer novamente pela página
          entry.target.classList.remove('is-visible')
        }
      })
    },
    { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
  )
  revealEls.forEach((el) => revealObserver.observe(el))

  // Observador de capítulo ativo (dispara imediatamente quando o título entra no terço superior)
  sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          secaoAtiva.value = entry.target.id
        }
      })
    },
    { threshold: 0, rootMargin: '-120px 0px -65% 0px' }
  )
  capitulos.forEach((cap) => {
    const el = document.getElementById(cap.id)
    if (el) sectionObserver.observe(el)
  })
}

onMounted(async () => {
  try {
    const salvo = localStorage.getItem('horizonte_theme')
    if (salvo === 'dark') aplicarTema(true)
  } catch {
    // ignora
  }
  const res = await carregarEstoquePublico()
  veiculos.value = res.veiculos
  aoVivo.value = res.aoVivo
  carregando.value = false
  await nextTick()
  configurarAnimacoesScroll()
})

onUnmounted(() => {
  if (revealObserver) revealObserver.disconnect()
  if (sectionObserver) sectionObserver.disconnect()
})
</script>

<template>
  <div class="showroom-app">
    <NavbarHeader
      :ao-vivo="aoVivo"
      :secao-ativa="secaoAtiva"
      :tema-escuro="temaEscuro"
      @open-ai="abrirChat()"
      @toggle-theme="alternarTema"
    />

    <!-- Trilho lateral flutuante de navegação por capítulos -->
    <aside class="chapter-rail" aria-label="Navegação por capítulos">
      <button
        v-for="cap in capitulos"
        :key="cap.id"
        type="button"
        class="rail-item"
        :class="{ active: secaoAtiva === cap.id }"
        @click="irParaSecao(cap.id)"
        :title="cap.label"
      >
        <span class="rail-label">{{ cap.label }}</span>
        <span class="rail-dot"></span>
      </button>
    </aside>

    <!-- CAPÍTULO 0: HERO -->
    <HeroShowroom
      :veiculos="veiculos"
      :tema-escuro="temaEscuro"
      @quick-search="onQuickSearch"
      @select-category="onSelectCategory"
      @open-ai="abrirChat()"
    />

    <!-- CAPÍTULO 1: CATEGORIAS VISUAIS -->
    <CategoryShowcase :veiculos="veiculos" @select-category="onSelectCategory" />

    <!-- CAPÍTULO 2: CATÁLOGO PRINCIPAL (COM FILTRO DE MARCAS INTEGRADO) -->
    <section id="estoque" class="catalog-section">
      <div class="catalog-ambient" aria-hidden="true"></div>
      <div class="container catalog-inner">
        <div class="section-head reveal">
          <div>
            <span class="section-eyebrow">Estoque Disponível</span>
            <h2>Escolha o modelo ideal para você</h2>
          </div>
          <p class="section-count font-mono-num">
            Exibindo <strong>{{ veiculosFiltrados.length }}</strong> de {{ veiculos.length }} veículos disponíveis
          </p>
        </div>

        <div class="catalog-controls-card reveal">
          <div class="filter-panel">
            <div class="cat-tabs" role="tablist">
              <button
                v-for="cat in categorias"
                :key="cat.id"
                type="button"
                role="tab"
                class="cat-tab"
                :class="{ active: filtroCategoria === cat.id }"
                @click="filtroCategoria = cat.id"
              >
                {{ cat.label }}
              </button>
            </div>

            <div class="filter-controls">
              <input
                v-model="busca"
                type="text"
                class="filter-input"
                placeholder="Filtrar modelo, ano ou motor..."
              />

              <select v-model="filtroCondicao" class="filter-select" aria-label="Condição">
                <option value="TODAS">0 km e Seminovos</option>
                <option value="NOVO">Apenas 0 km</option>
                <option value="SEMINOVO">Apenas Seminovos</option>
              </select>

              <select v-model="ordenacao" class="filter-select" aria-label="Ordenar por">
                <option value="MENOR_PRECO">Menor preço</option>
                <option value="MAIOR_PRECO">Maior preço</option>
                <option value="MAIS_NOVO">Ano mais recente</option>
                <option value="MENOR_KM">Menor quilometragem</option>
              </select>

              <button
                v-if="filtrosAtivos"
                type="button"
                class="btn btn-glass btn-sm"
                @click="limparFiltros"
              >
                Limpar
              </button>
            </div>
          </div>

          <!-- Faixa de Marcas unificada dentro do painel de controle do catálogo -->
          <BrandMarquee
            :veiculos="veiculos"
            :marca-ativa="filtroMarca"
            @select-brand="onSelectBrand"
          />
        </div>

        <div v-if="carregando" class="catalog-grid">
          <div v-for="n in 6" :key="n" class="skeleton-card"></div>
        </div>

        <div v-else-if="veiculosFiltrados.length === 0" class="empty-catalog reveal">
          <h3>Nenhum veículo encontrado com esses filtros</h3>
          <p>
            Tente ajustar a busca ou pergunte ao nosso Consultor IA para descobrir opções semelhantes.
          </p>
          <div class="empty-actions">
            <button type="button" class="btn btn-primary btn-sm" @click="limparFiltros">
              Ver todo o estoque
            </button>
            <button
              type="button"
              class="btn btn-glass btn-sm"
              @click="abrirChat('Quais veículos estão disponíveis hoje?')"
            >
              <AiRobotIcon :size="17" />
              Perguntar à IA
            </button>
          </div>
        </div>

        <TransitionGroup v-else name="catalog-move" tag="div" class="catalog-grid">
          <VehicleCard
            v-for="(v, i) in veiculosFiltrados"
            :key="v.id"
            :veiculo="v"
            :index="i"
            :comparando="idsComparar.includes(v.id)"
            @open-details="(car) => (veiculoDetalhe = car)"
            @toggle-compare="toggleComparar"
            @ask-ai="perguntarSobreVeiculo"
          />
        </TransitionGroup>
      </div>

      <!-- Arco curvo de transição para a seção Experiência -->
      <svg class="wave-divider" viewBox="0 0 1440 52" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,42 Q720,-8 1440,42 L1440,52 L0,52 Z" class="wave-story-fill" />
        <path d="M0,42 Q720,-8 1440,42" fill="none" stroke="rgba(245, 158, 11, 0.28)" stroke-width="1.5" />
      </svg>
    </section>

    <!-- CAPÍTULO 3: EXPERIÊNCIA (STICKY SCROLLYTELLING) -->
    <section id="diferenciais" class="story-section">
      <div class="container story-grid">
        <div class="story-sticky reveal reveal-left">
          <span class="section-eyebrow">Experiência de Compra</span>
          <h2>Transparência do primeiro clique até a entrega das chaves.</h2>
          <p>
            Projetamos nossa jornada para eliminar dúvidas, acelerar comparações
            e conectar você diretamente ao nosso pátio com informações reais e transparência.
          </p>
          <div class="story-cta">
            <a href="#estoque" class="btn btn-primary btn-sm">Ver modelos disponíveis</a>
            <button type="button" class="btn btn-glass btn-sm" @click="abrirChat()">
              <AiRobotIcon :size="17" />
              Tirar dúvida agora
            </button>
          </div>
        </div>

        <div class="story-cards">
          <article
            v-for="(etapa, idx) in etapasExperiencia"
            :key="etapa.num"
            class="story-card reveal reveal-right"
            :style="{ '--reveal-delay': `${idx * 90}ms` }"
          >
            <div class="story-top">
              <span class="story-num font-mono-num">{{ etapa.num }}</span>
              <span class="story-tag">{{ etapa.destaque }}</span>
            </div>
            <h3>{{ etapa.titulo }}</h3>
            <p>{{ etapa.texto }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- CAPÍTULO 4: SPOTLIGHT CONSULTOR IA -->
    <AiSpotlightSection @ask-prompt="abrirChat" />

    <!-- CAPÍTULO 5: CONTATO & VISITA -->
    <section id="contato" class="contact-section">
      <div class="container">
        <div class="contact-banner reveal reveal-scale">
          <div>
            <span class="pill-badge gold">Horizonte Veículos</span>
            <h2>Venha conhecer seu próximo veículo no pátio da Horizonte</h2>
            <p>
              Segunda a Sábado · Atendimento presencial, WhatsApp direto e Consultor IA disponível 24h.
            </p>
          </div>

          <div class="contact-actions">
            <a
              :href="whatsappLink('Olá! Gostaria de agendar uma visita à Horizonte Veículos para conhecer os veículos disponíveis.')"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-whatsapp"
              aria-label="Chamar no WhatsApp"
              title="Chamar no WhatsApp"
            >
              <WhatsAppIcon :size="19" />
              Chamar agora
            </a>
            <a :href="`tel:+55${TELEFONE_LOJA}`" class="btn btn-glass">
              Ligar: {{ TELEFONE_EXIBICAO }}
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- FOOTER COM SILHUETA DE HORIZONTE EM AZUL MARINHO OFICIAL -->
    <footer class="footer">
      <svg class="footer-horizon-arc" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,48 Q720,-10 1440,48 L1440,60 L0,60 Z" fill="#0F2744" />
        <path d="M0,48 Q720,-10 1440,48" fill="none" stroke="#F59E0B" stroke-width="3.5" />
      </svg>
      <div class="container footer-inner">
        <div class="footer-brand">
          <div class="footer-logo-plate">
            <HorizonteLogo :size="36" />
          </div>
          <div>
            <strong>Horizonte Veículos</strong>
            <p>Carros, Motos e Utilitários · 0 km e Seminovos.</p>
          </div>
        </div>

        <div class="footer-links">
          <a href="#topo">Início</a>
          <a href="#categorias">Categorias</a>
          <a href="#estoque">Estoque</a>
          <a href="#consultor-ia">Consultor IA</a>
        </div>
      </div>
    </footer>

    <!-- BARRA FLUTUANTE DO COMPARADOR -->
    <Transition name="slide-up">
      <div v-if="itensComparacao.length > 0" class="compare-bar">
        <div class="compare-bar-info">
          <span class="compare-count">{{ itensComparacao.length }}/3</span>
          <span class="compare-names">
            {{ itensComparacao.map((v) => v.modelo).join(' vs. ') }}
          </span>
        </div>
        <div class="compare-bar-actions">
          <button type="button" class="btn btn-glass btn-sm" @click="idsComparar = []">Limpar</button>
          <button
            type="button"
            class="btn btn-primary btn-sm"
            :disabled="itensComparacao.length < 2"
            @click="comparadorAberto = true"
          >
            Comparar agora
          </button>
        </div>
      </div>
    </Transition>

    <!-- MODAIS & CHAT -->
    <VehicleDetailModal
      :veiculo="veiculoDetalhe"
      @close="veiculoDetalhe = null"
      @ask-ai="perguntarSobreVeiculo"
    />

    <CompareModal
      :aberto="comparadorAberto"
      :itens="itensComparacao"
      @close="comparadorAberto = false"
      @remove="removerComparacao"
      @clear="idsComparar = []"
    />

    <AiChatDrawer ref="chatRef" :veiculos="veiculos" />
  </div>
</template>

<style scoped>
.showroom-app {
  min-height: 100vh;
  background: var(--bg);
}

/* Trilho lateral de capítulos */
.chapter-rail {
  position: fixed;
  right: 18px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 55;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.rail-item {
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px;
}

.rail-label {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text);
  background: var(--bg-glass-strong);
  border: 1px solid var(--border);
  padding: 3px 9px;
  border-radius: 999px;
  box-shadow: var(--shadow-sm);
  opacity: 0;
  transform: translateX(6px);
  pointer-events: none;
  transition: all 0.2s ease;
}

.rail-item:hover .rail-label,
.rail-item.active .rail-label {
  opacity: 1;
  transform: translateX(0);
}

.rail-dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: rgba(15, 23, 42, 0.22);
  transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.rail-item:hover .rail-dot {
  background: var(--accent);
  transform: scale(1.25);
}

.rail-item.active .rail-dot {
  background: var(--brand-amber);
  height: 24px;
  border-radius: 999px;
}

/* Catalog Section — Fundo areia-alabastro aquecido, sem parede branca estéril */
.catalog-section {
  position: relative;
  padding: 76px 0 108px;
  background: linear-gradient(180deg, var(--bg-catalog-start) 0%, var(--bg-catalog-end) 100%);
  overflow: hidden;
  transition: background 0.7s ease;
}

.wave-story-fill {
  fill: var(--wave-story-fill);
  transition: fill 0.7s ease;
}

.catalog-ambient {
  position: absolute;
  top: -120px;
  left: 50%;
  transform: translateX(-50%);
  width: 960px;
  height: 360px;
  background: radial-gradient(ellipse, rgba(245, 158, 11, 0.09) 0%, transparent 70%);
  pointer-events: none;
}

.catalog-inner {
  position: relative;
  z-index: 2;
}

.wave-divider {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  width: 100%;
  height: 52px;
  display: block;
}

.section-head {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
  flex-wrap: wrap;
  margin-bottom: 28px;
}

.section-eyebrow {
  display: block;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--brand-amber-deep);
  margin-bottom: 6px;
}

.section-head h2 {
  font-size: clamp(1.75rem, 3.2vw, 2.4rem);
  font-weight: 800;
  color: var(--text);
}

.section-count {
  font-size: 0.88rem;
  color: var(--text-muted);
}

.section-count strong {
  color: var(--text);
}

.catalog-controls-card {
  border-radius: var(--radius-md);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  margin-bottom: 30px;
  overflow: hidden;
  transition: background 0.55s ease, border-color 0.5s ease;
}

.filter-panel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  padding: 14px 18px;
}

.cat-tabs {
  display: flex;
  gap: 5px;
  flex-wrap: wrap;
  background: var(--bg);
  padding: 4px;
  border-radius: 999px;
  border: 1px solid var(--border);
}

.cat-tab {
  border: none;
  background: transparent;
  color: var(--text-muted);
  padding: 8px 18px;
  border-radius: 999px;
  font-size: 0.84rem;
  font-weight: 700;
  transition: all 0.22s ease;
}

.cat-tab:hover {
  color: var(--text);
}

.cat-tab.active {
  background: var(--gradient-accent);
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(29, 78, 216, 0.26);
}

.filter-controls {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: center;
  flex: 1;
  justify-content: flex-end;
}

.filter-input,
.filter-select {
  background: var(--bg-surface);
  border: 1px solid var(--border-strong);
  color: var(--text);
  border-radius: 999px;
  padding: 9px 15px;
  font-size: 0.85rem;
  outline: none;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.45s ease;
}

.filter-input {
  min-width: 248px;
}

.filter-input:focus,
.filter-select:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(29, 78, 216, 0.12);
}

.catalog-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 22px;
  position: relative;
}

.skeleton-card {
  height: 410px;
  border-radius: var(--radius-md);
  background: linear-gradient(90deg, #e7ebf0 25%, #f4f6f9 50%, #e7ebf0 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite linear;
  border: 1px solid var(--border);
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}

.empty-catalog {
  text-align: center;
  padding: 64px 24px;
  border-radius: var(--radius-lg);
  border: 1px dashed var(--border-strong);
  background: var(--bg-surface);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-catalog p {
  color: var(--text-muted);
  max-width: 460px;
}

.empty-actions {
  display: flex;
  gap: 10px;
  margin-top: 6px;
}

/* Sticky Scrollytelling Section */
.story-section {
  padding: 92px 0;
  background: linear-gradient(180deg, var(--bg-story-start) 0%, var(--bg-story-end) 100%);
  transition: background 0.7s ease;
}

.story-grid {
  display: grid;
  grid-template-columns: 0.92fr 1.08fr;
  gap: 54px;
  align-items: start;
}

.story-sticky {
  position: sticky;
  top: 120px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.story-sticky h2 {
  font-size: clamp(1.85rem, 3.2vw, 2.6rem);
  line-height: 1.1;
  color: var(--text);
}

.story-sticky p {
  color: var(--text-secondary);
  font-size: 0.98rem;
}

.story-cta {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 8px;
}

.story-cards {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding-left: 22px;
}

.story-cards::before {
  content: '';
  position: absolute;
  left: 6px;
  top: 24px;
  bottom: 24px;
  width: 2px;
  background: linear-gradient(180deg, #f59e0b 0%, rgba(15, 39, 68, 0.25) 100%);
  border-radius: 2px;
}

.story-card {
  position: relative;
  padding: 28px;
  border-radius: var(--radius-md);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  box-shadow: var(--shadow-sm);
  display: flex;
  flex-direction: column;
  gap: 10px;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.3s ease,
    border-color 0.25s ease,
    background 0.55s ease;
}

.story-card::before {
  content: '';
  position: absolute;
  left: -21px;
  top: 38px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #f59e0b;
  border: 2px solid #ffffff;
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.22);
}

.story-card:hover {
  transform: translateY(-4px);
  border-color: rgba(245, 158, 11, 0.48);
  box-shadow: var(--shadow-hover);
}

.story-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.story-num {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: var(--brand-amber-soft);
  color: var(--brand-amber-deep);
  font-weight: 800;
  font-size: 0.92rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.story-tag {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.story-card h3 {
  font-size: 1.18rem;
  color: var(--text);
}

.story-card p {
  font-size: 0.9rem;
  color: var(--text-secondary);
}

/* Contact Banner */
.contact-section {
  padding: 68px 0 92px;
  background: linear-gradient(180deg, var(--bg-contact-start) 0%, var(--bg-contact-end) 100%);
  transition: background 0.7s ease;
}

.contact-banner {
  padding: 42px 46px;
  border-radius: var(--radius-lg);
  background: var(--bg-elevated);
  border: 1px solid rgba(245, 158, 11, 0.32);
  box-shadow: var(--shadow-card);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24px;
  flex-wrap: wrap;
  transition: background 0.55s ease;
}

.contact-banner h2 {
  font-size: clamp(1.45rem, 2.5vw, 2.05rem);
  margin: 12px 0 6px;
  color: var(--text);
}

.contact-banner p {
  color: var(--text-secondary);
  font-size: 0.94rem;
}

.contact-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

/* Footer Horizonte Navy (#0F2744) com arco âmbar oficial */
.footer {
  position: relative;
  padding: 64px 0 92px;
  background: #0f2744;
  color: #f8fafc;
}

.footer-horizon-arc {
  position: absolute;
  left: 0;
  right: 0;
  top: -58px;
  width: 100%;
  height: 60px;
  display: block;
}

.footer-logo-plate {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: var(--footer-logo-bg);
  border: 1px solid var(--footer-logo-border);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
  transition: background 0.5s ease, border-color 0.5s ease;
}

.footer-inner {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 18px;
  flex-wrap: wrap;
}

.footer-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.footer-inner strong {
  display: block;
  font-size: 1rem;
  color: #ffffff;
}

.footer-inner p {
  font-size: 0.8rem;
  color: #cbd5e1;
  margin-top: 2px;
}

.footer-links {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  font-size: 0.85rem;
  color: #cbd5e1;
}

.footer-links a:hover {
  color: #fbbf24;
}

/* Floating Compare Bar */
.compare-bar {
  position: fixed;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  z-index: 70;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 12px 18px;
  border-radius: 999px;
  background: var(--bg-glass-strong);
  border: 1px solid rgba(245, 158, 11, 0.38);
  backdrop-filter: blur(18px);
  box-shadow: var(--shadow-card);
  max-width: calc(100vw - 32px);
}

.compare-bar-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.compare-count {
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--accent);
  color: #ffffff;
  font-size: 0.76rem;
  font-weight: 800;
}

.compare-names {
  font-size: 0.83rem;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 340px;
}

.compare-bar-actions {
  display: flex;
  gap: 8px;
  flex-shrink: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: opacity 0.22s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}
.slide-up-enter-from,
.slide-up-leave-to {
  opacity: 0;
  transform: translate(-50%, 18px);
}

@media (max-width: 1180px) {
  .chapter-rail {
    display: none;
  }
}

@media (max-width: 1080px) {
  .catalog-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .story-grid {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .story-sticky {
    position: static;
  }
}

@media (max-width: 680px) {
  .cat-tabs {
    width: 100%;
    flex-wrap: nowrap;
    justify-content: space-between;
  }
  .cat-tab {
    flex: 1;
    padding: 8px 6px;
    font-size: 0.78rem;
    text-align: center;
  }
  .catalog-grid {
    grid-template-columns: 1fr;
  }
  .filter-controls {
    justify-content: stretch;
  }
  .filter-input,
  .filter-select {
    width: 100%;
    min-width: 0;
  }
  .contact-banner {
    padding: 28px 20px;
  }
  .footer {
    padding: 58px 0 104px;
  }
  .compare-bar {
    bottom: 72px;
    border-radius: 18px;
    flex-direction: column;
    align-items: stretch;
  }
  .compare-names {
    max-width: 100%;
  }
}
</style>
