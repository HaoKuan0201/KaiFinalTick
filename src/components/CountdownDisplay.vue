<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAppStore } from '../stores/app'
import { useCountdown } from '../composables/useCountdown'

const store = useAppStore()
const { remaining, targetDate } = useCountdown()

const ages = [60, 65, 70, 75, 80]

const convertedUnits = ref<Set<string>>(new Set())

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

const formatNum = (n: number, decimals: number = 0) => {
  return n.toLocaleString('zh-TW', { 
    minimumFractionDigits: decimals, 
    maximumFractionDigits: decimals 
  })
}

function getDisplayValue(unit: string): { value: string; label: string } {
  if (!totalValues.value) return { value: '', label: '' }
  
  switch (unit) {
    case 'years':
      return { 
        value: formatNum(totalValues.value.totalYears, 4), 
        label: '年' 
      }
    case 'months':
      return { 
        value: formatNum(totalValues.value.totalMonths, 2), 
        label: '月' 
      }
    case 'days':
      return { 
        value: formatNum(totalValues.value.totalDays), 
        label: '天' 
      }
    case 'hours':
      return { 
        value: formatNum(totalValues.value.totalHours), 
        label: '時' 
      }
    case 'minutes':
      return { 
        value: formatNum(totalValues.value.totalMinutes), 
        label: '分' 
      }
    case 'seconds':
      return { 
        value: formatNum(totalValues.value.totalSeconds), 
        label: '秒' 
      }
    default:
      return { value: '', label: '' }
  }
}

function toggleUnit(unit: string) {
  if (convertedUnits.value.has(unit)) {
    convertedUnits.value.delete(unit)
  } else {
    convertedUnits.value.add(unit)
  }
  convertedUnits.value = new Set(convertedUnits.value)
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
      <div class="time-block years">
        <span class="number">
          {{ convertedUnits.has('years') ? getDisplayValue('years').value : formattedTime.years }}
        </span>
        <button 
          :class="['label', { converted: convertedUnits.has('years') }]" 
          @click="toggleUnit('years')"
        >
          {{ convertedUnits.has('years') ? getDisplayValue('years').value + '年' : '年' }}
        </button>
      </div>
      
      <div class="time-block months">
        <span class="number">
          {{ convertedUnits.has('months') ? getDisplayValue('months').value : formattedTime.months }}
        </span>
        <button 
          :class="['label', { converted: convertedUnits.has('months') }]" 
          @click="toggleUnit('months')"
        >
          {{ convertedUnits.has('months') ? getDisplayValue('months').value + '月' : '月' }}
        </button>
      </div>
      
      <div class="time-block days">
        <span class="number">
          {{ convertedUnits.has('days') ? getDisplayValue('days').value : formattedTime.days }}
        </span>
        <button 
          :class="['label', { converted: convertedUnits.has('days') }]" 
          @click="toggleUnit('days')"
        >
          {{ convertedUnits.has('days') ? getDisplayValue('days').value + '天' : '天' }}
        </button>
      </div>
      
      <span class="separator">:</span>
      
      <div class="time-block hours">
        <span class="number">
          {{ convertedUnits.has('hours') ? getDisplayValue('hours').value : formattedTime.hours }}
        </span>
        <button 
          :class="['label', { converted: convertedUnits.has('hours') }]" 
          @click="toggleUnit('hours')"
        >
          {{ convertedUnits.has('hours') ? getDisplayValue('hours').value + '時' : '時' }}
        </button>
      </div>
      
      <span class="separator">:</span>
      
      <div class="time-block minutes">
        <span class="number">
          {{ convertedUnits.has('minutes') ? getDisplayValue('minutes').value : formattedTime.minutes }}
        </span>
        <button 
          :class="['label', { converted: convertedUnits.has('minutes') }]" 
          @click="toggleUnit('minutes')"
        >
          {{ convertedUnits.has('minutes') ? getDisplayValue('minutes').value + '分' : '分' }}
        </button>
      </div>
      
      <span class="separator">:</span>
      
      <div class="time-block seconds">
        <span class="number">
          {{ convertedUnits.has('seconds') ? getDisplayValue('seconds').value : formattedTime.seconds }}
        </span>
        <button 
          :class="['label', { converted: convertedUnits.has('seconds') }]" 
          @click="toggleUnit('seconds')"
        >
          {{ convertedUnits.has('seconds') ? getDisplayValue('seconds').value + '秒' : '秒' }}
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
  min-width: 2ch;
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
  white-space: nowrap;
}

.label:hover {
  background: var(--bg-card);
  color: var(--neon-primary);
}

.label.converted {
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
