<script setup>
import { nextTick, ref } from 'vue'
import { enviarPerguntaIa } from '../services/showroomApi'
import { formatCurrency } from '../utils/formatters'
import AiRobotIcon from './AiRobotIcon.vue'

const props = defineProps({
  veiculos: { type: Array, default: () => [] },
})

const aberto = ref(false)
const pergunta = ref('')
const carregando = ref(false)
const origemAtual = ref('Atendimento Inteligente 24h')
const listRef = ref(null)

const sugestoes = [
  'Quais motos estão disponíveis?',
  'Qual o veículo mais barato?',
  'Quais modelos 0 km vocês têm?',
]

const mensagens = ref([
  {
    autor: 'ia',
    texto:
      'Olá! Sou o Consultor Virtual da Horizonte Veículos. Pergunte sobre carros, motos ou utilitários disponíveis, valores ou compare modelos do nosso estoque real.',
  },
])

function scrollFim() {
  nextTick(() => {
    if (listRef.value) {
      listRef.value.scrollTop = listRef.value.scrollHeight
    }
  })
}

function respostaFallbackClient(txt) {
  const q = txt.toLowerCase().trim()
  const lista = props.veiculos
  if (!lista.length) {
    return 'Olá! No momento estamos atualizando nosso estoque. Fale com a equipe pelo WhatsApp para atendimento imediato!'
  }
  if (/^(oi+|ol[aá]+|bom dia|boa tarde|boa noite|e\s*a[ií]|eae|tudo bem|td bem)[!?.\\s]*$/i.test(q)) {
    return `Olá! Seja bem-vindo à Horizonte Veículos. Hoje temos ${lista.length} veículos disponíveis entre carros, motos e utilitários.\n\nPergunte sobre modelos 0 km, menor preço ou alguma marca como Honda, Toyota ou Volkswagen!`
  }
  const encontrados = lista.filter((v) => {
    const marca = String(v.marca || '').toLowerCase()
    const modelo = String(v.modelo || '').toLowerCase()
    return (
      (marca && q.includes(marca)) ||
      (modelo && q.includes(modelo)) ||
      q.includes(String(v.ano || '')) ||
      modelo.split(/\s+/).some((tok) => tok.length >= 3 && q.includes(tok))
    )
  })
  if (encontrados.length) {
    return `Encontrei no estoque: ${encontrados
      .slice(0, 4)
      .map((v) => `${v.modelo} (${v.ano} - ${formatCurrency(v.valor)})`)
      .join(', ')}.`
  }
  const querSeminovo = q.includes('seminov') || q.includes('usado')
  const querNovo = !querSeminovo && (q.includes('0 km') || q.includes('0km') || q.includes('zero') || /\bnovo\b/.test(q))
  let catAlvo = null
  if (q.includes('moto')) catAlvo = 'MOTO'
  else if (q.includes('utilit') || q.includes('picape') || q.includes('4x4') || q.includes('diesel')) catAlvo = 'UTILITARIO'
  else if (q.includes('carro') || q.includes('sedan') || q.includes('hatch')) catAlvo = 'CARRO'

  if (catAlvo || querNovo || querSeminovo) {
    const filtrados = lista.filter((v) => {
      if (catAlvo && v.categoria !== catAlvo) return false
      if (querNovo && v.condicao !== 'NOVO') return false
      if (querSeminovo && v.condicao === 'NOVO') return false
      return true
    })
    const rotuloCat =
      catAlvo === 'MOTO' ? 'moto(s)' : catAlvo === 'UTILITARIO' ? 'utilitário(s)' : catAlvo === 'CARRO' ? 'carro(s)' : 'modelo(s)'
    const rotuloCond = querNovo ? ' 0 km' : querSeminovo ? ' seminovo(s)' : ''
    return filtrados.length
      ? `Temos ${filtrados.length} ${rotuloCat}${rotuloCond} disponíveis: ${filtrados
          .slice(0, 4)
          .map((v) => `${v.modelo} (${v.ano} - ${formatCurrency(v.valor)})`)
          .join(', ')}.`
      : `No momento não há ${rotuloCat}${rotuloCond} disponíveis.`
  }
  if (q.includes('barat') || q.includes('menor') || q.includes('acess') || q.includes('preço') || q.includes('preco')) {
    const ord = [...lista].sort((a, b) => a.valor - b.valor)
    const top = ord[0]
    return top
      ? `A opção mais acessível hoje é ${top.modelo} (${top.ano}) por ${formatCurrency(top.valor)}.`
      : 'Sem veículos disponíveis no momento.'
  }
  return `Sou o Consultor da Horizonte Veículos e ajudo você a consultar nossos ${lista.length} veículos em estoque.\n\nExperimente perguntar: "Qual o valor do ${lista[0].modelo}?" ou "Quais carros e motos 0 km vocês têm?".`
}

async function enviar(textoDireto = '') {
  const txt = (textoDireto || pergunta.value).trim()
  if (!txt || carregando.value) return

  mensagens.value.push({ autor: 'user', texto: txt })
  pergunta.value = ''
  carregando.value = true
  scrollFim()

  try {
    const res = await enviarPerguntaIa(txt)
    if (res.origem === 'google_ai_studio') {
      origemAtual.value = 'Consultor IA · Online'
    } else {
      origemAtual.value = 'Estoque em tempo real'
    }
    mensagens.value.push({ autor: 'ia', texto: res.resposta })
  } catch {
    origemAtual.value = 'Modo demonstração local'
    mensagens.value.push({ autor: 'ia', texto: respostaFallbackClient(txt) })
  } finally {
    carregando.value = false
    scrollFim()
  }
}

function abrirComPergunta(texto = '') {
  aberto.value = true
  if (texto) {
    enviar(texto)
  } else {
    scrollFim()
  }
}

defineExpose({ abrirComPergunta })
</script>

<template>
  <div class="chat-shell">
    <Transition name="chat-pop">
      <div v-if="aberto" class="chat-drawer">
        <div class="chat-header">
          <div class="header-id">
            <div class="ai-avatar">
              <AiRobotIcon :size="24" />
            </div>
            <div>
              <strong>Consultor Horizonte · IA</strong>
              <span>{{ origemAtual }}</span>
            </div>
          </div>
          <button type="button" class="icon-close" @click="aberto = false" aria-label="Fechar">✕</button>
        </div>

        <div ref="listRef" class="chat-messages">
          <div
            v-for="(m, idx) in mensagens"
            :key="idx"
            class="bubble"
            :class="m.autor === 'user' ? 'user' : 'ia'"
          >
            {{ m.texto }}
          </div>
          <div v-if="carregando" class="bubble ia typing">
            <span></span><span></span><span></span>
          </div>
        </div>

        <div class="chat-chips">
          <button
            v-for="s in sugestoes"
            :key="s"
            type="button"
            class="chip"
            @click="enviar(s)"
            :disabled="carregando"
          >
            {{ s }}
          </button>
        </div>

        <form class="chat-input" @submit.prevent="enviar()">
          <input
            v-model="pergunta"
            type="text"
            placeholder="Pergunte sobre qualquer modelo..."
            :disabled="carregando"
          />
          <button type="submit" class="send-btn" :disabled="carregando">Enviar</button>
        </form>
      </div>
    </Transition>

    <button type="button" class="chat-fab" @click="aberto = !aberto">
      <AiRobotIcon :size="22" />
      <span>{{ aberto ? 'Fechar Consultor' : 'Consultor IA' }}</span>
    </button>
  </div>
</template>

<style scoped>
.chat-shell {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 80;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 12px;
}

.chat-fab {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding: 13px 22px;
  border-radius: 999px;
  border: 1px solid rgba(251, 191, 36, 0.55);
  background: linear-gradient(135deg, #0f2744 0%, #1c3d66 100%);
  color: #ffffff;
  font-weight: 700;
  font-size: 0.9rem;
  box-shadow: 0 12px 28px rgba(7, 17, 32, 0.42);
  transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
}

.chat-fab:hover {
  transform: translateY(-3px);
  border-color: #fbbf24;
  box-shadow: 0 18px 36px rgba(7, 17, 32, 0.52);
}

.fab-spark {
  color: var(--brand-sun);
}

.chat-drawer {
  width: 390px;
  max-width: calc(100vw - 32px);
  border-radius: 22px;
  overflow: hidden;
  background: var(--bg-elevated);
  border: 1px solid var(--border-strong);
  backdrop-filter: blur(22px);
  box-shadow: 0 28px 64px rgba(15, 23, 42, 0.28);
  display: flex;
  flex-direction: column;
}

.chat-header {
  padding: 15px 18px;
  background: var(--brand-navy);
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-id {
  display: flex;
  align-items: center;
  gap: 10px;
}

.ai-avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: rgba(15, 39, 68, 0.85);
  border: 1px solid rgba(56, 189, 248, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-id strong {
  display: block;
  font-size: 0.92rem;
}

.header-id span {
  font-size: 0.72rem;
  color: #fcd34d;
}

.icon-close {
  width: 30px;
  height: 30px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
}

.chat-messages {
  padding: 16px;
  height: 310px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
  background: var(--bg);
}

.bubble {
  max-width: 86%;
  padding: 10px 14px;
  border-radius: 14px;
  font-size: 0.85rem;
  line-height: 1.45;
  white-space: pre-wrap;
}

.bubble.ia {
  align-self: flex-start;
  background: var(--bg-surface);
  border: 1px solid var(--border);
  color: var(--text);
  border-bottom-left-radius: 4px;
  box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
}

.bubble.user {
  align-self: flex-end;
  background: var(--gradient-accent);
  color: #ffffff;
  border-bottom-right-radius: 4px;
}

.typing {
  display: inline-flex;
  gap: 5px;
  padding: 12px 16px;
}

.typing span {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  animation: bounceDot 1s infinite ease-in-out;
}

.typing span:nth-child(2) {
  animation-delay: 0.15s;
}
.typing span:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes bounceDot {
  0%,
  80%,
  100% {
    transform: translateY(0);
    opacity: 0.35;
  }
  40% {
    transform: translateY(-5px);
    opacity: 1;
  }
}

.chat-chips {
  display: flex;
  gap: 6px;
  padding: 10px 14px;
  flex-wrap: wrap;
  background: var(--bg-surface);
  border-top: 1px solid var(--border);
}

.chip {
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text-secondary);
  font-size: 0.72rem;
  font-weight: 600;
  transition: all 0.16s ease;
}

.chip:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.chat-input {
  display: flex;
  gap: 8px;
  padding: 12px 14px;
  border-top: 1px solid var(--border);
  background: var(--bg-surface);
}

.chat-input input {
  flex: 1;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 999px;
  padding: 9px 14px;
  color: var(--text);
  font-size: 0.85rem;
  outline: none;
}

.chat-input input:focus {
  border-color: var(--accent);
  background: var(--bg-elevated);
}

.send-btn {
  padding: 9px 16px;
  border-radius: 999px;
  border: none;
  background: var(--gradient-accent);
  color: #ffffff;
  font-size: 0.82rem;
  font-weight: 700;
}

@media (max-width: 560px) {
  .chat-shell {
    right: 14px;
    bottom: 14px;
  }
  .chat-fab {
    padding: 10px 15px;
    font-size: 0.8rem;
  }
}

.chat-pop-enter-active,
.chat-pop-leave-active {
  transition: opacity 0.24s ease, transform 0.26s cubic-bezier(0.22, 1, 0.36, 1);
}
.chat-pop-enter-from,
.chat-pop-leave-to {
  opacity: 0;
  transform: translateY(16px) scale(0.95);
}
</style>
