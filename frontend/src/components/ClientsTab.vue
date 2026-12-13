<script setup>
import { computed, ref } from 'vue'
import {
  formatCurrency,
  formatDate,
  formatDateTime,
  formatEnumLabel,
  formatPhone,
  statusBadgeClass,
  whatsappLink,
} from '../utils/formatters'
import {
  aplicarMascaraCpf,
  aplicarMascaraTelefone,
  validarCliente,
} from '../utils/validators'

const props = defineProps({
  clientes: { type: Array, required: true },
  historico: { type: Array, required: true },
  vendas: { type: Array, required: true },
  veiculos: { type: Array, required: true },
  funcionarios: { type: Array, required: true },
})

const emit = defineEmits(['add-client', 'add-attendance'])

const busca = ref('')
const filtroSituacao = ref('TODAS')
const clienteSelecionadoId = ref(props.clientes[0]?.id || null)
const novaNota = ref('')
const modalClienteAberto = ref(false)
const erroCliente = ref('')

const novoCliente = ref({
  nome: '',
  cpf: '',
  numero: '',
  email: '',
  endereco: '',
  situacao: 'INTERESSADO',
  descricao: '',
})

const clientesFiltrados = computed(() => {
  const termo = busca.value.trim().toLowerCase()
  return props.clientes.filter((c) => {
    if (filtroSituacao.value !== 'TODAS' && c.situacao !== filtroSituacao.value) return false
    if (termo) {
      return (
        c.nome.toLowerCase().includes(termo) ||
        c.cpf.toLowerCase().includes(termo) ||
        c.email.toLowerCase().includes(termo) ||
        c.numero.includes(termo)
      )
    }
    return true
  })
})

const clienteSelecionado = computed(
  () => props.clientes.find((c) => c.id === clienteSelecionadoId.value) || null
)

const timelineCliente = computed(() => {
  if (!clienteSelecionado.value) return []
  return props.historico
    .filter((h) => h.cliente_id === clienteSelecionado.value.id)
    .sort((a, b) => new Date(b.dt_atend) - new Date(a.dt_atend))
    .map((h) => {
      const func = props.funcionarios.find((f) => f.id === h.funcionarios_id)
      return {
        ...h,
        funcionarioNome: func ? `${func.nome} (${formatEnumLabel(func.funcao)})` : 'Funcionário',
      }
    })
})

const comprasCliente = computed(() => {
  if (!clienteSelecionado.value) return []
  return props.vendas
    .filter((v) => v.cliente_id === clienteSelecionado.value.id)
    .map((v) => {
      const car = props.veiculos.find((veic) => veic.id === v.veiculos_id)
      return {
        ...v,
        veiculoLabel: car ? `${car.modelo} (${car.ano})` : 'Veículo',
        chassi: car ? car.numero_de_serie : '—',
      }
    })
})

function registrarAtendimento() {
  if (!clienteSelecionado.value || !novaNota.value.trim()) return
  emit('add-attendance', {
    cliente_id: clienteSelecionado.value.id,
    nota: novaNota.value.trim(),
  })
  novaNota.value = ''
}

function abrirModalCliente() {
  erroCliente.value = ''
  novoCliente.value = {
    nome: '',
    cpf: '',
    numero: '',
    email: '',
    endereco: '',
    situacao: 'INTERESSADO',
    descricao: '',
  }
  modalClienteAberto.value = true
}

function aoDigitarCpf(event) {
  novoCliente.value.cpf = aplicarMascaraCpf(event.target.value)
}

function aoDigitarTelefone(event) {
  novoCliente.value.numero = aplicarMascaraTelefone(event.target.value)
}

function salvarCliente() {
  const erro = validarCliente(novoCliente.value, props.clientes)
  if (erro) {
    erroCliente.value = erro
    return
  }

  emit('add-client', {
    ...novoCliente.value,
    nome: novoCliente.value.nome.trim(),
    numero: novoCliente.value.numero.replace(/\D/g, ''),
  })
  erroCliente.value = ''
  modalClienteAberto.value = false
}

function mensagemWhatsapp(cliente) {
  return `Olá ${cliente.nome.split(' ')[0]}, tudo bem? Aqui é da equipe de Gerenciamento de Concessionária!`
}
</script>

<template>
  <div class="clients-layout">
    <!-- Coluna Esquerda: Lista de Clientes -->
    <div class="card clients-list-panel">
      <div class="list-header">
        <div class="list-top">
          <h3>Clientes ({{ clientesFiltrados.length }})</h3>
          <button class="btn btn-primary btn-sm" @click="abrirModalCliente">+ Novo</button>
        </div>

        <input
          v-model="busca"
          type="text"
          class="input"
          placeholder="Buscar nome, CPF ou telefone..."
        />

        <select v-model="filtroSituacao" class="select">
          <option value="TODAS">Todas as situações</option>
          <option value="INTERESSADO">Interessado</option>
          <option value="EM_ATENDIMENTO">Em atendimento</option>
          <option value="COMPROU">Comprou</option>
          <option value="INATIVO">Inativo</option>
        </select>
      </div>

      <div class="clients-scroll">
        <button
          v-for="c in clientesFiltrados"
          :key="c.id"
          class="client-item"
          :class="{ active: clienteSelecionadoId === c.id }"
          @click="clienteSelecionadoId = c.id"
        >
          <div class="client-item-top">
            <strong>{{ c.nome }}</strong>
            <span class="badge" :class="statusBadgeClass(c.situacao)">
              {{ formatEnumLabel(c.situacao) }}
            </span>
          </div>
          <span class="client-item-sub">{{ formatPhone(c.numero) }} • {{ c.email }}</span>
        </button>

        <div v-if="clientesFiltrados.length === 0" class="empty-list">
          Nenhum cliente encontrado.
        </div>
      </div>
    </div>

    <!-- Coluna Direita: Ficha, Contato, Compras e Linha do Tempo -->
    <div v-if="clienteSelecionado" class="card client-detail-panel">
      <div class="detail-header">
        <div>
          <div class="detail-title-row">
            <h2>{{ clienteSelecionado.nome }}</h2>
            <span class="badge" :class="statusBadgeClass(clienteSelecionado.situacao)">
              {{ formatEnumLabel(clienteSelecionado.situacao) }}
            </span>
          </div>
          <p class="detail-sub">
            CPF: <span class="mono">{{ clienteSelecionado.cpf }}</span> • {{ clienteSelecionado.endereco }}
          </p>
        </div>

        <div class="contact-actions">
          <a
            :href="whatsappLink(clienteSelecionado.numero, mensagemWhatsapp(clienteSelecionado))"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-success btn-sm"
          >
            Chamar no WhatsApp
          </a>
          <a
            :href="`mailto:${clienteSelecionado.email}?subject=Contato%20Concession%C3%A1ria%20Auto%20Java`"
            class="btn btn-secondary btn-sm"
          >
            Enviar E-mail
          </a>
        </div>
      </div>

      <div class="detail-grid">
        <div class="info-box">
          <span class="info-label">Telefone / WhatsApp</span>
          <strong>{{ formatPhone(clienteSelecionado.numero) }}</strong>
        </div>
        <div class="info-box">
          <span class="info-label">E-mail</span>
          <strong>{{ clienteSelecionado.email }}</strong>
        </div>
        <div class="info-box full-span">
          <span class="info-label">Descrição / Perfil do Cliente</span>
          <p>{{ clienteSelecionado.descricao || 'Sem observações gerais cadastradas.' }}</p>
        </div>
      </div>

      <!-- Compras vinculadas -->
      <div class="detail-section">
        <h4>Veículos Comprados na Loja ({{ comprasCliente.length }})</h4>
        <div v-if="comprasCliente.length === 0" class="muted-empty">
          Nenhuma compra concluída até o momento.
        </div>
        <div v-else class="purchases-list">
          <div v-for="compra in comprasCliente" :key="compra.id" class="purchase-item">
            <div>
              <strong>{{ compra.veiculoLabel }}</strong>
              <span class="mono muted-block">Chassi: {{ compra.chassi }}</span>
            </div>
            <div class="purchase-right">
              <strong>{{ formatCurrency(compra.valor_total) }}</strong>
              <span>{{ formatDate(compra.dt_venda) }} • {{ formatEnumLabel(compra.forma_pagamento) }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Linha do Tempo (historico_atendimento) -->
      <div class="detail-section">
        <h4>Histórico de Atendimentos (Linha do Tempo)</h4>
        <form @submit.prevent="registrarAtendimento" class="attendance-form">
          <input
            v-model="novaNota"
            type="text"
            class="input"
            placeholder="Registrar novo contato/atendimento sem apagar os anteriores..."
          />
          <button type="submit" class="btn btn-primary btn-sm">Adicionar</button>
        </form>

        <div class="timeline">
          <div v-for="item in timelineCliente" :key="item.id" class="timeline-item">
            <div class="timeline-dot"></div>
            <div class="timeline-content">
              <div class="timeline-meta">
                <strong>{{ item.funcionarioNome }}</strong>
                <span>{{ formatDateTime(item.dt_atend) }}</span>
              </div>
              <p v-if="item.nota">{{ item.nota }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="card empty-detail">
      Selecione um cliente na lista ao lado para visualizar o histórico e entrar em contato.
    </div>

    <!-- Modal Novo Cliente -->
    <div v-if="modalClienteAberto" class="modal-backdrop" @click.self="modalClienteAberto = false">
      <div class="modal">
        <div class="modal-header">
          <h3>Cadastrar Novo Cliente</h3>
          <button class="btn btn-secondary btn-sm" @click="modalClienteAberto = false">✕</button>
        </div>
        <form @submit.prevent="salvarCliente">
          <div class="modal-body">
            <p v-if="erroCliente" class="client-form-error" role="alert">{{ erroCliente }}</p>
            <div class="form-grid">
              <div class="form-field">
                <label>Nome Completo *</label>
                <input v-model="novoCliente.nome" class="input" maxlength="50" required />
              </div>
              <div class="form-field">
                <label>CPF</label>
                <input
                  :value="novoCliente.cpf"
                  @input="aoDigitarCpf"
                  class="input"
                  maxlength="14"
                  placeholder="000.000.000-00"
                />
              </div>
              <div class="form-field">
                <label>Telefone / WhatsApp *</label>
                <input
                  :value="novoCliente.numero"
                  @input="aoDigitarTelefone"
                  class="input"
                  maxlength="15"
                  placeholder="(11) 99999-8888"
                  required
                />
              </div>
              <div class="form-field">
                <label>E-mail</label>
                <input v-model="novoCliente.email" type="email" class="input" maxlength="100" />
              </div>
              <div class="form-field">
                <label>Endereço</label>
                <input v-model="novoCliente.endereco" class="input" maxlength="45" />
              </div>
              <div class="form-field">
                <label>Situação</label>
                <select v-model="novoCliente.situacao" class="select">
                  <option value="INTERESSADO">Interessado</option>
                  <option value="EM_ATENDIMENTO">Em atendimento</option>
                  <option value="COMPROU">Comprou</option>
                </select>
              </div>
            </div>
            <div class="form-field">
              <label>Descrição / Interesse</label>
              <textarea v-model="novoCliente.descricao" class="textarea" rows="3" placeholder="Ex: Procura carro hatch até R$ 45.000..."></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="modalClienteAberto = false">Cancelar</button>
            <button type="submit" class="btn btn-primary">Salvar Cliente</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.client-form-error {
  background: var(--danger-soft);
  color: var(--danger);
  border: 1px solid rgba(248, 113, 113, 0.35);
  padding: 10px 12px;
  border-radius: 8px;
  font-size: 0.85rem;
  font-weight: 600;
}

.clients-layout {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 18px;
  align-items: start;
}

.clients-list-panel {
  overflow: hidden;
}

.list-header {
  padding: 16px;
  border-bottom: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.list-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.clients-scroll {
  max-height: 540px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.client-item {
  width: 100%;
  text-align: left;
  border: none;
  border-bottom: 1px solid var(--border);
  background: transparent;
  padding: 13px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  transition: background 0.12s ease;
}

.client-item:hover {
  background: var(--surface-muted);
}

.client-item.active {
  background: var(--primary-soft);
  border-left: 4px solid var(--primary);
}

.client-item-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.client-item-sub {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.client-detail-panel {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 14px;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--border);
  padding-bottom: 16px;
}

.detail-title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.detail-sub {
  font-size: 0.85rem;
  color: var(--text-muted);
  margin-top: 4px;
}

.contact-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.contact-actions a {
  text-decoration: none;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-box {
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.full-span {
  grid-column: 1 / -1;
}

.info-label {
  font-size: 0.75rem;
  text-transform: uppercase;
  color: var(--text-muted);
  font-weight: 700;
}

.detail-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-section h4 {
  font-size: 0.95rem;
}

.purchases-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.purchase-item {
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 12px 14px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.muted-block {
  display: block;
  color: var(--text-muted);
}

.purchase-right {
  text-align: right;
  display: flex;
  flex-direction: column;
  font-size: 0.82rem;
  color: var(--text-muted);
}

.purchase-right strong {
  color: var(--success);
  font-size: 0.95rem;
}

.attendance-form {
  display: flex;
  gap: 8px;
}

.timeline {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 4px;
  padding-left: 8px;
}

.timeline-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.timeline-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--primary);
  margin-top: 6px;
  flex-shrink: 0;
}

.timeline-content {
  flex: 1;
  background: var(--surface-muted);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 14px;
}

.timeline-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.8rem;
  margin-bottom: 4px;
}

.timeline-meta span {
  color: var(--text-muted);
}

.timeline-content p {
  font-size: 0.88rem;
}

.muted-empty,
.empty-list,
.empty-detail {
  color: var(--text-muted);
  font-size: 0.88rem;
  padding: 18px;
}

@media (max-width: 920px) {
  .clients-layout {
    grid-template-columns: 1fr;
  }
}
</style>
