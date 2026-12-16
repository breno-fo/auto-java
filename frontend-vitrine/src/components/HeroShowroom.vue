<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { formatCurrencyCompact } from '../utils/formatters'
import HorizonteLogo from './HorizonteLogo.vue'
import HorizonDesertScene from './HorizonDesertScene.vue'
import AiRobotIcon from './AiRobotIcon.vue'

const props = defineProps({
  veiculos: { type: Array, default: () => [] },
  temaEscuro: { type: Boolean, default: false },
})

const emit = defineEmits(['quick-search', 'select-category', 'open-ai'])

const termoRapido = ref('')
const contagemAnimada = ref(0)
const scrollY = ref(0)

const totalZeroKm = computed(
  () => props.veiculos.filter((v) => v.condicao === 'NOVO').length
)

const menorValor = computed(() => {
  if (!props.veiculos.length) return 0
  return Math.min(...props.veiculos.map((v) => Number(v.valor || 0)))
})

const monumentStyle = computed(() => {
  const progress = Math.min(scrollY.value / 640, 1)
  return {
    transform: `translate3d(0, ${-progress * 30}px, 0)`,
    opacity: String(1 - progress * 0.55),
  }
})

function onScroll() {
  scrollY.value = window.scrollY
}

onMounted(() => window.addEventListener('scroll', onScroll, { passive: true }))
onUnmounted(() => window.removeEventListener('scroll', onScroll))

watch(
  () => props.veiculos.length,
  (target) => {
    if (!target) {
      contagemAnimada.value = 0
      return
    }
    let current = 0
    const step = Math.max(1, Math.ceil(target / 18))
    const timer = setInterval(() => {
      current += step
      if (current >= target) {
        contagemAnimada.value = target
        clearInterval(timer)
      } else {
        contagemAnimada.value = current
      }
    }, 30)
  },
  { immediate: true }
)

function buscarAgora() {
  emit('quick-search', termoRapido.value)
}

function irCategoria(cat) {
  emit('select-category', cat)
}
</script>

<template>
  <section id="topo" class="hero" :class="{ night: temaEscuro }">
    <!-- Cena panorâmica travada ao solo com parallax vertical pura no scroll -->
    <HorizonDesertScene :scroll-y="scrollY" :tema-escuro="temaEscuro" />

    <div class="container hero-layout">
      <!-- ZONA SUPERIOR: Logo Oficial + HORIZONTE VEÍCULOS sobre o sol nascente -->
      <div class="brand-monument" :style="monumentStyle">
        <div class="emblem-stage">
          <HorizonteLogo :size="78" animated />
        </div>

        <h1 class="brand-wordmark">
          <span class="word-horizonte">HORIZONTE</span>
          <span class="word-subline">
            <i class="sub-rule"></i>
            <span class="word-veiculos">VEÍCULOS</span>
            <i class="sub-rule"></i>
          </span>
        </h1>
      </div>

      <!-- ESPAÇO PANORÂMICO SOBRE A RODOVIA E OS CARROS EM MOVIMENTO -->
      <div class="scenic-spacer" aria-hidden="true"></div>

      <!-- ZONA INFERIOR: Hub unificado, direto e clean -->
      <div class="hero-lower">
        <div class="hero-hub">
          <div class="hub-top">
            <form class="hero-search" @submit.prevent="buscarAgora">
              <svg class="search-icon" viewBox="0 0 20 20" fill="currentColor" width="17" height="17">
                <path
                  fill-rule="evenodd"
                  d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                  clip-rule="evenodd"
                />
              </svg>
              <input
                v-model="termoRapido"
                type="text"
                placeholder="Buscar modelo, marca ou ano..."
                aria-label="Buscar veículo"
              />
              <button type="submit" class="search-submit" aria-label="Buscar">Buscar</button>
            </form>

            <div class="hub-actions">
              <a href="#estoque" class="btn btn-primary btn-sm">
                Explorar Estoque
                <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15">
                  <path
                    fill-rule="evenodd"
                    d="M3 10a.75.75 0 01.75-.75h10.638L10.23 5.29a.75.75 0 111.04-1.08l5.5 5.25a.75.75 0 010 1.08l-5.5 5.25a.75.75 0 11-1.04-1.08l4.158-3.96H3.75A.75.75 0 013 10z"
                    clip-rule="evenodd"
                  />
                </svg>
              </a>
              <button type="button" class="btn btn-glass btn-sm" @click="emit('open-ai')">
                <AiRobotIcon :size="18" />
                Consultor IA
              </button>
            </div>
          </div>

          <div class="hub-cats">
            <button type="button" @click="irCategoria('CARRO')">Carros</button>
            <button type="button" @click="irCategoria('MOTO')">Motos</button>
            <button type="button" @click="irCategoria('UTILITARIO')">Utilitários 4x4</button>
          </div>

          <div class="hub-stats">
            <div class="stat-item">
              <span class="stat-num font-mono-num">{{ contagemAnimada }}</span>
              <span class="stat-label">No pátio</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-num font-mono-num">{{ totalZeroKm }}</span>
              <span class="stat-label">Unidades 0 km</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-num font-mono-num">{{ formatCurrencyCompact(menorValor) }}</span>
              <span class="stat-label">A partir de</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-num font-mono-num">24h</span>
              <span class="stat-label">Consultor IA</span>
            </div>
          </div>
        </div>

        <a href="#categorias" class="scroll-cue" aria-label="Rolar para categorias">
          <span class="mouse-outline"><span class="mouse-wheel"></span></span>
          <span>Role para explorar</span>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 98vh;
  display: flex;
  flex-direction: column;
  padding: 104px 0 64px;
  overflow: hidden;
  background: var(--bg);
}

.hero-layout {
  position: relative;
  z-index: 3;
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
}

.brand-monument {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 10px;
  animation: fadeUpIn 0.85s cubic-bezier(0.22, 1, 0.36, 1) forwards;
  will-change: transform, opacity;
}

.emblem-stage {
  animation: gentleFloat 5.2s ease-in-out infinite;
}

@keyframes gentleFloat {
  0%,
  100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-6px);
  }
}

.brand-wordmark {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.word-horizonte {
  font-size: clamp(2.05rem, 8.6vw, 5.5rem);
  font-weight: 800;
  line-height: 0.96;
  letter-spacing: 0.09em;
  text-indent: 0.09em;
  background: linear-gradient(
    110deg,
    #0f2744 0%,
    #1b4578 30%,
    #0f2744 48%,
    #d97706 64%,
    #f59e0b 74%,
    #0f2744 92%
  );
  background-size: 220% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: horizonShimmer 8s ease-in-out infinite alternate;
  filter: drop-shadow(0 2px 12px rgba(255, 255, 255, 0.65));
}

@keyframes horizonShimmer {
  0% {
    background-position: 0% center;
  }
  100% {
    background-position: 100% center;
  }
}

.word-subline {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
}

.sub-rule {
  display: block;
  width: clamp(46px, 9vw, 118px);
  height: 2px;
  border-radius: 2px;
  background: linear-gradient(90deg, transparent, #f59e0b, #0f2744);
}

.sub-rule:last-child {
  background: linear-gradient(270deg, transparent, #f59e0b, #0f2744);
}

.word-veiculos {
  font-family: 'Space Grotesk', 'Plus Jakarta Sans', sans-serif;
  font-size: clamp(0.92rem, 2vw, 1.26rem);
  font-weight: 700;
  letter-spacing: 0.52em;
  text-indent: 0.52em;
  color: var(--brand-navy);
}

.scenic-spacer {
  min-height: clamp(120px, 19vh, 210px);
  width: 100%;
  pointer-events: none;
}

.hero-lower {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
}

.hero.night .word-horizonte {
  background: linear-gradient(
    110deg,
    #f8fafc 0%,
    #bae6fd 32%,
    #ffffff 50%,
    #fbbf24 68%,
    #f8fafc 94%
  );
  background-size: 220% auto;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  filter: drop-shadow(0 2px 18px rgba(56, 189, 248, 0.35));
}

.hero.night .word-veiculos {
  color: #e2e8f0;
}

.hero-hub {
  width: 100%;
  max-width: 900px;
  padding: 18px 22px 16px;
  border-radius: 24px;
  background: var(--bg-glass-strong);
  border: 1px solid var(--border-strong);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-shadow: var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 14px;
  transition: background 0.6s ease, border-color 0.5s ease;
}

.hub-top {
  display: flex;
  align-items: center;
  gap: 10px;
}

.hub-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.hub-actions .btn {
  white-space: nowrap;
  height: 44px;
  padding: 0 16px;
}

.ai-spark {
  color: var(--brand-amber);
}

.hero-search {
  flex: 1;
  min-width: 0;
  height: 44px;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 4px 5px 4px 15px;
  border-radius: 999px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.5s ease;
}

.hero-search:focus-within {
  border-color: var(--brand-amber);
  box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.16);
}

.search-icon {
  color: var(--text-muted);
  flex-shrink: 0;
}

.hero-search input {
  flex: 1;
  background: transparent;
  border: none;
  outline: none;
  color: var(--text);
  font-size: 0.9rem;
  min-width: 0;
}

.hero-search input::placeholder {
  color: var(--text-muted);
}

.search-submit {
  height: 34px;
  padding: 0 15px;
  border-radius: 999px;
  border: none;
  background: var(--gradient-accent);
  color: #ffffff;
  font-size: 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition: filter 0.2s ease, transform 0.2s ease;
}

.search-submit:hover {
  filter: brightness(1.08);
  transform: translateY(-1px);
}

.hub-cats {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.hub-cats button {
  background: transparent;
  border: 1px solid var(--border);
  color: var(--text-secondary);
  padding: 5px 14px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.18s ease;
}

.hub-cats button:hover {
  border-color: var(--brand-amber);
  color: var(--brand-navy);
  background: var(--brand-amber-soft);
  transform: translateY(-1px);
}

.hub-stats {
  display: grid;
  grid-template-columns: 1fr auto 1fr auto 1fr auto 1fr;
  align-items: center;
  gap: 14px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.stat-num {
  font-size: 1.38rem;
  font-weight: 800;
  color: var(--text);
  line-height: 1.15;
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.stat-divider {
  width: 1px;
  height: 30px;
  background: var(--border);
}

.scroll-cue {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text);
  background: var(--bg-glass-strong);
  border: 1px solid var(--border);
  border-radius: 999px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 7px 16px;
  box-shadow: var(--shadow-sm);
  transition: all 0.25s ease;
}

.scroll-cue:hover {
  border-color: var(--brand-amber);
  transform: translateY(2px);
}

.mouse-outline {
  width: 15px;
  height: 23px;
  border-radius: 999px;
  border: 2px solid currentColor;
  display: flex;
  justify-content: center;
  padding-top: 4px;
}

.mouse-wheel {
  width: 3px;
  height: 5px;
  border-radius: 2px;
  background: var(--brand-amber);
  animation: wheelDrop 1.7s infinite ease-in-out;
}

@keyframes wheelDrop {
  0% {
    transform: translateY(0);
    opacity: 1;
  }
  70% {
    transform: translateY(6px);
    opacity: 0.15;
  }
  100% {
    transform: translateY(0);
    opacity: 0;
  }
}

@media (max-width: 900px) {
  .hero {
    min-height: 92vh;
    padding: 98px 0 94px;
  }

  .scenic-spacer {
    min-height: 96px;
  }

  .hub-top {
    flex-direction: column;
    align-items: stretch;
  }

  .hub-actions {
    width: 100%;
  }

  .hub-actions .btn {
    flex: 1;
  }

  .hub-stats {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px 16px;
  }

  .stat-divider {
    display: none;
  }
}

@media (max-width: 560px) {
  .scroll-cue {
    display: none;
  }
}

@media (max-width: 520px) {
  .hero-hub {
    padding: 14px 14px 13px;
    border-radius: 20px;
  }

  .hub-actions .btn {
    padding: 0 12px;
    font-size: 0.8rem;
    height: 40px;
  }

  .hub-cats {
    gap: 6px;
    justify-content: center;
  }

  .hub-cats button {
    padding: 5px 12px;
    font-size: 0.74rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .emblem-stage,
  .word-horizonte {
    animation: none !important;
  }
}
</style>
