<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import {
  PORTAL_INTERNO_URL,
  TELEFONE_EXIBICAO,
  TELEFONE_LOJA,
  whatsappLink,
} from '../utils/formatters'
import HorizonteLogo from './HorizonteLogo.vue'

defineProps({
  aoVivo: { type: Boolean, default: false },
  secaoAtiva: { type: String, default: 'topo' },
  temaEscuro: { type: Boolean, default: false },
})

const emit = defineEmits(['open-ai', 'toggle-theme'])

const scrolled = ref(false)
const scrollProgress = ref(0)
const menuAberto = ref(false)

function onScroll() {
  const y = window.scrollY
  scrolled.value = y > 24
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  scrollProgress.value = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
})
onUnmounted(() => window.removeEventListener('scroll', onScroll))
</script>

<template>
  <header class="navbar" :class="{ scrolled }">
    <!-- Barra de progresso de leitura/scroll no topo -->
    <div class="scroll-progress-track" aria-hidden="true">
      <div class="scroll-progress-bar" :style="{ width: `${scrollProgress}%` }"></div>
    </div>

    <div class="container nav-inner">
      <a href="#topo" class="brand" @click="menuAberto = false">
        <HorizonteLogo :size="42" />
        <div class="brand-text">
          <strong>Horizonte Veículos</strong>
          <span>Carros · Motos · Utilitários</span>
        </div>
      </a>

      <nav class="nav-links" :class="{ open: menuAberto }">
        <a href="#categorias" :class="{ active: secaoAtiva === 'categorias' }" @click="menuAberto = false">
          Categorias
        </a>
        <a href="#estoque" :class="{ active: secaoAtiva === 'estoque' }" @click="menuAberto = false">
          Estoque
        </a>
        <a href="#diferenciais" :class="{ active: secaoAtiva === 'diferenciais' }" @click="menuAberto = false">
          Experiência
        </a>
        <a href="#consultor-ia" :class="{ active: secaoAtiva === 'consultor-ia' }" @click="menuAberto = false">
          Consultor IA
        </a>
        <a href="#contato" :class="{ active: secaoAtiva === 'contato' }" @click="menuAberto = false">
          Visita
        </a>

        <div class="mobile-only-actions">
          <button type="button" class="btn btn-primary btn-sm" @click="menuAberto = false; emit('open-ai')">
            ✦ Perguntar à IA
          </button>
          <a :href="PORTAL_INTERNO_URL" class="btn btn-glass btn-sm">
            Área Corporativa ↗
          </a>
        </div>
      </nav>

      <div class="nav-actions">
        <!-- Botão Animado Sol ↔ Lua (na posição exata marcada entre Visita e o Telefone) -->
        <button
          type="button"
          class="theme-toggle"
          :class="{ dark: temaEscuro }"
          @click="emit('toggle-theme')"
          :aria-label="temaEscuro ? 'Mudar para tema claro (Dia)' : 'Mudar para tema escuro (Noite)'"
          :title="temaEscuro ? 'Modo Dia' : 'Modo Noite'"
        >
          <span class="toggle-icon-stage">
            <!-- Ícone Sol -->
            <svg class="icon-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none" />
              <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
            </svg>
            <!-- Ícone Lua -->
            <svg class="icon-moon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              <circle cx="17.5" cy="6.5" r="1.1" />
              <circle cx="20.2" cy="9.5" r="0.8" />
            </svg>
          </span>
        </button>

        <a :href="`tel:+55${TELEFONE_LOJA}`" class="phone-link" title="Ligar para a concessionária">
          <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14">
            <path
              d="M2 3.5A1.5 1.5 0 013.5 2h1.148a1.5 1.5 0 011.465 1.175l.716 3.223a1.5 1.5 0 01-1.052 1.767l-.933.267c-.41.117-.643.555-.48.95a11.542 11.542 0 006.254 6.254c.395.163.833-.07.95-.48l.267-.933a1.5 1.5 0 011.767-1.052l3.223.716A1.5 1.5 0 0118 15.352V16.5a1.5 1.5 0 01-1.5 1.5H15c-1.149 0-2.263-.15-3.326-.43A13.022 13.022 0 012.43 8.326 13.019 13.019 0 012 5V3.5z"
            />
          </svg>
          <span>{{ TELEFONE_EXIBICAO }}</span>
        </a>

        <a
          :href="whatsappLink('Olá! Gostaria de falar com um consultor da Horizonte Veículos.')"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-whatsapp btn-sm"
        >
          WhatsApp
        </a>

        <a
          :href="PORTAL_INTERNO_URL"
          class="portal-chip"
          title="Acesso exclusivo para Gerentes e Vendedores (porta 5173)"
        >
          Área Interna ↗
        </a>

        <button
          type="button"
          class="menu-toggle"
          @click="menuAberto = !menuAberto"
          aria-label="Abrir menu"
        >
          <span :class="{ open: menuAberto }"></span>
          <span :class="{ open: menuAberto }"></span>
        </button>
      </div>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 60;
  padding: 18px 0;
  transition: padding 0.3s cubic-bezier(0.22, 1, 0.36, 1),
    background 0.3s ease,
    border-color 0.3s ease,
    box-shadow 0.3s ease;
  border-bottom: 1px solid transparent;
}

.navbar.scrolled {
  padding: 11px 0;
  background: var(--bg-nav-scrolled);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-bottom-color: var(--border);
  box-shadow: 0 6px 24px rgba(15, 23, 42, 0.12);
}

.scroll-progress-track {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: rgba(15, 23, 42, 0.05);
}

.scroll-progress-bar {
  height: 100%;
  background: var(--gradient-horizon);
  transition: width 0.08s linear;
  border-radius: 0 4px 4px 0;
}

.nav-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.brand-mark {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: #0f172a;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #ffffff;
  box-shadow: 0 8px 18px rgba(15, 23, 42, 0.16);
}

.brand-mark svg {
  width: 22px;
  height: 22px;
}

.brand-text strong {
  display: block;
  font-size: 0.98rem;
  font-weight: 800;
  color: var(--text);
  line-height: 1.15;
}

.brand-text span {
  display: block;
  font-size: 0.72rem;
  color: var(--text-muted);
}

.nav-links {
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav-links a {
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--text-secondary);
  transition: color 0.18s ease;
  position: relative;
}

.nav-links a::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -6px;
  width: 0%;
  height: 2.5px;
  border-radius: 2px;
  background: var(--brand-amber);
  transition: width 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.nav-links a:hover,
.nav-links a.active {
  color: var(--accent);
}

.nav-links a:hover::after,
.nav-links a.active::after {
  width: 100%;
}

.nav-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.theme-toggle {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  background: var(--bg-glass-strong);
  color: #d97706;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: background 0.4s ease, border-color 0.4s ease, transform 0.25s ease, box-shadow 0.4s ease;
}

.theme-toggle:hover {
  transform: translateY(-1px) scale(1.05);
  border-color: var(--brand-amber);
  box-shadow: 0 6px 18px rgba(245, 158, 11, 0.24);
}

.theme-toggle.dark {
  background: rgba(30, 58, 95, 0.88);
  border-color: rgba(125, 211, 252, 0.4);
  color: #fde047;
  box-shadow: 0 0 18px rgba(56, 189, 248, 0.25);
}

.toggle-icon-stage {
  position: relative;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-sun,
.icon-moon {
  position: absolute;
  width: 19px;
  height: 19px;
  transition: transform 0.7s cubic-bezier(0.34, 1.45, 0.64, 1), opacity 0.45s ease;
}

.icon-sun {
  opacity: 1;
  transform: rotate(0deg) scale(1);
}

.theme-toggle.dark .icon-sun {
  opacity: 0;
  transform: rotate(180deg) scale(0.35);
}

.icon-moon {
  opacity: 0;
  transform: rotate(-180deg) scale(0.35);
  color: #bae6fd;
}

.theme-toggle.dark .icon-moon {
  opacity: 1;
  transform: rotate(0deg) scale(1);
}

.phone-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.81rem;
  font-weight: 600;
  color: var(--text-secondary);
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px solid var(--border);
  background: var(--bg-glass);
  transition: all 0.25s ease;
}

.phone-link:hover {
  border-color: var(--border-strong);
  color: var(--text);
  background: var(--bg-elevated);
}

.portal-chip {
  font-size: 0.78rem;
  font-weight: 600;
  color: var(--text-muted);
  padding: 7px 12px;
  border-radius: 999px;
  border: 1px dashed var(--border-strong);
  background: var(--bg-glass);
  transition: all 0.25s ease;
}

.portal-chip:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--accent-soft);
}

.menu-toggle,
.mobile-only-actions {
  display: none;
}

@media (max-width: 1080px) {
  .phone-link,
  .portal-chip {
    display: none;
  }
}

@media (max-width: 840px) {
  .menu-toggle {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 5px;
    width: 38px;
    height: 38px;
    border-radius: 10px;
    border: 1px solid var(--border-strong);
    background: var(--bg-glass-strong);
    padding: 0 9px;
    transition: background 0.3s ease, border-color 0.3s ease;
  }

  .menu-toggle span {
    display: block;
    height: 2px;
    width: 100%;
    background: var(--text);
    border-radius: 2px;
    transition: transform 0.22s ease, background 0.3s ease;
  }

  .menu-toggle span.open:first-child {
    transform: translateY(3.5px) rotate(45deg);
  }

  .menu-toggle span.open:last-child {
    transform: translateY(-3.5px) rotate(-45deg);
  }

  .nav-links {
    position: fixed;
    top: 72px;
    left: 16px;
    right: 16px;
    z-index: 65;
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
    padding: 20px;
    border-radius: 18px;
    background: var(--bg-elevated);
    border: 1px solid var(--border-strong);
    backdrop-filter: blur(22px);
    -webkit-backdrop-filter: blur(22px);
    box-shadow: var(--shadow-card);
    opacity: 0;
    pointer-events: none;
    transform: translateY(-10px);
    transition: all 0.24s ease;
  }

  .nav-links.open {
    opacity: 1;
    pointer-events: auto;
    transform: translateY(0);
  }

  .mobile-only-actions {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--border);
  }
}

@media (max-width: 560px) {
  .navbar {
    padding: 12px 0;
  }
  .nav-inner {
    gap: 10px;
  }
  .brand {
    gap: 8px;
    min-width: 0;
  }
  .brand-text strong {
    font-size: 0.9rem;
    white-space: nowrap;
  }
  .brand-text span {
    display: none;
  }
  .nav-actions {
    gap: 7px;
    flex-shrink: 0;
  }
  .nav-actions .btn-whatsapp {
    padding: 8px 12px;
    font-size: 0.78rem;
  }
  .theme-toggle,
  .menu-toggle {
    width: 36px;
    height: 36px;
  }
}
</style>
