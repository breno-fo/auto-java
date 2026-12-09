<script setup>
import { ref } from 'vue'

const emit = defineEmits(['login'])

const email = ref('gerente@autojava.com.br')
const senha = ref('123456')
const perfilSelecionado = ref('GERENTE')
const erro = ref('')

function preencherExemplo(perfil) {
  perfilSelecionado.value = perfil
  erro.value = ''
  if (perfil === 'GERENTE') {
    email.value = 'gerente@autojava.com.br'
    senha.value = '123456'
  } else {
    email.value = 'rafael.vendedor@autojava.com.br'
    senha.value = '123456'
  }
}

function entrar() {
  if (!email.value.trim() || !senha.value.trim()) {
    erro.value = 'Preencha e-mail e senha para continuar.'
    return
  }
  const isVendedor = email.value.toLowerCase().includes('vendedor') || perfilSelecionado.value === 'VENDEDOR'
  emit('login', {
    email: email.value.trim(),
    perfil: isVendedor ? 'VENDEDOR' : 'GERENTE',
  })
}
</script>

<template>
  <div class="login-page">
    <div class="login-card card">
      <div class="login-brand">
        <div class="brand-logo">AJ</div>
        <div>
          <h1>Auto Java</h1>
          <p>Sistema de Gestão para Concessionária</p>
        </div>
      </div>

      <div class="demo-banner">
        <strong>Modo Protótipo (Frontend):</strong> Escolha um perfil de exemplo para testar o fluxo de acesso.
        <div class="demo-pills">
          <button
            type="button"
            class="pill"
            :class="{ active: perfilSelecionado === 'GERENTE' }"
            @click="preencherExemplo('GERENTE')"
          >
            Gerente (Carlos Eduardo)
          </button>
          <button
            type="button"
            class="pill"
            :class="{ active: perfilSelecionado === 'VENDEDOR' }"
            @click="preencherExemplo('VENDEDOR')"
          >
            Vendedor (Rafael Souza)
          </button>
        </div>
      </div>

      <form @submit.prevent="entrar" class="login-form">
        <div class="form-field">
          <label>E-mail corporativo</label>
          <input v-model="email" type="email" class="input" placeholder="usuario@autojava.com.br" />
        </div>

        <div class="form-field">
          <label>Senha</label>
          <input v-model="senha" type="password" class="input" placeholder="••••••" />
        </div>

        <p v-if="erro" class="login-error">{{ erro }}</p>

        <button type="submit" class="btn btn-primary btn-full">
          Entrar no Sistema
        </button>
      </form>

      <div class="login-footer">
        <span>Escopo atual: <strong>Dashboard do Gerente</strong> (dados simulados do DER MySQL)</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%);
}

.login-card {
  width: 100%;
  max-width: 440px;
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-logo {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  background: var(--primary);
  color: #ffffff;
  font-weight: 800;
  font-size: 1.2rem;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-brand h1 {
  font-size: 1.4rem;
  line-height: 1.2;
}

.login-brand p {
  font-size: 0.86rem;
  color: var(--text-muted);
}

.demo-banner {
  background: var(--primary-soft);
  border: 1px solid #bfdbfe;
  border-radius: 10px;
  padding: 12px;
  font-size: 0.82rem;
  color: #1e3a8a;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.demo-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.pill {
  border: 1px solid #93c5fd;
  background: #ffffff;
  color: #1e40af;
  padding: 5px 10px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
}

.pill.active {
  background: var(--primary);
  color: #ffffff;
  border-color: var(--primary);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.btn-full {
  width: 100%;
  padding: 11px;
}

.login-error {
  color: var(--danger);
  font-size: 0.84rem;
  font-weight: 600;
}

.login-footer {
  text-align: center;
  font-size: 0.78rem;
  color: var(--text-muted);
  border-top: 1px solid var(--border);
  padding-top: 14px;
}
</style>
