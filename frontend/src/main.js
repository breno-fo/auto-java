import { createApp } from 'vue'
import { createPinia } from 'pinia'
import router from './router'
import './styles/main.css'
import App from './App.vue'

const app = createApp(App)

// Ordem importa: Pinia primeiro, pois o router.beforeEach usa useAuthStore()
app.use(createPinia())
app.use(router)

app.mount('#app')
