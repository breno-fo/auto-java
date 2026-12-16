<script setup>
import { computed } from 'vue'

defineProps({
  size: { type: Number, default: 20 },
})

const uid = computed(() => `r5e-${Math.random().toString(36).slice(2, 8)}`)
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    class="ai-robot-icon"
  >
    <defs>
      <linearGradient :id="uid" x1="13" y1="20" x2="51" y2="50" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stop-color="#38BDF8" />
        <stop offset="100%" stop-color="#F59E0B" />
      </linearGradient>
    </defs>

    <!-- Estrela Gemini única centralizada no topo -->
    <path
      d="M32 4C32.8 8.5 34.5 10.2 39 11C34.5 11.8 32.8 13.5 32 18C31.2 13.5 29.5 11.8 25 11C29.5 10.2 31.2 8.5 32 4Z"
      fill="#FDE047"
    />

    <!-- Cabeça com borda em degradê celeste -> âmbar -->
    <rect
      x="13"
      y="20"
      width="38"
      height="30"
      rx="15"
      fill="#0F2744"
      :stroke="`url(#${uid})`"
      stroke-width="2.6"
    />

    <!-- Visor escuro + reflexo de vidro -->
    <rect x="19" y="26.5" width="26" height="15" rx="7.5" fill="#162E52" />
    <path d="M22 29L25.5 29L21.5 37L19.5 35.5Z" fill="#BAE6FD" fill-opacity="0.22" />

    <!-- Olhos LED -->
    <rect x="24" y="30" width="4.5" height="7.5" rx="2.25" fill="#38BDF8" />
    <rect x="35.5" y="30" width="4.5" height="7.5" rx="2.25" fill="#38BDF8" />
  </svg>
</template>

<style scoped>
.ai-robot-icon {
  display: inline-block;
  flex-shrink: 0;
}
</style>
