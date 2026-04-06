import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export interface Wish {
  id: string
  content: string
  targetAge?: number
  completed: boolean
  createdAt: string
}

export interface Quote {
  id: string
  text: string
  author?: string
  isCustom: boolean
}

const STORAGE_KEY = 'mementoTick'

const DEFAULT_QUOTES: Quote[] = [
  { id: '1', text: '時間不在於你擁有多少，而在於你如何使用。', author: 'Martin Luther King Jr.', isCustom: false },
  { id: '2', text: '昨天是歷史，明天是謎團，今天是禮物。', author: '功夫熊貓', isCustom: false },
  { id: '3', text: '人生最大的錯誤是你不斷擔憂會犯錯。', author: 'Elbert Hubbard', isCustom: false },
  { id: '4', text: '不要等到明天，因為明天是另一個今天。', isCustom: false },
  { id: '5', text: '你所浪費的今天，是昨天死去的人奢望的明天。', isCustom: false },
  { id: '6', text: '行動的人改變世界，不行動的人改變別人對世界的看法。', isCustom: false },
  { id: '7', text: '時間是最公平的商品，每人每天都只有24小時。', isCustom: false },
  { id: '8', text: '當你停下腳步回首，時間已從指尖溜走。', isCustom: false },
  { id: '9', text: '成功是累積小進步的結果，不是突然的奇蹟。', isCustom: false },
  { id: '10', text: '不要等待完美時刻，現在就是最好的時刻。', isCustom: false },
  { id: '11', text: '人生沒有下次，只有這一次。', isCustom: false },
  { id: '12', text: '每一個不曾起舞的日子，都是對生命的辜負。', author: '尼采', isCustom: false },
  { id: '13', text: '時間會讓你忘記過去，但不能抹去選擇的痕跡。', isCustom: false },
  { id: '14', text: '最晚的開始是明天，最好的是現在。', isCustom: false },
  { id: '15', text: '死亡不是失去生命，而是走出時間。', author: '泰戈爾', isCustom: false },
  { id: '16', text: '活著的每一天，都是餘生最年輕的一天。', isCustom: false },
  { id: '17', text: '你沒有時間浪費在你不喜歡的事情上。', isCustom: false },
  { id: '18', text: '宇宙在乎你如何使用你的時間，多過你有多少時間。', isCustom: false },
  { id: '19', text: '生命的意義不在長度，在深度。', isCustom: false },
  { id: '20', text: '倒數不是絕望，是提醒。', isCustom: false },
]

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export const useAppStore = defineStore('app', () => {
  const birthdate = ref<string>('')
  const lifeExpectancy = ref<number>(75)
  const wishes = ref<Wish[]>([])
  const quotes = ref<Quote[]>([...DEFAULT_QUOTES])
  const showQuotes = ref<boolean>(true)
  const displayMode = ref<'all' | 'date' | 'time'>('all')
  
  function loadFromStorage() {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) {
      const data = JSON.parse(stored)
      birthdate.value = data.birthdate || ''
      lifeExpectancy.value = data.lifeExpectancy || 75
      wishes.value = data.wishes || []
      quotes.value = data.quotes?.length ? data.quotes : [...DEFAULT_QUOTES]
      showQuotes.value = data.showQuotes ?? true
      displayMode.value = data.displayMode || 'all'
    }
  }
  
  function saveToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      birthdate: birthdate.value,
      lifeExpectancy: lifeExpectancy.value,
      wishes: wishes.value,
      quotes: quotes.value,
      showQuotes: showQuotes.value,
      displayMode: displayMode.value
    }))
  }
  
  function init(birth: string, expectancy: number) {
    birthdate.value = birth
    lifeExpectancy.value = expectancy
    saveToStorage()
  }
  
  function addWish(content: string, targetAge?: number) {
    wishes.value.push({
      id: generateId(),
      content,
      targetAge,
      completed: false,
      createdAt: new Date().toISOString()
    })
    saveToStorage()
  }
  
  function toggleWish(id: string) {
    const wish = wishes.value.find(w => w.id === id)
    if (wish) {
      wish.completed = !wish.completed
      saveToStorage()
    }
  }
  
  function deleteWish(id: string) {
    wishes.value = wishes.value.filter(w => w.id !== id)
    saveToStorage()
  }
  
  const completedCount = computed(() => wishes.value.filter(w => w.completed).length)
  const totalCount = computed(() => wishes.value.length)
  const progressPercent = computed(() => 
    totalCount.value ? Math.round((completedCount.value / totalCount.value) * 100) : 0
  )
  
  const currentQuote = ref<Quote>(DEFAULT_QUOTES[0])
  
  function refreshQuote() {
    const customQuotes = quotes.value.filter(q => q.isCustom)
    const pool = customQuotes.length > 0 ? quotes.value : DEFAULT_QUOTES
    currentQuote.value = pool[Math.floor(Math.random() * pool.length)]
  }
  
  return {
    birthdate, lifeExpectancy, wishes, quotes, showQuotes, displayMode,
    loadFromStorage, saveToStorage, init,
    addWish, toggleWish, deleteWish,
    completedCount, totalCount, progressPercent,
    currentQuote, refreshQuote
  }
})
