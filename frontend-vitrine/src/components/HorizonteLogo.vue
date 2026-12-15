<script setup>
import { computed } from 'vue'

const props = defineProps({
  size: { type: Number, default: 44 },
  animated: { type: Boolean, default: false },
})

// IDs únicos para evitar colisão de defs quando há múltiplas instâncias da logo na página
const uid = computed(() => Math.random().toString(36).slice(2, 8))
const clipId = computed(() => `hOuterClip-${uid.value}`)
const hShapeClipId = computed(() => `hShapeClip-${uid.value}`)
const auraGradId = computed(() => `hNightAura-${uid.value}`)
const sheenGradId = computed(() => `hNightSheen-${uid.value}`)
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 96 96"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    class="horizonte-logo"
    :class="{ animated }"
    aria-label="Horizonte Veículos"
  >
    <defs>
      <clipPath :id="clipId">
        <path d="M18 22L33 17H63L78 22L76 74L61 79H35L20 74Z" />
      </clipPath>

      <clipPath :id="hShapeClipId">
        <path d="M18 22L33 17L30 47H66L63 17L78 22L76 74L61 79L57 57H39L35 79L20 74L18 22Z" />
      </clipPath>

      <radialGradient :id="auraGradId" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.34" />
        <stop offset="55%" stop-color="#fbbf24" stop-opacity="0.14" />
        <stop offset="100%" stop-color="#0f2744" stop-opacity="0" />
      </radialGradient>

      <linearGradient :id="sheenGradId" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
        <stop offset="45%" stop-color="#e0f2fe" stop-opacity="0.7" />
        <stop offset="55%" stop-color="#ffffff" stop-opacity="0.95" />
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
      </linearGradient>
    </defs>

    <!-- Aura luminosa noturna + anel orbital sutil (acende com animação ao trocar para o tema escuro) -->
    <g class="logo-night-aura" aria-hidden="true">
      <circle cx="48" cy="48" r="46" :fill="`url(#${auraGradId})`" />
      <circle
        cx="48"
        cy="48"
        r="43"
        stroke="rgba(186, 230, 253, 0.35)"
        stroke-width="1.2"
        stroke-dasharray="5 6"
        class="aura-ring-spin"
      />
    </g>

    <!-- Sol nascente centralizado acima do arco -->
    <path
      class="logo-sun"
      d="M36 42a12 12 0 0 1 24 0c-8-1.5-16-1.5-24 0Z"
    />

    <!-- H oficial com transição suave para platina iluminada no tema escuro -->
    <path
      class="logo-h"
      d="M18 22L33 17L30 47H66L63 17L78 22L76 74L61 79L57 57H39L35 79L20 74L18 22Z"
    />

    <!-- Reflexo cromado/farol que desliza pelo H no modo noturno -->
    <g :clip-path="`url(#${hShapeClipId})`" class="logo-night-sheen" aria-hidden="true">
      <rect x="-40" y="0" width="38" height="96" :fill="`url(#${sheenGradId})`" class="sheen-beam" />
    </g>

    <!-- Barra curva oficial do horizonte perfeitamente alinhada às laterais do H -->
    <g :clip-path="`url(#${clipId})`">
      <path
        class="logo-arc"
        d="M16 47.5c21-6.5 43-6.5 64 0l-1 5c-20-6-42-6-62 0l-1-5Z"
      />
    </g>
  </svg>
</template>

<style scoped>
.horizonte-logo {
  display: block;
  flex-shrink: 0;
  overflow: visible;
  filter: var(--logo-shadow);
  transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), filter 0.75s ease;
}

.horizonte-logo:hover {
  transform: scale(1.06);
}

.logo-h {
  fill: var(--logo-h-fill);
  stroke: var(--logo-h-stroke);
  stroke-width: 1.4;
  stroke-linejoin: round;
  transition: fill 0.7s cubic-bezier(0.22, 1, 0.36, 1), stroke 0.7s ease;
}

.logo-sun {
  fill: var(--logo-sun-fill);
  transition: fill 0.7s ease;
}

.logo-arc {
  fill: var(--logo-arc-fill);
  transition: fill 0.7s ease;
}

.logo-night-aura {
  transform-origin: 48px 48px;
  opacity: var(--logo-aura-opacity);
  transform: scale(var(--logo-aura-scale));
  transition: opacity 0.85s ease, transform 0.85s cubic-bezier(0.22, 1, 0.36, 1);
}

.aura-ring-spin {
  transform-origin: 48px 48px;
  animation: auraRotate 18s linear infinite;
}

.logo-night-sheen {
  opacity: var(--logo-aura-opacity);
  transition: opacity 0.85s ease;
}

.sheen-beam {
  animation: chromeSweep 4.6s cubic-bezier(0.4, 0, 0.2, 1) infinite;
}

.horizonte-logo.animated .logo-sun {
  transform-origin: 48px 42px;
  animation: logoSunBreath 4.5s ease-in-out infinite;
}

@keyframes auraRotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes chromeSweep {
  0%,
  55% {
    transform: translateX(0px) skewX(-18deg);
    opacity: 0;
  }
  65% {
    opacity: 0.9;
  }
  85% {
    transform: translateX(155px) skewX(-18deg);
    opacity: 0;
  }
  100% {
    transform: translateX(155px) skewX(-18deg);
    opacity: 0;
  }
}

@keyframes logoSunBreath {
  0%,
  100% {
    transform: translateY(0px) scale(1);
    filter: brightness(1);
  }
  50% {
    transform: translateY(-2.5px) scale(1.04);
    filter: brightness(1.1);
  }
}
</style>
