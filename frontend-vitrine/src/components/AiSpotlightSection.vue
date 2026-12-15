<script setup>
const emit = defineEmits(['ask-prompt'])

const prompts = [
  {
    tag: 'Motos 0 km',
    texto: 'Quais motos 0 km vocês têm disponíveis e qual o valor?',
  },
  {
    tag: 'Custo-benefício',
    texto: 'Qual o carro disponível mais acessível hoje no estoque?',
  },
  {
    tag: 'Trabalho & Força',
    texto: 'Quais utilitários ou picapes vocês têm disponíveis e qual a motorização?',
  },
  {
    tag: 'Seminovos',
    texto: 'Quais carros seminovos com menos de 35.000 km estão disponíveis?',
  },
]
</script>

<template>
  <section id="consultor-ia" class="ai-spotlight">
    <div class="container">
      <div class="spotlight-card reveal reveal-scale">
        <div class="spotlight-glow" aria-hidden="true"></div>

        <div class="spotlight-left">
          <span class="pill-badge gold">04 · Consultor Virtual · Horizonte Veículos</span>
          <h2>Não sabe qual modelo escolher?<br />Pergunte ao Consultor da Horizonte.</h2>
          <p>
            Conectado em tempo real ao estoque oficial da Horizonte Veículos.
            Ele compara preços, quilometragem e categorias em segundos — com informações
            reais da loja e proteção total dos seus dados.
          </p>

          <div class="trust-points">
            <span>✓ Estoque atualizado</span>
            <span>✓ Respostas em ~2 segundos</span>
            <span>✓ Privacidade LGPD</span>
          </div>

          <div class="mini-preview">
            <div class="mini-q">“Quais motos 0 km vocês têm hoje?”</div>
            <div class="mini-a">
              <strong>✦ Consultor Horizonte:</strong> Temos a Honda CG 160 Titan (R$ 18.900) e a Honda CB 500F ABS (R$ 44.900), ambas 0 km prontas para entrega.
            </div>
          </div>
        </div>

        <div class="spotlight-right">
          <span class="prompts-heading">Clique em uma pergunta para testar agora:</span>
          <div class="prompts-grid">
            <button
              v-for="(p, idx) in prompts"
              :key="p.tag"
              type="button"
              class="prompt-card reveal"
              :style="{ '--reveal-delay': `${idx * 80}ms` }"
              @click="emit('ask-prompt', p.texto)"
            >
              <span class="p-tag">{{ p.tag }}</span>
              <strong>“{{ p.texto }}”</strong>
              <span class="p-arrow">Perguntar à IA →</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.ai-spotlight {
  padding: 76px 0;
  background: linear-gradient(180deg, var(--bg-ai-start) 0%, var(--bg-ai-end) 100%);
  transition: background 0.65s ease;
}

.spotlight-card {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-lg);
  padding: 46px;
  background: var(--bg-surface);
  border: 1px solid rgba(245, 158, 11, 0.28);
  box-shadow: var(--shadow-card);
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  gap: 38px;
  align-items: center;
  transition: background 0.55s ease, border-color 0.55s ease;
}

.spotlight-glow {
  position: absolute;
  right: -90px;
  top: -90px;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(245, 158, 11, 0.16) 0%, transparent 70%);
  pointer-events: none;
}

.spotlight-left {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  position: relative;
  z-index: 2;
}

.spotlight-left h2 {
  font-size: clamp(1.65rem, 2.8vw, 2.25rem);
  line-height: 1.15;
  color: var(--text);
}

.spotlight-left p {
  color: var(--text-secondary);
  font-size: 0.96rem;
}

.trust-points {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--emerald);
  margin-top: 4px;
}

.mini-preview {
  width: 100%;
  margin-top: 6px;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--bg-glass-strong);
  border: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 0.8rem;
}

.mini-q {
  align-self: flex-end;
  background: var(--gradient-accent);
  color: #ffffff;
  padding: 6px 12px;
  border-radius: 12px 12px 3px 12px;
  font-weight: 500;
}

.mini-a {
  align-self: flex-start;
  color: var(--text-secondary);
  line-height: 1.45;
}

.mini-a strong {
  color: var(--brand-amber-deep);
}

.spotlight-right {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.prompts-heading {
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  font-weight: 700;
}

.prompts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.prompt-card {
  text-align: left;
  padding: 16px;
  border-radius: 14px;
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  color: var(--text);
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-shadow: var(--shadow-sm);
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1),
    border-color 0.22s ease,
    box-shadow 0.22s ease,
    background 0.45s ease;
}

.prompt-card:hover {
  transform: translateY(-4px);
  border-color: var(--brand-amber);
  box-shadow: var(--shadow-hover);
}

.p-tag {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--brand-amber-deep);
}

.prompt-card strong {
  font-size: 0.85rem;
  line-height: 1.35;
  font-weight: 600;
  color: var(--text);
}

.p-arrow {
  margin-top: auto;
  font-size: 0.76rem;
  font-weight: 700;
  color: var(--accent);
}

@media (max-width: 920px) {
  .spotlight-card {
    grid-template-columns: 1fr;
    padding: 28px 22px;
  }
}

@media (max-width: 560px) {
  .prompts-grid {
    grid-template-columns: 1fr;
  }
}
</style>
