<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAppStore } from '../stores/app'
import { useCountdown } from '../composables/useCountdown'

const store = useAppStore()
const { remaining, targetDate } = useCountdown()

const ages = [60, 65, 70, 75, 80]

type UnitMode = 'normal' | 'years' | 'months' | 'days' | 'hours' | 'minutes' | 'seconds'
const unitMode = ref<UnitMode>('normal')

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

const totalValues = computed(() => {
  if (!remaining.value || !targetDate.value) return null
  const { years, months, days, hours, minutes, seconds } = remaining.value
  
  const now = new Date()
  const diffMs = targetDate.value.getTime() - now.getTime()
  
  return {
    totalSeconds: Math.floor(diffMs / 1000),
    totalMinutes: Math.floor(diffMs / (1000 * 60)),
    totalHours: Math.floor(diffMs / (1000 * 60 * 60)),
    totalDays: Math.floor(diffMs / (1000 * 60 * 60 * 24)),
    totalMonths: years * 12 + months + days / 30.44,
    totalYears: years + months / 12 + days / 365.25
  }
})

const displayValue = computed(() => {
  if (!formattedTime.value) return null
  
  if (unitMode.value === 'normal') {
    return formattedTime.value
  }
  
  if (!totalValues.value) return null
  
  const formatNum = (n: number, decimals: number = 2) => {
    return n.toLocaleString('zh-TW', { 
      minimumFractionDigits: decimals, 
      maximumFractionDigits: decimals 
    })
  }
  
  switch (unitMode.value) {
    case 'years':
      return { 
        years: formatNum(totalValues.value.totalYears, 4),
        months: '', days: '', hours: '', minutes: '', seconds: '',
        unit: '年',
        full: `等於 ${formatNum(totalValues.value.totalYears, 4)} 年`
      }
    case 'months':
      return { 
        years: formatNum(totalValues.value.totalMonths, 2),
        months: '', days: '', hours: '', minutes: '', seconds: '',
        unit: '月',
        full: `等於 ${formatNum(totalValues.value.totalMonths, 2)} 月`
      }
    case 'days':
      return { 
        years: formatNum(totalValues.value.totalDays),
        months: '', days: '', hours: '', minutes: '', seconds: '',
        unit: '天',
        full: `等於 ${formatNum(totalValues.value.totalDays)} 天`
      }
    case 'hours':
      return { 
        years: formatNum(totalValues.value.totalHours),
        months: '', days: '', hours: '', minutes: '', seconds: '',
        unit: '時',
        full: `等於 ${formatNum(totalValues.value.totalHours)} 小時`
      }
    case 'minutes':
      return { 
        years: formatNum(totalValues.value.totalMinutes),
        months: '', days: '', hours: '', minutes: '', seconds: '',
        unit: '分',
        full: `等於 ${formatNum(totalValues.value.totalMinutes)} 分鐘`
      }
    case 'seconds':
      return { 
        years: formatNum(totalValues.value.totalSeconds),
        months: '', days: '', hours: '', minutes: '', seconds: '',
        unit: '秒',
        full: `等於 ${formatNum(totalValues.value.totalSeconds)} 秒`
      }
    default:
      return null
  }
})

function setLifeExpectancy(age: number) {
  store.lifeExpectancy = age
  store.saveToStorage()
}

function setDisplayMode(mode: 'all' | 'date' | 'time') {
  store.displayMode = mode
  store.saveToStorage()
  unitMode.value = 'normal'
}

function setUnitMode(mode: UnitMode) {
  if (unitMode.value === mode) {
    unitMode.value = 'normal'
  } else {
    unitMode.value = mode
  }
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
      <template v-if="unitMode === 'normal'">
        <template v-if="store.displayMode === 'all' || store.displayMode === 'date'">
          <div class="time-block years">
            <span class="number">{{ formattedTime.years }}</span>
            <button class="label" @click="setUnitMode('years')">年</button>
          </div>
          <div class="time-block months">
            <span class="number">{{ formattedTime.months }}</span>
            <button class="label" @click="setUnitMode('months')">月</button>
          </div>
          <div class="time-block days">
            <span class="number">{{ formattedTime.days }}</span>
            <button class="label" @click="setUnitMode('days')">天</button>
          </div>
        </template>
        
        <template v-if="store.displayMode === 'all'">
          <span class="separator">:</span>
        </template>
        
        <template v-if="store.displayMode === 'all' || store.displayMode === 'time'">
          <div class="time-block hours">
            <span class="number">{{ formattedTime.hours }}</span>
            <button class="label" @click="setUnitMode('hours')">時</button>
          </div>
          <span class="separator">:</span>
          <div class="time-block minutes">
            <span class="number">{{ formattedTime.minutes }}</span>
            <button class="label" @click="setUnitMode('minutes')">分</button>
          </div>
          <span class="separator">:</span>
          <div class="time-block seconds">
            <span class="number">{{ formattedTime.seconds }}</span>
            <button class="label" @click="setUnitMode('seconds')">秒</button>
          </div>
        </template>
      </template>
      
      <template v-else>
        <div class="unit-display">
          <span class="unit-number">{{ displayValue?.years }}</span>
          <span class="unit-label">{{ displayValue?.unit }}</span>
        </div>
        <p class="unit-conversion">{{ displayValue?.full }}</p>
        <button class="back-btn" @click="unitMode = 'normal'">← 返回</button>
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
  background: none;
  border: none;
  cursor: pointer;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  transition: all var(--transition-fast);
}

.label:hover {
  background: var(--bg-card);
  color: var(--neon-primary);
}

.separator {
  font-family: var(--font-mono);
  font-size: 3rem;
  color: var(--text-secondary);
  margin: 0 0.25rem;
}

.unit-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding: 2rem 0;
}

.unit-number {
  font-family: var(--font-mono);
  font-size: 5rem;
  font-weight: 700;
  color: var(--neon-primary);
  text-shadow: 0 0 30px var(--neon-primary), 0 0 60px var(--neon-primary);
  line-height: 1;
}

.unit-label {
  font-size: 2rem;
  color: var(--neon-primary);
  margin-top: 0.5rem;
}

.unit-conversion {
  font-size: 1rem;
  color: var(--text-secondary);
  margin: 1rem 0;
}

.back-btn {
  background: transparent;
  border: 1px solid var(--text-secondary);
  color: var(--text-secondary);
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all var(--transition-fast);
  margin-top: 1rem;
}

.back-btn:hover {
  border-color: var(--neon-primary);
  color: var(--neon-primary);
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
