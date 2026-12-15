<script setup>
import { computed } from 'vue'
import { formatCurrencyCompact } from '../utils/formatters'

const props = defineProps({
  veiculos: { type: Array, default: () => [] },
})

const emit = defineEmits(['select-category'])

const cards = computed(() => {
  const defs = [
    {
      id: 'CARRO',
      titulo: 'Carros & Sedans',
      subtitulo: 'Conforto urbano, eficiência e tecnologia embarcada',
      imagem: '/images/cat-carro.jpg',
      anim: 'reveal-left',
      delay: '0ms',
    },
    {
      id: 'MOTO',
      titulo: 'Motos Street & Sport',
      subtitulo: 'Agilidade diária com freios ABS e opções 0 km',
      imagem: '/images/cat-moto.jpg',
      anim: 'reveal-scale',
      delay: '120ms',
    },
    {
      id: 'UTILITARIO',
      titulo: 'Utilitários & 4x4',
      subtitulo: 'Força para trabalho pesado e viagens em família',
      imagem: '/images/cat-utilitario.jpg',
      anim: 'reveal-right',
      delay: '240ms',
    },
  ]

  return defs.map((d) => {
    const lista = props.veiculos.filter((v) => v.categoria === d.id)
    const menor = lista.length ? Math.min(...lista.map((v) => v.valor)) : 0
    return {
      ...d,
      qtd: lista.length,
      menor,
    }
  })
})
</script>

<template>
  <section id="categorias" class="cat-chapter">
    <!-- Decoração arquitetônica sutil nas margens externas (nunca compete com texto nem quebra emenda!) -->
    <div class="desert-ambient-glow" aria-hidden="true"></div>
    <svg
      class="side-contours"
      viewBox="0 0 1440 560"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M0 0 Q140 160 85 340 Q48 450 130 560 L0 560 Z"
        fill="rgba(217, 173, 130, 0.16)"
      />
      <path
        d="M1440 0 Q1300 160 1355 340 Q1392 450 1310 560 L1440 560 Z"
        fill="rgba(217, 173, 130, 0.16)"
      />
    </svg>

    <div class="container chapter-content">
      <div class="chapter-head reveal">
        <span class="chapter-eyebrow">01 · Nossas Linhas</span>
        <h2>Três universos, o mesmo padrão de procedência</h2>
        <p>Selecione uma categoria abaixo para navegar direto pelos modelos disponíveis.</p>
      </div>

      <div class="cat-grid">
        <button
          v-for="c in cards"
          :key="c.id"
          type="button"
          class="cat-card reveal"
          :class="c.anim"
          :style="{ '--reveal-delay': c.delay }"
          @click="emit('select-category', c.id)"
        >
          <div class="cat-img-wrap">
            <img :src="c.imagem" :alt="c.titulo" loading="lazy" />
            <span class="cat-count font-mono-num">{{ c.qtd }} disponíveis</span>
          </div>

          <div class="cat-body">
            <h3>{{ c.titulo }}</h3>
            <p>{{ c.subtitulo }}</p>
            <div class="cat-foot">
              <span v-if="c.menor" class="from-price font-mono-num">
                A partir de <strong>{{ formatCurrencyCompact(c.menor) }}</strong>
              </span>
              <span class="cat-arrow">Explorar →</span>
            </div>
          </div>
        </button>
      </div>
    </div>

    <!-- Transição curva orgânica para a seção de Estoque -->
    <svg class="section-wave-bottom" viewBox="0 0 1440 54" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,44 Q720,-8 1440,44 L1440,54 L0,54 Z" class="wave-fill" />
      <path d="M0,44 Q720,-8 1440,44" fill="none" stroke="rgba(245, 158, 11, 0.34)" stroke-width="2" />
    </svg>
  </section>
</template>

<style scoped>
.cat-chapter {
  position: relative;
  padding: 58px 0 112px;
  background: linear-gradient(180deg, var(--bg-cat-start) 0%, var(--bg-cat-mid) 60%, var(--bg-cat-end) 100%);
  overflow: hidden;
  transition: background 0.75s ease;
}

.wave-fill {
  fill: var(--wave-cat-fill);
  transition: fill 0.75s ease;
}

.desert-ambient-glow {
  position: absolute;
  top: -120px;
  left: 50%;
  transform: translateX(-50%);
  width: 820px;
  height: 260px;
  background: radial-gradient(ellipse, rgba(245, 158, 11, 0.12) 0%, transparent 72%);
  pointer-events: none;
}

.side-contours {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 0;
}

.chapter-content {
  position: relative;
  z-index: 2;
}

.chapter-head {
  text-align: center;
  max-width: 660px;
  margin: 0 auto 44px;
}

.chapter-eyebrow {
  display: inline-block;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--brand-amber-deep);
  margin-bottom: 10px;
}

.chapter-head h2 {
  font-size: clamp(1.85rem, 3.2vw, 2.55rem);
  font-weight: 800;
  color: var(--text);
  line-height: 1.12;
  margin-bottom: 10px;
}

.chapter-head p {
  color: var(--text-secondary);
  font-size: 0.96rem;
}

.cat-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

.cat-card {
  text-align: left;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--bg-elevated);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-card);
  transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1),
    box-shadow 0.35s ease,
    border-color 0.3s ease,
    background 0.55s ease;
}

.cat-card:hover {
  transform: translateY(-9px);
  border-color: rgba(245, 158, 11, 0.65);
  box-shadow: 0 28px 54px rgba(15, 39, 68, 0.14);
}

.cat-img-wrap {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #eef1f5;
}

.cat-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.cat-card:hover .cat-img-wrap img {
  transform: scale(1.07);
}

.cat-count {
  position: absolute;
  top: 12px;
  right: 12px;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--bg-glass-strong);
  border: 1px solid var(--border);
  backdrop-filter: blur(8px);
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--text);
}

.cat-body {
  padding: 22px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}

.cat-body h3 {
  font-size: 1.22rem;
  color: var(--text);
}

.cat-body p {
  font-size: 0.86rem;
  color: var(--text-muted);
  margin-bottom: auto;
}

.cat-foot {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.from-price {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.from-price strong {
  color: var(--text);
}

.cat-arrow {
  font-size: 0.82rem;
  font-weight: 700;
  color: var(--brand-amber-deep);
  transition: transform 0.2s ease;
}

.cat-card:hover .cat-arrow {
  transform: translateX(5px);
}

.section-wave-bottom {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  width: 100%;
  height: 54px;
  z-index: 3;
  display: block;
}

@media (max-width: 920px) {
  .cat-grid {
    grid-template-columns: 1fr;
  }
}
</style>
