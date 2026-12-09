<script setup>
import { ref } from 'vue'
import { formatCurrency } from '../utils/formatters'

const props = defineProps({
  veiculos: { type: Array, required: true },
  vendas: { type: Array, required: true },
  clientes: { type: Array, required: true },
})

const aberto = ref(false)
const pergunta = ref('')
const mensagens = ref([
  {
    autor: 'ia',
    texto:
      'Olá, Gerente! Sou a prévia do Assistente Auto Java (Google AI Studio). Posso consultar o estoque agrupado, veículos reservados ou resumo de vendas para você.',
  },
])

function responderLocalmente(texto) {
  const q = texto.toLowerCase()
  const disponiveis = props.veiculos.filter((v) => v.is_actived === 's' && v.status === 'DISPONIVEL')
  const reservados = props.veiculos.filter((v) => v.is_actived === 's' && v.status === 'RESERVADO')

  if (q.includes('gol')) {
    const gols = disponiveis.filter((v) => v.modelo.toLowerCase().includes('gol'))
    return `Temos ${gols.length} unidade(s) de VW Gol disponíveis no pátio, a partir de ${formatCurrency(
      Math.min(...gols.map((g) => g.valor), 0)
    )}.`
  }

  if (q.includes('reservado')) {
    if (reservados.length === 0) return 'Não há veículos reservados no momento.'
    return `Há ${reservados.length} veículo(s) reservado(s): ${reservados
      .map((r) => `${r.modelo} (${r.ano}) - Chassi ${r.numero_de_serie}`)
      .join('; ')}.`
  }

  if (q.includes('venda') || q.includes('faturamento')) {
    const total = props.vendas.reduce((acc, v) => acc + Number(v.valor_total), 0)
    return `Foram registradas ${props.vendas.length} vendas até agora, somando ${formatCurrency(total)}.`
  }

  if (q.includes('estoque') || q.includes('disponivel') || q.includes('disponível')) {
    return `Atualmente há ${disponiveis.length} veículos disponíveis para venda e ${reservados.length} reservado(s).`
  }

  if (q.includes('cliente')) {
    const interessados = props.clientes.filter(
      (c) => c.situacao === 'INTERESSADO' || c.situacao === 'EM_ATENDIMENTO'
    )
    return `Temos ${props.clientes.length} clientes cadastrados, sendo ${interessados.length} em negociação ativa.`
  }

  return `Consulta rápida: temos ${disponiveis.length} veículos disponíveis, ${reservados.length} reservados e ${props.vendas.length} vendas registradas. (Quando conectarmos ao Google AI Studio, este chat usará RAG completo!)`
}

function enviar(textoDireto = '') {
  const conteudo = (textoDireto || pergunta.value).trim()
  if (!conteudo) return
  mensagens.value.push({ autor: 'user', texto: conteudo })
  pergunta.value = ''
  const resposta = responderLocalmente(conteudo)
  setTimeout(() => {
    mensagens.value.push({ autor: 'ia', texto: resposta })
  }, 180)
}
</script>

<template>
  <div class="ai-widget">
    <div v-if="aberto" class="ai-box card">
      <div class="ai-header">
        <div>
          <strong>Assistente Auto Java IA</strong>
          <span>Prévia RAG • Google AI Studio</span>
        </div>
        <button class="btn-close" @click="aberto = false">✕</button>
      </div>

      <div class="ai-messages">
        <div
          v-for="(m, idx) in mensagens"
          :key="idx"
          class="msg"
          :class="m.autor === 'user' ? 'msg-user' : 'msg-ia'"
        >
          {{ m.texto }}
        </div>
      </div>

      <div class="ai-suggestions">
        <button @click="enviar('Quantos Gol temos disponíveis?')">Gol disponíveis?</button>
        <button @click="enviar('Quais carros estão reservados?')">Reservados?</button>
        <button @click="enviar('Resumo de vendas')">Resumo vendas</button>
      </div>

      <form @submit.prevent="enviar()" class="ai-input-row">
        <input v-model="pergunta" class="input" placeholder="Pergunte sobre estoque ou vendas..." />
        <button type="submit" class="btn btn-primary btn-sm">Enviar</button>
      </form>
    </div>

    <button class="ai-fab" @click="aberto = !aberto">
      {{ aberto ? 'Fechar IA' : 'Assistente IA' }}
    </button>
  </div>
</template>

<style scoped>
.ai-widget {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 40;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.ai-fab {
  background: var(--sidebar-bg);
  color: #ffffff;
  border: none;
  border-radius: 999px;
  padding: 12px 20px;
  font-weight: 700;
  box-shadow: var(--shadow-lg);
}

.ai-fab:hover {
  background: var(--primary);
}

.ai-box {
  width: 340px;
  max-width: calc(100vw - 32px);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-lg);
}

.ai-header {
  background: var(--sidebar-bg);
  color: #ffffff;
  padding: 12px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.ai-header span {
  display: block;
  font-size: 0.72rem;
  color: #94a3b8;
}

.btn-close {
  background: transparent;
  border: none;
  color: #cbd5e1;
  font-size: 1rem;
}

.ai-messages {
  padding: 12px;
  max-height: 240px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: var(--surface-muted);
}

.msg {
  padding: 8px 12px;
  border-radius: 10px;
  font-size: 0.83rem;
  max-width: 88%;
}

.msg-ia {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  align-self: flex-start;
}

.msg-user {
  background: var(--primary);
  color: #ffffff;
  align-self: flex-end;
}

.ai-suggestions {
  display: flex;
  gap: 6px;
  padding: 8px 12px 0;
  flex-wrap: wrap;
}

.ai-suggestions button {
  border: 1px solid var(--border);
  background: var(--surface-muted);
  border-radius: 999px;
  padding: 3px 9px;
  font-size: 0.74rem;
  color: var(--text-muted);
}

.ai-input-row {
  padding: 10px 12px;
  display: flex;
  gap: 6px;
}
</style>
