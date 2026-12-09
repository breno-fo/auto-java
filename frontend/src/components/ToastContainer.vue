<script setup>
import { useToastStore } from '../stores/toastStore'

const toastStore = useToastStore()

const icones = {
  success: '✓',
  danger: '!',
  warning: '⚠',
  info: 'i',
}
</script>

<template>
  <div class="toast-container" aria-live="polite">
    <TransitionGroup name="toast">
      <div
        v-for="toast in toastStore.toasts"
        :key="toast.id"
        class="toast-item"
        :class="`toast-${toast.tipo}`"
        @click="toastStore.remover(toast.id)"
      >
        <span class="toast-icon">{{ icones[toast.tipo] || 'i' }}</span>
        <span class="toast-msg">{{ toast.mensagem }}</span>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-container {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 100;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 360px;
  width: calc(100vw - 40px);
  pointer-events: none;
}

.toast-item {
  pointer-events: auto;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 16px;
  border-radius: 12px;
  background: rgba(15, 22, 36, 0.94);
  backdrop-filter: blur(14px);
  border: 1px solid var(--border-strong);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
  color: var(--text);
  font-size: 0.88rem;
  font-weight: 500;
}

.toast-icon {
  width: 24px;
  height: 24px;
  border-radius: 999px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 0.78rem;
  flex-shrink: 0;
}

.toast-success {
  border-color: rgba(52, 211, 153, 0.45);
}
.toast-success .toast-icon {
  background: var(--success-soft);
  color: var(--success);
}

.toast-danger {
  border-color: rgba(248, 113, 113, 0.45);
}
.toast-danger .toast-icon {
  background: var(--danger-soft);
  color: var(--danger);
}

.toast-warning {
  border-color: rgba(251, 191, 36, 0.45);
}
.toast-warning .toast-icon {
  background: var(--warning-soft);
  color: var(--warning);
}

.toast-info {
  border-color: rgba(59, 130, 246, 0.45);
}
.toast-info .toast-icon {
  background: var(--primary-soft);
  color: #60a5fa;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(30px) scale(0.95);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(30px) scale(0.95);
}
</style>
