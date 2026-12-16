<script setup>
import { computed, ref } from 'vue'
import {
  formatCategoria,
  formatCondicao,
  formatCurrency,
  formatKm,
  imagemPorCategoria,
  simularFinanciamento,
  whatsappVeiculoLink,
} from '../utils/formatters'
import WhatsAppIcon from './WhatsAppIcon.vue'
import AiRobotIcon from './AiRobotIcon.vue'

const props = defineProps({
  veiculo: { type: Object, required: true },
  comparando: { type: Boolean, default: false },
  index: { type: Number, default: 0 },
})

const emit = defineEmits(['open-details', 'toggle-compare', 'ask-ai'])

const mx = ref('50%')
const my = ref('50%')

function onMouseMove(e) {
  const rect = e.currentTarget.getBoundingClientRect()
  mx.value = `${e.clientX - rect.left}px`
  my.value = `${e.clientY - rect.top}px`
}

const parcelaEstimada = computed(() => {
  const sim = simularFinanciamento(props.veiculo.valor, 30, 48)
  return sim.valorParcela
})

const foto = computed(() => imagemPorCategoria(props.veiculo.categoria))
const isZeroKm = computed(() => props.veiculo.condicao === 'NOVO')
</script>

<template>
  <article
    class="vehicle-card"
    :style="{ '--mx': mx, '--my': my, '--delay': `${Math.min(index * 45, 280)}ms` }"
    @mousemove="onMouseMove"
  >
    <div class="spotlight" aria-hidden="true"></div>

    <!-- Mídia de estúdio claro -->
    <div class="card-media" @click="emit('open-details', veiculo)">
      <img :src="foto" :alt="veiculo.modelo" loading="lazy" />
      <div class="media-fade"></div>

      <div class="media-top-badges">
        <span class="tag-cat">{{ formatCategoria(veiculo.categoria) }}</span>
        <span class="tag-cond" :class="{ zero: isZeroKm }">
          {{ formatCondicao(veiculo.condicao) }}
        </span>
      </div>

      <button
        type="button"
        class="compare-btn"
        :class="{ active: comparando }"
        @click.stop="emit('toggle-compare', veiculo)"
        :title="comparando ? 'Remover do comparador' : 'Adicionar ao comparador'"
      >
        <span>{{ comparando ? '✓ Comparando' : '+ Comparar' }}</span>
      </button>
    </div>

    <!-- Informações -->
    <div class="card-body">
      <div class="card-eyebrow">
        <span>{{ veiculo.marca }}</span>
        <span class="dot">•</span>
        <span class="font-mono-num">{{ veiculo.ano }}</span>
      </div>

      <h3 class="card-title" @click="emit('open-details', veiculo)">
        {{ veiculo.modelo }}
      </h3>

      <p class="card-engine">{{ veiculo.potencia }}</p>

      <div class="specs-grid">
        <div class="spec-box">
          <span class="spec-label">Quilometragem</span>
          <strong class="font-mono-num">{{ formatKm(veiculo.km) }}</strong>
        </div>
        <div class="spec-box">
          <span class="spec-label">Documentação</span>
          <strong class="font-mono-num">
            {{ veiculo.taxa_documentacao ? formatCurrency(veiculo.taxa_documentacao) : 'Consulte' }}
          </strong>
        </div>
      </div>

      <div class="price-block">
        <div>
          <span class="price-caption">À vista</span>
          <strong class="price-value font-mono-num">{{ formatCurrency(veiculo.valor) }}</strong>
        </div>
        <span class="installment-hint">
          Est. 48x {{ formatCurrency(parcelaEstimada) }}*
        </span>
      </div>

      <div class="card-actions">
        <button
          type="button"
          class="btn btn-primary btn-sm flex-1"
          @click="emit('open-details', veiculo)"
        >
          Detalhes & Simular
        </button>

        <a
          :href="whatsappVeiculoLink(veiculo)"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-whatsapp btn-wa-icon"
          aria-label="Chamar no WhatsApp"
          title="Chamar no WhatsApp"
        >
          <WhatsAppIcon :size="17" />
        </a>

        <button
          type="button"
          class="btn-ai-mini"
          title="Perguntar à IA sobre este veículo"
          @click="emit('ask-ai', veiculo)"
        >
          <AiRobotIcon :size="20" />
        </button>
      </div>
    </div>
  </article>
</template>

<style scoped>
.vehicle-card {
  position: relative;
  border-radius: var(--radius-md);
  background: var(--bg-surface);
  border: 1px solid var(--border);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-sm);
  transition: transform 0.34s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.28s ease,
    box-shadow 0.34s ease,
    background 0.25s ease;
  animation: fadeUpIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) var(--delay) both;
}

.vehicle-card:hover {
  transform: translateY(-7px);
  background: var(--bg-elevated);
  border-color: rgba(245, 158, 11, 0.5);
  box-shadow: var(--shadow-hover);
}

.spotlight {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
  opacity: 0;
  transition: opacity 0.3s ease;
  background: radial-gradient(
    320px circle at var(--mx) var(--my),
    rgba(245, 158, 11, 0.09),
    transparent 65%
  );
}

.vehicle-card:hover .spotlight {
  opacity: 1;
}

.card-media {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  cursor: pointer;
  background: #e9edf3;
}

.card-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
}

.vehicle-card:hover .card-media img {
  transform: scale(1.06);
}

.media-fade {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(15, 23, 42, 0.04) 0%, transparent 55%, var(--bg-surface) 100%);
}

.media-top-badges {
  position: absolute;
  top: 12px;
  left: 12px;
  display: flex;
  gap: 7px;
  z-index: 3;
}

.tag-cat,
.tag-cond {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  backdrop-filter: blur(10px);
}

.tag-cat {
  background: var(--bg-glass-strong);
  border: 1px solid var(--border);
  color: var(--text-secondary);
}

.tag-cond {
  background: rgba(15, 39, 68, 0.92);
  color: #ffffff;
}

.tag-cond.zero {
  background: linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%);
  color: #0f2744;
}

.compare-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  z-index: 3;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 0.71rem;
  font-weight: 700;
  border: 1px solid var(--border);
  background: var(--bg-glass-strong);
  color: var(--text-secondary);
  backdrop-filter: blur(10px);
  transition: all 0.2s ease;
}

.compare-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.compare-btn.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #ffffff;
}

.card-body {
  padding: 14px 20px 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
  position: relative;
  z-index: 3;
}

.card-eyebrow {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--brand-amber-deep);
}

.card-eyebrow .dot {
  color: var(--text-muted);
}

.card-title {
  font-size: 1.14rem;
  font-weight: 800;
  color: var(--text);
  line-height: 1.24;
  cursor: pointer;
}

.card-title:hover {
  color: var(--accent);
}

.card-engine {
  font-size: 0.83rem;
  color: var(--text-muted);
  margin-top: -4px;
}

.specs-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  margin-top: 2px;
}

.spec-box {
  padding: 8px 11px;
  border-radius: 10px;
  background: var(--bg);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.spec-label {
  font-size: 0.67rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--text-muted);
}

.spec-box strong {
  font-size: 0.82rem;
  color: var(--text);
}

.price-block {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 8px;
}

.price-caption {
  display: block;
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
}

.price-value {
  font-size: 1.38rem;
  font-weight: 800;
  color: var(--text);
}

.installment-hint {
  font-size: 0.74rem;
  color: var(--accent);
  font-weight: 700;
  text-align: right;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 4px;
}

.flex-1 {
  flex: 1;
}

.btn-wa-icon {
  width: 36px;
  height: 36px;
  padding: 0;
  border-radius: 999px;
  flex-shrink: 0;
}

.btn-ai-mini {
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid rgba(245, 158, 11, 0.42);
  background: var(--brand-amber-soft);
  color: var(--brand-amber-deep);
  font-size: 0.95rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.btn-ai-mini:hover {
  background: var(--brand-amber);
  color: var(--brand-navy);
  transform: rotate(15deg) scale(1.06);
}
</style>
