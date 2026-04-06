<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAppStore } from '../stores/app'
import { useCountdown } from '../composables/useCountdown'

const store = useAppStore()
const { remaining, targetDate } = useCountdown()

const ages = [60, 65, 70, 75, 80]

const convertedUnit = ref<string | null>(null)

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
  const { years, months, days } = remaining.value
  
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

function getDisplayValue(unit: string): string {
  if (!totalValues.value) return ''
  const n = totalValues.value
  switch (unit) {
    case 'years':
      return n.totalYears.toLocaleString('zh-TW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    case 'months':
      return n.totalMonths.toLocaleString('zh-TW', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
    case 'days':
      return n.totalDays.toLocaleString('zh-TW')
    case 'hours':
      return n.totalHours.toLocaleString('zh-TW')
    case 'minutes':
      return n.totalMinutes.toLocaleString('zh-TW')
    case 'seconds':
      return n.totalSeconds.toLocaleString('zh-TW')
    default:
      return ''
  }
}

function getUnitLabel(unit: string): string {
  const labels: Record<string, string> = {
    years: '年',
    months: '月',
    days: '天',
    hours: '時',
    minutes: '分',
    seconds: '秒'
  }
  return labels[unit] || ''
}

function getTooltip(unit: string): string {
  if (!totalValues.value) return ''
  const n = totalValues.value
  const tooltips: Record<string, string> = {
    years: `= ${n.totalYears.toLocaleString('zh-TW', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} 年`,
    months: `= ${n.totalMonths.toLocaleString('zh-TW', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} 月`,
    days: `= ${n.totalDays.toLocaleString('zh-TW')} 天`,
    hours: `= ${n.totalHours.toLocaleString('zh-TW')} 小時`,
    minutes: `= ${n.totalMinutes.toLocaleString('zh-TW')} 分鐘`,
    seconds: `= ${n.totalSeconds.toLocaleString('zh-TW')} 秒`
  }
  return tooltips[unit] || ''
}

function toggleUnit(unit: string) {
  if (convertedUnit.value === unit) {
    convertedUnit.value = null
  } else {
    convertedUnit.value = unit
  }
}

function setLifeExpectancy(age: number) {
  store.lifeExpectancy = age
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
      <div class="time-block">
        <span class="number">
          {{ convertedUnit === 'years' ? getDisplayValue('years') : formattedTime.years }}
        </span>
        <button 
          :class="['label', { active: convertedUnit === 'years' }]" 
          @click="toggleUnit('years')"
          :title="getTooltip('years')"
        >
          {{ getUnitLabel('years') }}
        </button>
      </div>
      
      <div class="time-block">
        <span class="number">
          {{ convertedUnit === 'months' ? getDisplayValue('months') : formattedTime.months }}
        </span>
        <button 
          :class="['label', { active: convertedUnit === 'months' }]" 
          @click="toggleUnit('months')"
          :title="getTooltip('months')"
        >
          {{ getUnitLabel('months') }}
        </button>
      </div>
      
      <div class="time-block">
        <span class="number">
          {{ convertedUnit === 'days' ? getDisplayValue('days') : formattedTime.days }}
        </span>
        <button 
          :class="['label', { active: convertedUnit === 'days' }]" 
          @click="toggleUnit('days')"
          :title="getTooltip('days')"
        >
          {{ getUnitLabel('days') }}
        </button>
      </div>
      
      <span class="separator">:</span>
      
      <div class="time-block">
        <span class="number">
          {{ convertedUnit === 'hours' ? getDisplayValue('hours') : formattedTime.hours }}
        </span>
        <button 
          :class="['label', { active: convertedUnit === 'hours' }]" 
          @click="toggleUnit('hours')"
          :title="getTooltip('hours')"
        >
          {{ getUnitLabel('hours') }}
        </button>
      </div>
      
      <span class="separator">:</span>
      
      <div class="time-block">
        <span class="number">
          {{ convertedUnit === 'minutes' ? getDisplayValue('minutes') : formattedTime.minutes }}
        </span>
        <button 
          :class="['label', { active: convertedUnit === 'minutes' }]" 
          @click="toggleUnit('minutes')"
          :title="getTooltip('minutes')"
        >
          {{ getUnitLabel('minutes') }}
        </button>
      </div>
      
      <span class="separator">:</span>
      
      <div class="time-block">
        <span class="number">
          {{ convertedUnit === 'seconds' ? getDisplayValue('seconds') : formattedTime.seconds }}
        </span>
        <button 
          :class="['label', { active: convertedUnit === 'seconds' }]" 
          @click="toggleUnit('seconds')"
          :title="getTooltip('seconds')"
        >
          {{ getUnitLabel('seconds') }}
        </button>
      </div>
    </div>
    
    <div v-else class="no-date">
      請先設定生日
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

.label.active {
  color: var(--neon-primary);
  font-weight: 600;
}

.separator {
  font-family: var(--font-mono);
  font-size: 3rem;
  color: var(--text-secondary);
  margin: 0 0.25rem;
}

.no-date {
  color: var(--text-secondary);
  font-size: 1.25rem;
  padding: 4rem;
}
</style>
