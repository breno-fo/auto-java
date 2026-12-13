<script setup>
import { computed, ref } from 'vue'
import { formatCurrency } from '../utils/formatters'
import { IS_MOCK_MODE } from '../services/api'
import { enviarMensagemIaApi } from '../services/aiService'

const props = defineProps({
  modo: {
    type: String,
    default: 'gerente', // 'gerente' | 'vendedor' | 'cliente'
  },
  veiculos: { type: Array, default: () => [] },
  vendas: { type: Array, default: () => [] },
  clientes: { type: Array, default: () => [] },
})

const aberto = ref(false)
const pergunta = ref('')
const carregando = ref(false)

const configModo = computed(() => {
  if (props.modo === 'cliente') {
    return {
      titulo: 'Consultor Virtual · IA',
      subtitulo: 'Google AI Studio · Tire dúvidas sobre veículos',
      botao: 'Falar com IA',
      saudacao:
        'Olá! Sou o Consultor Virtual do Gerenciamento de Concessionária. Posso te ajudar a encontrar carros, motos ou utilitários disponíveis na loja. O que você procura hoje?',
      sugestoes: ['Quais motos estão disponíveis?', 'Qual o veículo mais barato?', 'Tem algum 0 km?'],
    }
  }
  if (props.modo === 'vendedor') {
    return {
      titulo: 'Assistente do Vendedor · IA',
      subtitulo: 'Google AI Studio · Apoio rápido no pátio',
      botao: 'Assistente IA',
      saudacao:
        'Olá! Sou o Assistente de Pátio do Gerenciamento de Concessionária. Pergunte sobre veículos disponíveis, motos ou como reservar um carro por 48h.',
      sugestoes: ['Veículos disponíveis', 'Qual o menor preço?', 'Como reservar por 48h?'],
    }
  }
  return {
    titulo: 'Assistente de Gestão · IA',
    subtitulo: 'Google AI Studio · Gestão & Operação',
    botao: 'Assistente IA',
    saudacao:
      'Olá, Gerente! Estou conectado à API do Google AI Studio para ajudar com análise de estoque, vendas, equipe e operação do sistema.',
    sugestoes: ['Resumo do estoque', 'Veículos reservados', 'Qual o menor preço?'],
  }
})

const mensagens = ref([
  {
    autor: 'ia',
    texto: configModo.value.saudacao,
  },
])

function gerarRespostaLocal(texto) {
  const q = texto.toLowerCase()
  const disponiveis = props.veiculos.filter(
    (v) => v.is_actived !== 'n' && String(v.status).toUpperCase() === 'DISPONIVEL'
  )

  if (q.includes('moto')) {
    const motos = disponiveis.filter((v) => String(v.categoria || '').toUpperCase() === 'MOTO')
    if (motos.length === 0) {
      return 'No momento não há motos disponíveis cadastradas. Chame nossa equipe no WhatsApp para consultar novidades!'
    }
    return `Temos ${motos.length} moto(s) disponível(is): ${motos
      .slice(0, 3)
      .map((m) => `${m.modelo} (${m.ano} - ${formatCurrency(m.valor)})`)
      .join(', ')}.`
  }

  if (q.includes('barato') || q.includes('menor') || q.includes('preço') || q.includes('preco')) {
    if (disponiveis.length === 0) return 'Não há veículos disponíveis no momento.'
    const ordenado = [...disponiveis].sort((a, b) => Number(a.valor) - Number(b.valor))
    const top = ordenado[0]
    return `A opção mais acessível hoje é ${top.modelo} (${top.ano}) por ${formatCurrency(top.valor)}.`
  }

  if (q.includes('0 km') || q.includes('novo')) {
    const novos = disponiveis.filter((v) => String(v.condicao).toUpperCase() === 'NOVO')
    if (novos.length === 0) return 'No momento não há veículos 0 km disponíveis em estoque.'
    return `Temos ${novos.length} veículo(s) 0 km disponível(is): ${novos
      .slice(0, 3)
      .map((n) => `${n.modelo} (${formatCurrency(n.valor)})`)
      .join(', ')}.`
  }

  if (q.includes('reserv')) {
    if (props.modo === 'vendedor') {
      return 'Para reservar um veículo por 48h, clique no botão "Reservar (48h)" no card do veículo disponível e selecione o cliente interessado.'
    }
    const res = props.veiculos.filter((v) => String(v.status).toUpperCase() === 'RESERVADO')
    return `Atualmente há ${res.length} veículo(s) reservado(s) aguardando fechamento.`
  }

  return `Hoje temos ${disponiveis.length} veículo(s) disponível(is) no estoque da concessionária. Pergunte sobre motos, veículos 0 km ou menor preço!`
}

async function enviar(textoOpcional) {
  const txt = (textoOpcional || pergunta.value).trim()
  if (!txt || carregando.value) return

  mensagens.value.push({ autor: 'user', texto: txt })
  pergunta.value = ''
  carregando.value = true

  try {
    if (!IS_MOCK_MODE) {
      const res = await enviarMensagemIaApi(txt)
      mensagens.value.push({ autor: 'ia', texto: res.resposta })
    } else {
      await new Promise((r) => setTimeout(r, 250))
      mensagens.value.push({ autor: 'ia', texto: gerarRespostaLocal(txt) })
    }
  } catch {
    mensagens.value.push({ autor: 'ia', texto: gerarRespostaLocal(txt) })
  } finally {
    carregando.value = false
  }
}
</script>

<template>
  <div class="ai-widget">
    <div v-if="aberto" class="card ai-panel">
      <div class="ai-header">
        <div>
          <strong>{{ configModo.titulo }}</strong>
          <span>{{ configModo.subtitulo }}</span>
        </div>
        <button class="btn-close" @click="aberto = false" aria-label="Fechar chat">✕</button>
      </div>

      <div class="ai-messages">
        <div
          v-for="(msg, idx) in mensagens"
          :key="idx"
          class="msg"
          :class="msg.autor === 'user' ? 'msg-user' : 'msg-ia'"
        >
          {{ msg.texto }}
        </div>
        <div v-if="carregando" class="msg msg-ia msg-loading">Pensando...</div>
      </div>

      <div class="ai-suggestions">
        <button
          v-for="sug in configModo.sugestoes"
          :key="sug"
          type="button"
          class="chip"
          @click="enviar(sug)"
        >
          {{ sug }}
        </button>
      </div>

      <form class="ai-input-row" @submit.prevent="enviar()">
        <input
          v-model="pergunta"
          class="input"
          placeholder="Digite sua dúvida..."
          :disabled="carregando"
        />
        <button type="submit" class="btn btn-primary btn-sm" :disabled="carregando">
          Enviar
        </button>
      </form>
    </div>

    <button class="ai-fab" @click="aberto = !aberto">
      {{ aberto ? 'Fechar IA' : configModo.botao }}
    </button>
  </div>
</template>

<style scoped>
.ai-widget {
  position: fixed;
  right: 22px;
  bottom: 22px;
  z-index: 60;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 10px;
}

.ai-fab {
  background: var(--primary-gradient);
  color: #ffffff;
  border: none;
  border-radius: 999px;
  padding: 12px 20px;
  font-weight: 700;
  box-shadow: var(--shadow-lg), var(--glow-primary);
  transition: transform 0.15s ease, filter 0.15s ease;
}

.ai-fab:hover {
  transform: translateY(-2px);
  filter: brightness(1.08);
}

.ai-panel {
  width: 360px;
  max-width: calc(100vw - 32px);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: var(--shadow-lg);
}

.ai-header {
  background: var(--sidebar-bg);
  color: #ffffff;
  padding: 14px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid var(--border);
}

.ai-header strong {
  display: block;
  font-size: 0.92rem;
}

.ai-header span {
  font-size: 0.72rem;
  color: #94a3b8;
}

.btn-close {
  border: none;
  background: rgba(255, 255, 255, 0.1);
  color: #ffffff;
  width: 28px;
  height: 28px;
  border-radius: 8px;
}

.ai-messages {
  padding: 14px;
  max-height: 270px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  background: rgba(7, 11, 20, 0.5);
}

.msg {
  padding: 9px 12px;
  border-radius: 10px;
  font-size: 0.84rem;
  max-width: 88%;
  white-space: pre-wrap;
}

.msg-ia {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  align-self: flex-start;
  color: var(--text);
}

.msg-loading {
  color: var(--text-muted);
  font-style: italic;
}

.msg-user {
  background: var(--primary-gradient);
  color: #ffffff;
  align-self: flex-end;
}

.ai-suggestions {
  display: flex;
  gap: 6px;
  padding: 8px 12px 0;
  flex-wrap: wrap;
}

.chip {
  border: 1px solid var(--border);
  background: var(--surface-muted);
  color: var(--text-muted);
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 600;
  transition: all 0.15s ease;
}

.chip:hover {
  border-color: var(--primary);
  color: var(--text);
}

.ai-input-row {
  display: flex;
  gap: 8px;
  padding: 10px 12px 12px;
}
</style>
