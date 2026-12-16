<script setup>
import { computed } from 'vue'
import {
  formatCategoria,
  formatCondicao,
  formatCurrency,
  formatKm,
  imagemPorCategoria,
  whatsappVeiculoLink,
} from '../utils/formatters'
import WhatsAppIcon from './WhatsAppIcon.vue'

const props = defineProps({
  aberto: { type: Boolean, default: false },
  itens: { type: Array, default: () => [] },
})

const emit = defineEmits(['close', 'remove', 'clear'])

const menorPreco = computed(() =>
  props.itens.length ? Math.min(...props.itens.map((v) => v.valor)) : 0
)
const menorKm = computed(() =>
  props.itens.length ? Math.min(...props.itens.map((v) => v.km)) : 0
)
const maiorAno = computed(() =>
  props.itens.length ? Math.max(...props.itens.map((v) => v.ano)) : 0
)
</script>

<template>
  <Transition name="modal-fade">
    <div v-if="aberto && itens.length" class="modal-backdrop" @click.self="emit('close')">
      <div class="compare-modal" role="dialog" aria-modal="true">
        <div class="compare-header">
          <div>
            <h3>Comparativo Lado a Lado</h3>
            <p>Destaques em verde indicam melhor condição entre os modelos escolhidos</p>
          </div>
          <div class="header-btns">
            <button type="button" class="btn btn-glass btn-sm" @click="emit('clear'); emit('close')">
              Limpar lista
            </button>
            <button type="button" class="btn btn-glass btn-sm" @click="emit('close')">✕</button>
          </div>
        </div>

        <div class="compare-grid" :style="{ '--cols': itens.length }">
          <div v-for="v in itens" :key="v.id" class="compare-col">
            <button type="button" class="remove-pill" @click="emit('remove', v.id)">Remover</button>
            <img :src="imagemPorCategoria(v.categoria)" :alt="v.modelo" class="col-img" />
            <span class="col-brand">{{ v.marca }}</span>
            <h4>{{ v.modelo }}</h4>

            <div class="col-rows">
              <div class="c-row" :class="{ best: v.valor === menorPreco }">
                <span>Valor</span>
                <strong class="font-mono-num">{{ formatCurrency(v.valor) }}</strong>
              </div>
              <div class="c-row" :class="{ best: v.ano === maiorAno }">
                <span>Ano</span>
                <strong class="font-mono-num">{{ v.ano }}</strong>
              </div>
              <div class="c-row" :class="{ best: v.km === menorKm }">
                <span>Quilometragem</span>
                <strong class="font-mono-num">{{ formatKm(v.km) }}</strong>
              </div>
              <div class="c-row">
                <span>Motor</span>
                <strong>{{ v.potencia }}</strong>
              </div>
              <div class="c-row">
                <span>Categoria</span>
                <strong>{{ formatCategoria(v.categoria) }} · {{ formatCondicao(v.condicao) }}</strong>
              </div>
              <div class="c-row">
                <span>Documentação</span>
                <strong class="font-mono-num">{{ formatCurrency(v.taxa_documentacao) }}</strong>
              </div>
            </div>

            <a
              :href="whatsappVeiculoLink(v)"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-whatsapp btn-sm btn-full"
              aria-label="Consultar no WhatsApp"
              title="Consultar no WhatsApp"
            >
              <WhatsAppIcon :size="16" />
              Consultar
            </a>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 95;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.compare-modal {
  width: 100%;
  max-width: 1020px;
  max-height: 90vh;
  overflow-y: auto;
  border-radius: var(--radius-lg);
  background: var(--bg-surface);
  border: 1px solid var(--border);
  box-shadow: 0 32px 80px rgba(15, 23, 42, 0.25);
}

.compare-header {
  padding: 20px 24px;
  border-bottom: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
  background: var(--bg-elevated);
}

.compare-header p {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.header-btns {
  display: flex;
  gap: 8px;
}

.compare-grid {
  padding: 22px 24px;
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(240px, 1fr));
  gap: 16px;
}

.compare-col {
  position: relative;
  padding: 16px;
  border-radius: 16px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 10px;
  box-shadow: var(--shadow-sm);
}

.remove-pill {
  position: absolute;
  top: 22px;
  right: 22px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg-glass-strong);
  color: var(--text-secondary);
  font-size: 0.7rem;
  font-weight: 700;
}

.col-img {
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border-radius: 10px;
}

.col-brand {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.compare-col h4 {
  font-size: 1.08rem;
  margin-top: -6px;
  color: var(--text);
}

.col-rows {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: auto;
}

.c-row {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: 9px;
  background: var(--bg);
  border: 1px solid var(--border);
  font-size: 0.8rem;
}

.c-row span {
  color: var(--text-muted);
}

.c-row.best {
  background: var(--emerald-soft);
  border-color: rgba(21, 128, 61, 0.3);
}

.c-row.best strong {
  color: var(--emerald);
}

.btn-full {
  width: 100%;
  margin-top: 8px;
}

@media (max-width: 780px) {
  .compare-grid {
    grid-template-columns: 1fr;
  }
}
</style>
