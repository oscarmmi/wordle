import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

function applyEmbedMode(): void {
  const framed = window.self !== window.top
  const requested = new URLSearchParams(window.location.search).has('embed')
  if (framed || requested) {
    document.documentElement.classList.add('embed')
  }
}

applyEmbedMode()
createApp(App).mount('#app')
