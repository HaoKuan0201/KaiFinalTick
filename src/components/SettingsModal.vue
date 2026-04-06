<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '../stores/app'

const store = useAppStore()
const birthdate = ref(store.birthdate || '1990-01-01')
const lifeExpectancy = ref(store.lifeExpectancy)

const emit = defineEmits<{
  (e: 'close'): void
}>()

function save() {
  store.init(birthdate.value, lifeExpectancy.value)
  emit('close')
}
</script>

<template>
  <div class="modal-overlay" @click.self="emit('close')">
    <div class="modal">
      <h2>設定</h2>
      
      <div class="form-group">
        <label>你的生日</label>
        <input v-model="birthdate" type="date" />
      </div>
      
      <div class="form-group">
        <label>預設壽命（歲）</label>
        <select v-model="lifeExpectancy">
          <option :value="60">60 歲</option>
          <option :value="65">65 歲</option>
          <option :value="70">70 歲</option>
          <option :value="75">75 歲</option>
          <option :value="80">80 歲</option>
        </select>
      </div>
      
      <button class="save-btn" @click="save">儲存</button>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.modal {
  background: var(--bg-secondary);
  border-radius: 16px;
  padding: 2rem;
  width: 90%;
  max-width: 400px;
}

.modal h2 {
  margin-bottom: 1.5rem;
  text-align: center;
}

.form-group {
  margin-bottom: 1.5rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.form-group input,
.form-group select {
  width: 100%;
  background: var(--bg-card);
  border: 1px solid var(--text-secondary);
  color: var(--text-primary);
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 1rem;
}

.save-btn {
  width: 100%;
  background: var(--neon-primary);
  border: none;
  color: var(--bg-primary);
  padding: 1rem;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.save-btn:hover {
  opacity: 0.9;
}
</style>
