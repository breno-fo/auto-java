<script setup>
import { computed } from 'vue'

const props = defineProps({
  veiculos: { type: Array, default: () => [] },
  marcaAtiva: { type: String, default: 'TODAS' },
})

const emit = defineEmits(['select-brand'])

const marcasComContagem = computed(() => {
  const mapa = new Map()
  for (const v of props.veiculos) {
    const m = v.marca || 'Outros'
    mapa.set(m, (mapa.get(m) || 0) + 1)
  }
  return Array.from(mapa.entries())
    .map(([nome, qtd]) => ({ nome, qtd }))
    .sort((a, b) => b.qtd - a.qtd)
})
</script>

<template>
  <div class="brand-strip" aria-label="Marcas disponíveis no pátio">
    <div class="strip-inner">
      <span class="strip-label">Marcas</span>
      <div class="brands-row">
        <button
          type="button"
          class="brand-pill"
          :class="{ active: marcaAtiva === 'TODAS' }"
          @click="emit('select-brand', 'TODAS')"
        >
          <span>Todas</span>
          <small>{{ veiculos.length }}</small>
        </button>

        <button
          v-for="m in marcasComContagem"
          :key="m.nome"
          type="button"
          class="brand-pill"
          :class="{ active: marcaAtiva === m.nome }"
          @click="emit('select-brand', m.nome)"
        >
          <span>{{ m.nome }}</span>
          <small>{{ m.qtd }}</small>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.brand-strip {
  padding: 12px 18px;
  background: var(--bg-brand-strip);
  border-top: 1px solid var(--border);
  transition: background 0.55s ease, border-color 0.5s ease;
}

.strip-inner {
  display: flex;
  align-items: center;
  gap: 18px;
  overflow-x: auto;
  scrollbar-width: none;
}

.strip-inner::-webkit-scrollbar {
  display: none;
}

.strip-label {
  font-size: 0.72rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
  white-space: nowrap;
}

.brands-row {
  display: flex;
  align-items: center;
  gap: 9px;
}

.brand-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 15px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text-secondary);
  font-size: 0.84rem;
  font-weight: 600;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.brand-pill small {
  font-size: 0.72rem;
  padding: 1px 7px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.07);
  color: var(--text-muted);
}

.brand-pill:hover {
  border-color: var(--border-strong);
  color: var(--text);
  background: #ffffff;
  transform: translateY(-1px);
}

.brand-pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: #ffffff;
  box-shadow: 0 6px 16px rgba(29, 78, 216, 0.24);
}

.brand-pill.active small {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}
</style>
