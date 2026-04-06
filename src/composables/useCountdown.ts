import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useAppStore } from '../stores/app'

export function useCountdown() {
  const store = useAppStore()
  
  const now = ref(new Date())
  let intervalId: number | null = null
  
  const targetDate = computed(() => {
    if (!store.birthdate) return null
    const birth = new Date(store.birthdate)
    const death = new Date(birth)
    death.setFullYear(birth.getFullYear() + store.lifeExpectancy)
    return death
  })
  
  const remaining = computed(() => {
    if (!targetDate.value) return null
    
    const diff = targetDate.value.getTime() - now.value.getTime()
    if (diff <= 0) return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 }
    
    const totalSeconds = Math.floor(diff / 1000)
    const seconds = totalSeconds % 60
    const totalMinutes = Math.floor(totalSeconds / 60)
    const minutes = totalMinutes % 60
    const totalHours = Math.floor(totalMinutes / 60)
    const hours = totalHours % 24
    const totalDays = Math.floor(totalHours / 24)
    const days = totalDays % 30
    const totalMonths = Math.floor(totalDays / 30)
    const months = totalMonths % 12
    const years = Math.floor(totalMonths / 12)
    
    return { years, months, days, hours, minutes, seconds }
  })
  
  onMounted(() => {
    intervalId = window.setInterval(() => {
      now.value = new Date()
    }, 1000)
  })
  
  onUnmounted(() => {
    if (intervalId) clearInterval(intervalId)
  })
  
  return { remaining, targetDate }
}
