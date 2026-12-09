<script setup>
import { RouterView } from 'vue-router'
import ToastContainer from './components/ToastContainer.vue'
</script>

<template>
  <!--
    App.vue é o ponto de entrada visual.
    Quem decide qual página exibir (/login, /gerente ou /vendedor)
    é o Vue Router + Navigation Guard em src/router/index.js.
  -->
  <RouterView />
  <ToastContainer />
</template>
