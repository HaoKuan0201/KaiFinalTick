<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useAppStore } from '../stores/app'

const store = useAppStore()
let intervalId: number | null = null

onMounted(() => {
  store.refreshQuote()
  intervalId = window.setInterval(() => {
    store.refreshQuote()
  }, 30000)
})

onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})

function refresh() {
  store.refreshQuote()
}
</script>

<template>
  <div v-if="store.showQuotes" class="quote-container">
    <p class="quote-text">「{{ store.currentQuote.text }}」</p>
    <p v-if="store.currentQuote.author" class="quote-author">— {{ store.currentQuote.author }}</p>
    <button class="refresh-btn" @click="refresh" title="換一句">↻</button>
  </div>
</template>

<style scoped>
.quote-container {
  text-align: center;
  padding: 1.5rem;
  position: relative;
  max-width: 600px;
  margin: 0 auto;
}

.quote-text {
  font-size: 1rem;
  color: var(--text-secondary);
  font-style: italic;
  line-height: 1.6;
}

.quote-author {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin-top: 0.5rem;
  opacity: 0.7;
}

.refresh-btn {
  position: absolute;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: 1px solid var(--text-secondary);
  color: var(--text-secondary);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.refresh-btn:hover {
  border-color: var(--neon-primary);
  color: var(--neon-primary);
}
</style>
