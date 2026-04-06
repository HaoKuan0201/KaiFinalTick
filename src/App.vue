<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAppStore } from './stores/app'
import CountdownDisplay from './components/CountdownDisplay.vue'
import QuoteDisplay from './components/QuoteDisplay.vue'
import WishList from './components/WishList.vue'
import SettingsModal from './components/SettingsModal.vue'

const store = useAppStore()
const showSettings = ref(false)

onMounted(() => {
  store.loadFromStorage()
  if (!store.birthdate) {
    showSettings.value = true
  }
})
</script>

<template>
  <div class="app">
    <div class="particles"></div>
    
    <button class="settings-btn" @click="showSettings = true" title="設定">
      ⚙
    </button>
    
    <main>
      <header>
        <h1>Memento Tick</h1>
        <p class="subtitle">珍惜時間，把握當下</p>
      </header>
      
      <CountdownDisplay />
      <QuoteDisplay />
      
      <section class="wishes-section">
        <h2>願望清單</h2>
        <WishList />
      </section>
    </main>
    
    <SettingsModal v-if="showSettings" @close="showSettings = false" />
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

.particles {
  position: fixed;
  inset: 0;
  background: 
    radial-gradient(circle at 20% 80%, rgba(0, 245, 212, 0.05) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(124, 58, 237, 0.05) 0%, transparent 50%);
  pointer-events: none;
}

.particles::before,
.particles::after {
  content: '';
  position: absolute;
  width: 4px;
  height: 4px;
  background: var(--neon-primary);
  border-radius: 50%;
  box-shadow: 0 0 10px var(--neon-primary);
  animation: float 15s infinite;
  opacity: 0.3;
}

.particles::before {
  left: 20%;
  animation-delay: 0s;
}

.particles::after {
  right: 20%;
  animation-delay: 7s;
}

.settings-btn {
  position: fixed;
  top: 1rem;
  right: 1rem;
  background: var(--bg-card);
  border: 1px solid var(--text-secondary);
  color: var(--text-primary);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-size: 1.25rem;
  cursor: pointer;
  transition: all var(--transition-fast);
  z-index: 10;
}

.settings-btn:hover {
  border-color: var(--neon-primary);
  color: var(--neon-primary);
}

main {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
  position: relative;
  z-index: 1;
}

header {
  text-align: center;
  margin-bottom: 2rem;
}

h1 {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: var(--text-secondary);
}

.wishes-section {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid var(--bg-card);
}

.wishes-section h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: var(--text-secondary);
}
</style>
