<script setup>
import { computed, ref } from 'vue'
import { formatCurrency, formatDate, formatEnumLabel } from '../utils/formatters'

const props = defineProps({
  funcionarios: { type: Array, required: true },
  vendas: { type: Array, required: true },
})

const emit = defineEmits(['add-employee', 'toggle-employee'])

const mostrarDesligados = ref(true)
const modalAberto = ref(false)
const novoFunc = ref({
  nome: '',
  email: '',
  funcao: 'VENDEDOR',
  dt_admissao: new Date().toISOString().slice(0, 10),
})

const listaFiltrada = computed(() =>
  props.funcionarios
    .filter((f) => (mostrarDesligados.value ? true : f.is_actived === 's'))
    .map((f) => {
      const vendasFunc = props.vendas.filter((v) => v.funcionarios_id === f.id)
      const totalValor = vendasFunc.reduce((acc, v) => acc + Number(v.valor_total), 0)
      return {
        ...f,
        qtdVendas: vendasFunc.length,
        totalVendido: totalValor,
      }
    })
)

function salvarFuncionario() {
  if (!novoFunc.value.nome.trim()) return
  emit('add-employee', {
    ...novoFunc.value,
    dt_admissao: `${novoFunc.value.dt_admissao}T09:00:00`,
  })
  modalAberto.value = false
  novoFunc.value = {
    nome: '',
    email: '',
    funcao: 'VENDEDOR',
    dt_admissao: new Date().toISOString().slice(0, 10),
  }
}
</script>

<template>
  <div class="team-tab">
    <div class="card toolbar">
      <div>
        <h3>Equipe da Concessionária</h3>
        <p class="sub">Gerentes e vendedores ativos ou desligados (histórico preservado)</p>
      </div>
      <div class="toolbar-actions">
        <label class="checkbox-inline">
          <input v-model="mostrarDesligados" type="checkbox" />
          Mostrar desligados
        </label>
        <button class="btn btn-primary" @click="modalAberto = true">+ Novo Funcionário</button>
      </div>
    </div>

    <div class="card table-wrapper">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nome</th>
            <th>Função</th>
            <th>Admissão</th>
            <th>Demissão</th>
            <th>Vendas</th>
            <th>Volume Vendido</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="f in listaFiltrada" :key="f.id" :class="{ inactive: f.is_actived === 'n' }">
            <td>#{{ f.id }}</td>
            <td>
              <strong>{{ f.nome }}</strong>
              <span v-if="f.email" class="email-sub">{{ f.email }}</span>
            </td>
            <td>
              <span class="badge" :class="f.funcao === 'GERENTE' ? 'badge-info' : 'badge-neutral'">
                {{ formatEnumLabel(f.funcao) }}
              </span>
            </td>
            <td>{{ formatDate(f.dt_admissao) }}</td>
            <td>{{ formatDate(f.dt_demissao) }}</td>
            <td><strong>{{ f.qtdVendas }}</strong></td>
            <td>{{ formatCurrency(f.totalVendido) }}</td>
            <td>
              <span class="badge" :class="f.is_actived === 's' ? 'badge-success' : 'badge-danger'">
                {{ f.is_actived === 's' ? 'Ativo' : 'Desligado' }}
              </span>
            </td>
            <td>
              <button class="btn btn-danger-outline btn-sm" @click="emit('toggle-employee', f)">
                {{ f.is_actived === 's' ? 'Desligar' : 'Reativar' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal Novo Funcionário -->
    <div v-if="modalAberto" class="modal-backdrop" @click.self="modalAberto = false">
      <div class="modal">
        <div class="modal-header">
          <h3>Cadastrar Funcionário</h3>
          <button class="btn btn-secondary btn-sm" @click="modalAberto = false">✕</button>
        </div>
        <form @submit.prevent="salvarFuncionario">
          <div class="modal-body">
            <div class="form-grid">
              <div class="form-field">
                <label>Nome Completo *</label>
                <input v-model="novoFunc.nome" class="input" maxlength="50" required />
              </div>
              <div class="form-field">
                <label>E-mail (para acesso)</label>
                <input v-model="novoFunc.email" type="email" class="input" placeholder="nome@concessionaria.com.br" />
              </div>
              <div class="form-field">
                <label>Função</label>
                <select v-model="novoFunc.funcao" class="select">
                  <option value="VENDEDOR">Vendedor</option>
                  <option value="GERENTE">Gerente</option>
                </select>
              </div>
              <div class="form-field">
                <label>Data de Admissão</label>
                <input v-model="novoFunc.dt_admissao" type="date" class="input" required />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" @click="modalAberto = false">Cancelar</button>
            <button type="submit" class="btn btn-primary">Salvar Funcionário</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.team-tab {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.toolbar {
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.sub {
  font-size: 0.82rem;
  color: var(--text-muted);
}

.toolbar-actions {
  display: flex;
  align-items: center;
  gap: 14px;
}

.checkbox-inline {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.85rem;
  color: var(--text-muted);
}

.email-sub {
  display: block;
  font-size: 0.78rem;
  color: var(--text-muted);
}

.inactive {
  opacity: 0.6;
}
</style>
