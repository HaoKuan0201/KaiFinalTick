<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '../stores/app'
import { useCountdown } from '../composables/useCountdown'

const store = useAppStore()
const { remaining } = useCountdown()

const ages = [60, 65, 70, 75, 80]

const formattedTime = computed(() => {
  if (!remaining.value) return null
  const { years, months, days, hours, minutes, seconds } = remaining.value
  
  const pad = (n: number) => n.toString().padStart(2, '0')
  
  return {
    years: years.toString(),
    months: pad(months),
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds)
  }
})

function setLifeExpectancy(age: number) {
  store.lifeExpectancy = age
  store.saveToStorage()
}

function setDisplayMode(mode: 'all' | 'date' | 'time') {
  store.displayMode = mode
  store.saveToStorage()
}
</script>

<template>
  <div class="countdown-container">
    <div class="age-selector">
      <button
        v-for="age in ages"
        :key="age"
        :class="['age-btn', { active: store.lifeExpectancy === age }]"
        @click="setLifeExpectancy(age)"
      >
        {{ age }}
      </button>
    </div>
    
    <div v-if="formattedTime" class="countdown-display">
      <template v-if="store.displayMode === 'all' || store.displayMode === 'date'">
        <div class="time-block years">
          <span class="number">{{ formattedTime.years }}</span>
          <span class="label">年</span>
        </div>
        <div class="time-block months">
          <span class="number">{{ formattedTime.months }}</span>
          <span class="label">月</span>
        </div>
        <div class="time-block days">
          <span class="number">{{ formattedTime.days }}</span>
          <span class="label">天</span>
        </div>
      </template>
      
      <template v-if="store.displayMode === 'all'">
        <span class="separator">:</span>
      </template>
      
      <template v-if="store.displayMode === 'all' || store.displayMode === 'time'">
        <div class="time-block hours">
          <span class="number">{{ formattedTime.hours }}</span>
          <span class="label">時</span>
        </div>
        <span class="separator">:</span>
        <div class="time-block minutes">
          <span class="number">{{ formattedTime.minutes }}</span>
          <span class="label">分</span>
        </div>
        <span class="separator">:</span>
        <div class="time-block seconds">
          <span class="number">{{ formattedTime.seconds }}</span>
          <span class="label">秒</span>
        </div>
      </template>
    </div>
    
    <div v-else class="no-date">
      請先設定生日
    </div>
    
    <div class="mode-selector">
      <button
        :class="['mode-btn', { active: store.displayMode === 'all' }]"
        @click="setDisplayMode('all')"
      >全部</button>
      <button
        :class="['mode-btn', { active: store.displayMode === 'date' }]"
        @click="setDisplayMode('date')"
      >僅日期</button>
      <button
        :class="['mode-btn', { active: store.displayMode === 'time' }]"
        @click="setDisplayMode('time')"
      >僅時間</button>
    </div>
  </div>
</template>

<style scoped>
.countdown-container {
  text-align: center;
  padding: 2rem;
}

.age-selector {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.age-btn {
  background: var(--bg-card);
  border: 1px solid var(--text-secondary);
  color: var(--text-secondary);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.age-btn.active {
  background: var(--neon-primary);
  border-color: var(--neon-primary);
  color: var(--bg-primary);
}

.countdown-display {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  margin-bottom: 2rem;
}

.time-block {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.number {
  font-family: var(--font-mono);
  font-size: 4rem;
  font-weight: 700;
  color: var(--neon-primary);
  text-shadow: 0 0 20px var(--neon-primary), 0 0 40px var(--neon-primary);
  line-height: 1;
}

.label {
  font-size: 0.875rem;
  color: var(--text-secondary);
  margin-top: 0.25rem;
}

.separator {
  font-family: var(--font-mono);
  font-size: 3rem;
  color: var(--text-secondary);
  margin: 0 0.25rem;
}

.mode-selector {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}

.mode-btn {
  background: transparent;
  border: 1px solid var(--text-secondary);
  color: var(--text-secondary);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all var(--transition-fast);
}

.mode-btn.active {
  border-color: var(--neon-primary);
  color: var(--neon-primary);
}

.no-date {
  color: var(--text-secondary);
  font-size: 1.25rem;
  padding: 4rem;
}
</style>
