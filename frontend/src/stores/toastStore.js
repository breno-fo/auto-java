import { ref } from 'vue'
import { defineStore } from 'pinia'

/**
 * Store global de notificações (Toasts).
 * Permite exibir feedback visual elegante de qualquer tela ou store.
 */
export const useToastStore = defineStore('toast', () => {
  const toasts = ref([])
  let nextId = 1

  function adicionar(mensagem, tipo = 'info', duracao = 3500) {
    const id = nextId++
    toasts.value.push({ id, mensagem, tipo })

    if (duracao > 0) {
      setTimeout(() => remover(id), duracao)
    }
  }

  function remover(id) {
    toasts.value = toasts.value.filter((t) => t.id !== id)
  }

  return {
    toasts,
    remover,
    sucesso: (msg) => adicionar(msg, 'success'),
    erro: (msg) => adicionar(msg, 'danger', 4500),
    aviso: (msg) => adicionar(msg, 'warning'),
    info: (msg) => adicionar(msg, 'info'),
  }
})
