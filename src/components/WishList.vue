<script setup lang="ts">
import { ref } from 'vue'
import { useAppStore } from '../stores/app'
import ProgressRing from './ProgressRing.vue'

const store = useAppStore()
const newWish = ref('')
const newTargetAge = ref<number | undefined>(undefined)

function addWish() {
  if (!newWish.value.trim()) return
  store.addWish(newWish.value.trim(), newTargetAge.value)
  newWish.value = ''
  newTargetAge.value = undefined
}

function isUrgent(targetAge?: number): boolean {
  if (!targetAge || !store.birthdate) return false
  const birth = new Date(store.birthdate)
  const now = new Date()
  const currentAge = Math.floor((now.getTime() - birth.getTime()) / (365.25 * 24 * 60 * 60 * 1000))
  return targetAge - currentAge < 1 && targetAge - currentAge > 0
}
</script>

<template>
  <div class="wishlist-container">
    <ProgressRing
      :progress="store.progressPercent"
      :completed="store.completedCount"
      :total="store.totalCount"
    />
    
    <div class="add-wish">
      <input
        v-model="newWish"
        type="text"
        placeholder="新增願望..."
        class="wish-input"
        @keyup.enter="addWish"
      />
      <input
        v-model.number="newTargetAge"
        type="number"
        placeholder="目標年齡"
        class="target-input"
        min="1"
        max="100"
      />
      <button class="add-btn" @click="addWish">+</button>
    </div>
    
    <ul class="wish-list">
      <li
        v-for="wish in store.wishes"
        :key="wish.id"
        :class="['wish-item', { completed: wish.completed, urgent: isUrgent(wish.targetAge) }]"
      >
        <label class="wish-label">
          <input
            type="checkbox"
            :checked="wish.completed"
            @change="store.toggleWish(wish.id)"
          />
          <span class="wish-content">{{ wish.content }}</span>
          <span v-if="wish.targetAge" class="wish-target">
            {{ wish.targetAge }}歲前
          </span>
        </label>
        <button class="delete-btn" @click="store.deleteWish(wish.id)">×</button>
      </li>
    </ul>
    
    <div v-if="store.wishes.length === 0" class="empty-state">
      还没有任何願望，寫下第一個吧！
    </div>
  </div>
</template>

<style scoped>
.wishlist-container {
  max-width: 500px;
  margin: 0 auto;
  padding: 1rem;
}

.add-wish {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.wish-input {
  flex: 1;
  background: var(--bg-card);
  border: 1px solid var(--text-secondary);
  color: var(--text-primary);
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 1rem;
}

.wish-input::placeholder {
  color: var(--text-secondary);
}

.target-input {
  width: 80px;
  background: var(--bg-card);
  border: 1px solid var(--text-secondary);
  color: var(--text-primary);
  padding: 0.75rem;
  border-radius: 8px;
  font-size: 1rem;
}

.add-btn {
  background: var(--neon-primary);
  border: none;
  color: var(--bg-primary);
  width: 48px;
  height: 48px;
  border-radius: 8px;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.add-btn:hover {
  opacity: 0.9;
  transform: scale(1.05);
}

.wish-list {
  list-style: none;
}

.wish-item {
  display: flex;
  align-items: center;
  background: var(--bg-card);
  border-radius: 8px;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  transition: all var(--transition-fast);
}

.wish-item.urgent {
  border-left: 3px solid var(--neon-warning);
}

.wish-item.completed {
  opacity: 0.6;
}

.wish-item.completed .wish-content {
  text-decoration: line-through;
}

.wish-label {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.75rem;
  cursor: pointer;
}

.wish-label input[type="checkbox"] {
  width: 20px;
  height: 20px;
  accent-color: var(--neon-purple);
}

.wish-content {
  flex: 1;
}

.wish-target {
  font-size: 0.75rem;
  color: var(--neon-warning);
  background: rgba(255, 0, 110, 0.1);
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
}

.delete-btn {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-size: 1.25rem;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  opacity: 0;
  transition: all var(--transition-fast);
}

.wish-item:hover .delete-btn {
  opacity: 1;
}

.delete-btn:hover {
  color: var(--neon-warning);
}

.empty-state {
  text-align: center;
  color: var(--text-secondary);
  padding: 2rem;
}
</style>
