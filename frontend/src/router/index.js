import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '../stores/authStore'

import LoginView from '../views/LoginView.vue'
import VitrinePublicaView from '../views/VitrinePublicaView.vue'
import GerenteDashboardView from '../views/GerenteDashboardView.vue'
import VendedorDashboardView from '../views/VendedorDashboardView.vue'

const routes = [
  {
    path: '/',
    redirect: '/vitrine',
  },
  {
    path: '/vitrine',
    name: 'vitrine',
    component: VitrinePublicaView,
  },
  {
    path: '/login',
    name: 'login',
    component: LoginView,
    meta: { guestOnly: true },
  },
  {
    path: '/gerente',
    name: 'gerente',
    component: GerenteDashboardView,
    meta: { requiresAuth: true, role: 'gerente' },
  },
  {
    path: '/vendedor',
    name: 'vendedor',
    component: VendedorDashboardView,
    meta: { requiresAuth: true, role: 'vendedor' },
  },
  {
    // Qualquer URL desconhecida volta para a rota inicial segura
    path: '/:pathMatch(.*)*',
    redirect: '/login',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

/**
 * Portaria de Segurança (Navigation Guard).
 *
 * Roda automaticamente ANTES de toda mudança de página:
 * 1. Bloqueia acesso sem login em rotas protegidas.
 * 2. Impede que um vendedor acesse /gerente (e vice-versa).
 * 3. Se já estiver logado e tentar abrir /login, manda direto pro painel correto.
 */
router.beforeEach((to) => {
  const auth = useAuthStore()

  // Rota exige login, mas usuário não está autenticado
  if (to.meta.requiresAuth && !auth.estaAutenticado) {
    return { name: 'login' }
  }

  // Usuário já logado tentando voltar para /login
  if (to.meta.guestOnly && auth.estaAutenticado) {
    return auth.rotaInicial
  }

  // Rota exige um cargo específico (RBAC no frontend)
  if (to.meta.role && auth.usuario?.funcao !== to.meta.role) {
    return auth.rotaInicial
  }

  return true
})

export default router
