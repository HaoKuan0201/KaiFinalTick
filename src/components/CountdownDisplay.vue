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

function getUnitTooltip(unit: string): string {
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

function selectUnit(unit: string) {
  convertedUnit.value = unit
}

function goBack() {
  convertedUnit.value = null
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
      <!-- 正常顯示 -->
      <template v-if="!convertedUnit">
        <div class="time-block">
          <span class="number">{{ formattedTime.years }}</span>
          <button 
            class="label" 
            @click="selectUnit('years')"
            :title="getUnitTooltip('years')"
          >
            年
          </button>
        </div>
        
        <div class="time-block">
          <span class="number">{{ formattedTime.months }}</span>
          <button 
            class="label" 
            @click="selectUnit('months')"
            :title="getUnitTooltip('months')"
          >
            月
          </button>
        </div>
        
        <div class="time-block">
          <span class="number">{{ formattedTime.days }}</span>
          <button 
            class="label" 
            @click="selectUnit('days')"
            :title="getUnitTooltip('days')"
          >
            天
          </button>
        </div>
        
        <span class="separator">:</span>
        
        <div class="time-block">
          <span class="number">{{ formattedTime.hours }}</span>
          <button 
            class="label" 
            @click="selectUnit('hours')"
            :title="getUnitTooltip('hours')"
          >
            時
          </button>
        </div>
        
        <span class="separator">:</span>
        
        <div class="time-block">
          <span class="number">{{ formattedTime.minutes }}</span>
          <button 
            class="label" 
            @click="selectUnit('minutes')"
            :title="getUnitTooltip('minutes')"
          >
            分
          </button>
        </div>
        
        <span class="separator">:</span>
        
        <div class="time-block">
          <span class="number">{{ formattedTime.seconds }}</span>
          <button 
            class="label" 
            @click="selectUnit('seconds')"
            :title="getUnitTooltip('seconds')"
          >
            秒
          </button>
        </div>
      </template>
      
      <!-- 換算顯示 -->
      <template v-else>
        <div class="focused-display">
          <span class="focused-number">{{ getDisplayValue(convertedUnit!) }}</span>
          <span class="focused-label">{{ getUnitLabel(convertedUnit!) }}</span>
        </div>
        <button class="back-btn" @click="goBack">
          ← 返回
        </button>
      </template>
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

.separator {
  font-family: var(--font-mono);
  font-size: 3rem;
  color: var(--text-secondary);
  margin: 0 0.25rem;
}

.focused-display {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem 0;
}

.focused-number {
  font-family: var(--font-mono);
  font-size: 6rem;
  font-weight: 700;
  color: var(--neon-primary);
  text-shadow: 0 0 30px var(--neon-primary), 0 0 60px var(--neon-primary);
  line-height: 1;
}

.focused-label {
  font-size: 2.5rem;
  color: var(--neon-primary);
  margin-top: 0.5rem;
}

.back-btn {
  background: transparent;
  border: 1px solid var(--text-secondary);
  color: var(--text-secondary);
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all var(--transition-fast);
  margin-top: 1.5rem;
  font-size: 1rem;
}

.back-btn:hover {
  border-color: var(--neon-primary);
  color: var(--neon-primary);
}

.no-date {
  color: var(--text-secondary);
  font-size: 1.25rem;
  padding: 4rem;
}
</style>
