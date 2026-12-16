<script setup>
import { computed, ref, watch } from 'vue'
import {
  TELEFONE_EXIBICAO,
  TELEFONE_LOJA,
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
  veiculo: { type: Object, default: null },
})

const emit = defineEmits(['close', 'ask-ai'])

const entradaPct = ref(30)
const parcelas = ref(48)

watch(
  () => props.veiculo,
  () => {
    entradaPct.value = 30
    parcelas.value = 48
  }
)

const simulacao = computed(() => {
  if (!props.veiculo) return { entrada: 0, financiado: 0, valorParcela: 0 }
  return simularFinanciamento(props.veiculo.valor, entradaPct.value, parcelas.value)
})

const totalEstimadoDoc = computed(() => {
  if (!props.veiculo) return 0
  return Number(props.veiculo.valor || 0) + Number(props.veiculo.taxa_documentacao || 0)
})

const linkWhatsappComSimulacao = computed(() => {
  if (!props.veiculo) return '#'
  const textoSim = `Fiz uma simulação com ${entradaPct.value}% de entrada (${formatCurrency(
    simulacao.value.entrada
  )}) em ${parcelas.value}x.`
  return whatsappVeiculoLink(props.veiculo, textoSim)
})
</script>

<template>
  <Transition name="modal-fade">
    <div v-if="veiculo" class="modal-backdrop" @click.self="emit('close')">
      <div class="detail-modal" role="dialog" aria-modal="true">
        <button type="button" class="close-btn" @click="emit('close')" aria-label="Fechar">✕</button>

        <div class="modal-grid">
          <div class="modal-left">
            <div class="modal-hero-img">
              <img :src="imagemPorCategoria(veiculo.categoria)" :alt="veiculo.modelo" />
              <div class="img-badges">
                <span class="pill-badge blue">{{ formatCategoria(veiculo.categoria) }}</span>
                <span class="pill-badge" :class="veiculo.condicao === 'NOVO' ? 'live' : 'gold'">
                  {{ formatCondicao(veiculo.condicao) }}
                </span>
              </div>
            </div>

            <div class="left-info">
              <span class="eyebrow">{{ veiculo.marca }} · Ano {{ veiculo.ano }}</span>
              <h2>{{ veiculo.modelo }}</h2>

              <div class="specs-list">
                <div class="spec-row">
                  <span>Motor / Potência</span>
                  <strong>{{ veiculo.potencia }}</strong>
                </div>
                <div class="spec-row">
                  <span>Quilometragem</span>
                  <strong class="font-mono-num">{{ formatKm(veiculo.km) }}</strong>
                </div>
                <div class="spec-row">
                  <span>Taxa de Documentação</span>
                  <strong class="font-mono-num">{{ formatCurrency(veiculo.taxa_documentacao) }}</strong>
                </div>
                <div class="spec-row">
                  <span>Total estimado (Veículo + Doc.)</span>
                  <strong class="font-mono-num text-accent">{{ formatCurrency(totalEstimadoDoc) }}</strong>
                </div>
              </div>

              <div class="lgpd-note">
                <span class="shield">🛡</span>
                <p>
                  <strong>Privacidade LGPD:</strong> O número de chassi e a documentação completa
                  são verificados com segurança diretamente com nossos consultores.
                </p>
              </div>
            </div>
          </div>

          <div class="modal-right">
            <div class="price-header">
              <span>Valor à vista</span>
              <strong class="font-mono-num">{{ formatCurrency(veiculo.valor) }}</strong>
            </div>

            <div class="simulator-box">
              <div class="sim-title">
                <strong>Simulador Rápido de Parcelas</strong>
                <span>Estimativa ilustrativa</span>
              </div>

              <div class="slider-group">
                <div class="slider-label">
                  <span>Entrada ({{ entradaPct }}%)</span>
                  <strong class="font-mono-num">{{ formatCurrency(simulacao.entrada) }}</strong>
                </div>
                <input
                  v-model.number="entradaPct"
                  type="range"
                  min="10"
                  max="70"
                  step="5"
                  class="range-input"
                />
              </div>

              <div class="terms-group">
                <span class="slider-label">Prazo desejado</span>
                <div class="terms-pills">
                  <button
                    v-for="p in [12, 24, 36, 48, 60]"
                    :key="p"
                    type="button"
                    class="term-pill"
                    :class="{ active: parcelas === p }"
                    @click="parcelas = p"
                  >
                    {{ p }}x
                  </button>
                </div>
              </div>

              <div class="sim-result">
                <div>
                  <span>Parcela estimada</span>
                  <strong class="font-mono-num">
                    {{ parcelas }}x de {{ formatCurrency(simulacao.valorParcela) }}
                  </strong>
                </div>
                <small>Valor financiado: {{ formatCurrency(simulacao.financiado) }} (taxa ref. 1,49% a.m.)</small>
              </div>
            </div>

            <div class="modal-ctas">
              <a
                :href="linkWhatsappComSimulacao"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-whatsapp btn-block"
                aria-label="Enviar Proposta no WhatsApp"
                title="Enviar Proposta no WhatsApp"
              >
                <WhatsAppIcon :size="18" />
                Enviar Proposta
              </a>

              <div class="secondary-ctas">
                <a :href="`tel:+55${TELEFONE_LOJA}`" class="btn btn-glass btn-sm flex-1">
                  Ligar: {{ TELEFONE_EXIBICAO }}
                </a>
                <button
                  type="button"
                  class="btn btn-primary btn-sm flex-1"
                  @click="emit('ask-ai', veiculo); emit('close')"
                >
                  <AiRobotIcon :size="17" />
                  Perguntar à IA
                </button>
              </div>
            </div>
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
  z-index: 90;
  background: rgba(15, 23, 42, 0.55);
  backdrop-filter: blur(10px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.detail-modal {
  position: relative;
  width: 100%;
  max-width: 920px;
  max-height: 92vh;
  overflow-y: auto;
  border-radius: var(--radius-lg);
  background: var(--bg-surface);
  border: 1px solid var(--border);
  box-shadow: 0 32px 80px rgba(15, 23, 42, 0.25);
}

.close-btn {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 10;
  width: 36px;
  height: 36px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg-glass-strong);
  color: var(--text);
  font-size: 0.95rem;
  box-shadow: var(--shadow-sm);
  transition: all 0.2s ease;
}

.close-btn:hover {
  background: #fee2e2;
  color: #b91c1c;
}

.modal-grid {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
}

.modal-left {
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
}

.modal-hero-img {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  background: #e9edf3;
}

.modal-hero-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.img-badges {
  position: absolute;
  top: 14px;
  left: 14px;
  display: flex;
  gap: 8px;
}

.left-info {
  padding: 18px 24px 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.eyebrow {
  font-size: 0.76rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent);
}

.left-info h2 {
  font-size: 1.55rem;
  line-height: 1.15;
  margin-top: -8px;
  color: var(--text);
}

.specs-list {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--border);
  border-radius: 14px;
  overflow: hidden;
  background: var(--bg-elevated);
}

.spec-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 11px 14px;
  border-bottom: 1px solid var(--border);
  font-size: 0.85rem;
}

.spec-row:last-child {
  border-bottom: none;
}

.spec-row span {
  color: var(--text-muted);
}

.text-accent {
  color: var(--accent);
}

.lgpd-note {
  display: flex;
  gap: 10px;
  padding: 12px;
  border-radius: 12px;
  background: var(--emerald-soft);
  border: 1px solid rgba(21, 128, 61, 0.22);
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.modal-right {
  padding: 28px 26px 26px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  background: var(--bg-elevated);
}

.price-header span {
  display: block;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.price-header strong {
  font-size: 2.05rem;
  font-weight: 800;
  color: var(--text);
}

.simulator-box {
  padding: 18px;
  border-radius: 16px;
  background: var(--bg);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.sim-title {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.sim-title strong {
  font-size: 0.92rem;
}

.sim-title span {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.slider-group,
.terms-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.slider-label {
  display: flex;
  justify-content: space-between;
  font-size: 0.82rem;
  color: var(--text-secondary);
}

.range-input {
  width: 100%;
  accent-color: var(--accent);
  cursor: pointer;
}

.terms-pills {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}

.term-pill {
  padding: 7px 0;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--bg-surface);
  color: var(--text-secondary);
  font-size: 0.82rem;
  font-weight: 700;
  transition: all 0.16s ease;
}

.term-pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #ffffff;
}

.sim-result {
  padding: 14px;
  border-radius: 12px;
  background: var(--accent-soft);
  border: 1px solid rgba(29, 78, 216, 0.22);
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sim-result span {
  display: block;
  font-size: 0.73rem;
  color: var(--accent);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.sim-result strong {
  font-size: 1.25rem;
  color: var(--text);
}

.sim-result small {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.modal-ctas {
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn-block {
  width: 100%;
}

.secondary-ctas {
  display: flex;
  gap: 8px;
}

.flex-1 {
  flex: 1;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity 0.22s ease;
}
.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

@media (max-width: 780px) {
  .modal-grid {
    grid-template-columns: 1fr;
  }
  .modal-left {
    border-right: none;
    border-bottom: 1px solid var(--border);
  }
}
</style>
