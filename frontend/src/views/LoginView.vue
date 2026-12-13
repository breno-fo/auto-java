<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/authStore'
import { IS_MOCK_MODE } from '../services/api'

const router = useRouter()
const auth = useAuthStore()

const usuario = ref('')
const senha = ref('')

// Atalhos apenas para facilitar testes durante o desenvolvimento
function preencherExemplo(login) {
  usuario.value = login
  senha.value = '1234'
  auth.erro = ''
}

async function entrar() {
  const sucesso = await auth.entrar({
    usuario: usuario.value,
    senha: senha.value,
  })

  if (sucesso) {
    // Redireciona automaticamente conforme o cargo retornado pelo serviço
    router.push(auth.rotaInicial)
  }
}
</script>

<template>
  <div class="login-page">
    <div class="login-card card">
      <div class="login-brand">
        <div class="brand-logo">GC</div>
        <div>
          <h1>Gerenciamento de Concessionária</h1>
          <p>Sistema de Gestão de Veículos, Clientes e Vendas</p>
        </div>
      </div>

      <!-- Exibido apenas em modo mock (sem backend real) por segurança -->
      <div v-if="IS_MOCK_MODE" class="demo-banner">
        <strong>Contas de teste (alinhadas ao MySQL):</strong>
        <span>O sistema identifica automaticamente se você é Gerente ou Vendedor.</span>
        <div class="demo-pills">
          <button
            type="button"
            class="pill"
            @click="preencherExemplo('gerente')"
          >
            Gerente (gerente / 1234)
          </button>
          <button
            type="button"
            class="pill"
            @click="preencherExemplo('vendedor')"
          >
            Vendedor (vendedor / 1234)
          </button>
        </div>
      </div>

      <form @submit.prevent="entrar" class="login-form">
        <div class="form-field">
          <label for="usuario">Usuário ou e-mail</label>
          <input
            id="usuario"
            v-model="usuario"
            type="text"
            class="input"
            autocomplete="username"
            placeholder="Ex.: gerente ou vendedor"
            required
          />
        </div>

        <div class="form-field">
          <label for="senha">Senha</label>
          <input
            id="senha"
            v-model="senha"
            type="password"
            class="input"
            autocomplete="current-password"
            placeholder="••••••"
            required
          />
        </div>

        <p v-if="auth.erro" class="login-error" role="alert">{{ auth.erro }}</p>

        <button
          type="submit"
          class="btn btn-primary btn-full"
          :disabled="auth.carregando"
        >
          {{ auth.carregando ? 'Verificando...' : 'Entrar no Sistema' }}
        </button>
      </form>

      <div class="login-footer">
        <span>Acesso restrito a funcionários autorizados da concessionária</span>
        <button
          type="button"
          class="btn-link-vitrine"
          @click="router.push({ name: 'vitrine' })"
        >
          Ver Vitrine Pública (Clientes) →
        </button>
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
  position: relative;
  overflow: hidden;
  background:
    radial-gradient(circle at 20% 20%, rgba(59, 130, 246, 0.25), transparent 40%),
    radial-gradient(circle at 80% 80%, rgba(6, 182, 212, 0.2), transparent 42%),
    #060913;
}

.login-card {
  width: 100%;
  max-width: 440px;
  padding: 34px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: rgba(15, 22, 36, 0.82);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(148, 163, 184, 0.18);
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.6), 0 0 40px rgba(59, 130, 246, 0.08);
  animation: cardFloatIn 0.45s cubic-bezier(0.22, 1, 0.36, 1);
}

@keyframes cardFloatIn {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.login-brand {
  display: flex;
  align-items: center;
  gap: 14px;
}

.brand-logo {
  width: 50px;
  height: 50px;
  border-radius: 14px;
  background: var(--primary-gradient);
  color: #ffffff;
  font-weight: 800;
  font-size: 1.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--glow-primary);
}

.login-brand h1 {
  font-size: 1.45rem;
  line-height: 1.2;
  letter-spacing: -0.02em;
}

.login-brand p {
  font-size: 0.86rem;
  color: var(--text-muted);
}

.demo-banner {
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.28);
  border-radius: 12px;
  padding: 13px;
  font-size: 0.82rem;
  color: #bfdbfe;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.demo-pills {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-top: 4px;
}

.pill {
  border: 1px solid rgba(96, 165, 250, 0.35);
  background: rgba(15, 23, 42, 0.8);
  color: #93c5fd;
  padding: 6px 11px;
  border-radius: 999px;
  font-size: 0.78rem;
  font-weight: 600;
  transition: all 0.2s ease;
}

.pill:hover {
  background: var(--primary-gradient);
  color: #ffffff;
  border-color: transparent;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.btn-full {
  width: 100%;
  padding: 12px;
  font-size: 0.95rem;
}

.btn-full:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.login-error {
  color: var(--danger);
  background: var(--danger-soft);
  border: 1px solid rgba(248, 113, 113, 0.3);
  padding: 9px 12px;
  border-radius: 8px;
  font-size: 0.84rem;
  font-weight: 600;
}

.login-footer {
  text-align: center;
  font-size: 0.78rem;
  color: var(--text-muted);
  border-top: 1px solid var(--border);
  padding-top: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.btn-link-vitrine {
  background: transparent;
  border: none;
  color: #60a5fa;
  font-size: 0.84rem;
  font-weight: 600;
}

.btn-link-vitrine:hover {
  text-decoration: underline;
}
</style>
