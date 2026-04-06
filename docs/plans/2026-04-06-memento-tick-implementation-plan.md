# Memento Tick — 實作計劃

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 建立一個人生倒數計時 Web App，包含願望清單、進度視覺化、隨機語錄功能。

**Architecture:** Vue 3 + Vite + TypeScript，前端路由單頁應用，localStorage 持久化數據，GitHub Pages 靜態部署。

**Tech Stack:** Vue 3 (Composition API), TypeScript, Vite, CSS Variables

---

## 任務清單

### 任務 1：初始化專案

**目標：** 建立 Vite + Vue 3 + TypeScript 專案結構

**Step 1: 初始化 Vite 專案**

```bash
cd E:/Project/KaiFinalTick
npm create vite@latest . -- --template vue-ts
```

Expected: 詢問是否覆蓋，輸入 `y`

**Step 2: 安裝依賴**

```bash
npm install
```

**Step 3: 啟動 dev server 確認運作**

```bash
npm run dev
```

Expected: 看到 `localhost:5173` 運行中

**Step 4: 提交**

```bash
git init
git add .
git commit -m "chore: initialize Vite + Vue 3 + TypeScript project"
```

---

### 任務 2：建立專案資料夾結構

**目標：** 建立清晰的資料夾結構

**建立資料夾：**

```bash
cd E:/Project/KaiFinalTick/src
mkdir -p components stores composables assets/styles
```

**Commit:**

```bash
git add .
git commit -m "chore: add project folder structure"
```

---

### 任務 3：設定全域樣式與 CSS Variables

**目標：** 建立設計系統的顏色與字體變數

**建立檔案：** `src/assets/styles/variables.css`

```css
:root {
  /* 背景 */
  --bg-primary: #0a0a0f;
  --bg-secondary: #12121a;
  --bg-card: #1a1a24;
  
  /* 文字 */
  --text-primary: #ffffff;
  --text-secondary: #6b7280;
  
  /* 霓虹色彩 */
  --neon-primary: #00f5d4;
  --neon-warning: #ff006e;
  --neon-purple: #7c3aed;
  
  /* 字體 */
  --font-mono: 'JetBrains Mono', 'Roboto Mono', monospace;
  --font-sans: 'Inter', -apple-system, sans-serif;
  
  /* 動畫 */
  --transition-fast: 150ms ease;
  --transition-normal: 300ms ease;
}
```

**建立檔案：** `src/assets/styles/global.css`

```css
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=JetBrains+Mono:wght@400;700&display=swap');
@import './variables.css';

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-family: var(--font-sans);
  min-height: 100vh;
}

#app {
  min-height: 100vh;
}
```

**修改：** `src/main.ts` 引入全域樣式

```typescript
import { createApp } from 'vue'
import './assets/styles/global.css'
import App from './App.vue'

createApp(App).mount('#app')
```

**Commit:**

```bash
git add src/assets/styles src/main.ts
git commit -m "feat: add CSS variables and global styles"
```

---

### 任務 4：建立 localStorage store

**目標：** 建立統一的數據管理，使用 Pinia 或 VueUse

**Step 1: 安裝 Pinia**

```bash
npm install pinia
```

**Step 2: 建立 store：** `src/stores/app.ts`

```typescript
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
  // ... 其餘 18 句從設計文件複製
]

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

export const useAppStore = defineStore('app', () => {
  // State
  const birthdate = ref<string>('')
  const lifeExpectancy = ref<number>(75)
  const wishes = ref<Wish[]>([])
  const quotes = ref<Quote[]>([...DEFAULT_QUOTES])
  const showQuotes = ref<boolean>(true)
  const displayMode = ref<'all' | 'date' | 'time'>('all')
  
  // 載入 localStorage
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
  
  // 儲存 localStorage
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
  
  // 初始化
  function init(birth: string, expectancy: number) {
    birthdate.value = birth
    lifeExpectancy.value = expectancy
    saveToStorage()
  }
  
  // Wishes CRUD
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
  
  // Computed
  const completedCount = computed(() => wishes.value.filter(w => w.completed).length)
  const totalCount = computed(() => wishes.value.length)
  const progressPercent = computed(() => 
    totalCount.value ? Math.round((completedCount.value / totalCount.value) * 100) : 0
  )
  
  const currentQuote = ref<Quote>(DEFAULT_QUOTES[0])
  
  function refreshQuote() {
    const customQuotes = quotes.value.filter(q => q.isCustom)
    const defaultQuotes = quotes.value.filter(q => !q.isCustom)
    const pool = customQuotes.length > 0 ? quotes.value : defaultQuotes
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
```

**Step 3: 修改 main.ts 引入 Pinia**

```typescript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import './assets/styles/global.css'
import App from './App.vue'

const app = createApp(App)
app.use(createPinia())
app.mount('#app')
```

**Commit:**

```bash
git add src/stores/app.ts src/main.ts
git commit -m "feat: add Pinia store with localStorage persistence"
```

---

### 任務 5：建立倒數計時 composable

**目標：** 計算剩餘時間的邏輯

**建立檔案：** `src/composables/useCountdown.ts`

```typescript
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
    const days = totalDays % 30  // 簡化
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
```

**Commit:**

```bash
git add src/composables/useCountdown.ts
git commit -m "feat: add countdown composable"
```

---

### 任務 6：建立倒數計時器元件

**目標：** 顯示主要的倒數 UI

**建立檔案：** `src/components/CountdownDisplay.vue`

```vue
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
    <!-- 壽命選擇 -->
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
    
    <!-- 倒數數字 -->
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
    
    <!-- 顯示模式切換 -->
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
```

**Commit:**

```bash
git add src/components/CountdownDisplay.vue
git commit -m "feat: add CountdownDisplay component"
```

---

### 任務 7：建立語錄元件

**目標：** 顯示隨機語錄

**建立檔案：** `src/components/QuoteDisplay.vue`

```vue
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useAppStore } from '../stores/app'

const store = useAppStore()
let intervalId: number | null = null

onMounted(() => {
  store.refreshQuote()
  intervalId = window.setInterval(() => {
    store.refreshQuote()
  }, 30000) // 30秒更換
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
```

**Commit:**

```bash
git add src/components/QuoteDisplay.vue
git commit -m "feat: add QuoteDisplay component"
```

---

### 任務 8：建立願望清單元件

**目標：** 願望 CRUD 介面

**建立檔案：** `src/components/WishList.vue`

```vue
<script setup lang="ts">
import { ref, computed } from 'vue'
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
    <!-- 進度環 -->
    <ProgressRing
      :progress="store.progressPercent"
      :completed="store.completedCount"
      :total="store.totalCount"
    />
    
    <!-- 新增願望 -->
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
    
    <!-- 願望列表 -->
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
```

**Commit:**

```bash
git add src/components/WishList.vue
git commit -m "feat: add WishList component"
```

---

### 任務 9：建立進度環元件

**目標：** 環形進度條

**建立檔案：** `src/components/ProgressRing.vue`

```vue
<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  progress: number
  completed: number
  total: number
}>()

const circumference = 2 * Math.PI * 45 // radius = 45
const dashOffset = computed(() => {
  return circumference - (props.progress / 100) * circumference
})
</script>

<template>
  <div class="progress-ring-container">
    <svg class="progress-ring" width="120" height="120">
      <circle
        class="progress-ring-bg"
        cx="60"
        cy="60"
        r="45"
      />
      <circle
        class="progress-ring-progress"
        cx="60"
        cy="60"
        r="45"
        :stroke-dasharray="circumference"
        :stroke-dashoffset="dashOffset"
      />
    </svg>
    <div class="progress-text">
      <span class="progress-percent">{{ progress }}%</span>
      <span class="progress-count">{{ completed }}/{{ total }}</span>
    </div>
  </div>
</template>

<style scoped>
.progress-ring-container {
  display: flex;
  justify-content: center;
  margin-bottom: 1.5rem;
  position: relative;
}

.progress-ring {
  transform: rotate(-90deg);
}

.progress-ring-bg {
  fill: none;
  stroke: var(--bg-card);
  stroke-width: 8;
}

.progress-ring-progress {
  fill: none;
  stroke: var(--neon-purple);
  stroke-width: 8;
  stroke-linecap: round;
  transition: stroke-dashoffset 0.5s ease;
}

.progress-text {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.progress-percent {
  display: block;
  font-family: var(--font-mono);
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--neon-purple);
}

.progress-count {
  display: block;
  font-size: 0.75rem;
  color: var(--text-secondary);
}
</style>
```

**Commit:**

```bash
git add src/components/ProgressRing.vue
git commit -m "feat: add ProgressRing component"
```

---

### 任務 10：建立設定 Modal

**目標：** 首次設定生日與壽命

**建立檔案：** `src/components/SettingsModal.vue`

```vue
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
```

**Commit:**

```bash
git add src/components/SettingsModal.vue
git commit -m "feat: add SettingsModal component"
```

---

### 任務 11：組裝 App.vue

**目標：** 整合所有元件

**修改：** `src/App.vue`

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useAppStore } from './stores/app'
import CountdownDisplay from './components/CountdownDisplay.vue'
import QuoteDisplay from './components/QuoteDisplay.vue'
import WishList from './components/WishList.vue'
import SettingsModal from './components/SettingsModal.vue'

const store = useAppStore()
const showSettings = ref(false)

onMounted(() => {
  store.loadFromStorage()
  // 如果沒有設定過生日，開啟設定
  if (!store.birthdate) {
    showSettings.value = true
  }
})
</script>

<template>
  <div class="app">
    <!-- 背景粒子效果 -->
    <div class="particles"></div>
    
    <!-- 設定按鈕 -->
    <button class="settings-btn" @click="showSettings = true" title="設定">
      ⚙
    </button>
    
    <!-- 主內容 -->
    <main>
      <header>
        <h1>Memento Tick</h1>
        <p class="subtitle">珍惜時間，把握當下</p>
      </header>
      
      <CountdownDisplay />
      <QuoteDisplay />
      
      <section class="wishes-section">
        <h2>願望清單</h2>
        <WishList />
      </section>
    </main>
    
    <!-- 設定 Modal -->
    <SettingsModal v-if="showSettings" @close="showSettings = false" />
  </div>
</template>

<style scoped>
.app {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
}

.particles {
  position: fixed;
  inset: 0;
  background: 
    radial-gradient(circle at 20% 80%, rgba(0, 245, 212, 0.05) 0%, transparent 50%),
    radial-gradient(circle at 80% 20%, rgba(124, 58, 237, 0.05) 0%, transparent 50%);
  pointer-events: none;
}

.settings-btn {
  position: fixed;
  top: 1rem;
  right: 1rem;
  background: var(--bg-card);
  border: 1px solid var(--text-secondary);
  color: var(--text-primary);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  font-size: 1.25rem;
  cursor: pointer;
  transition: all var(--transition-fast);
  z-index: 10;
}

.settings-btn:hover {
  border-color: var(--neon-primary);
  color: var(--neon-primary);
}

main {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem 1rem;
  position: relative;
  z-index: 1;
}

header {
  text-align: center;
  margin-bottom: 2rem;
}

h1 {
  font-size: 2rem;
  font-weight: 700;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: var(--text-secondary);
}

.wishes-section {
  margin-top: 3rem;
  padding-top: 2rem;
  border-top: 1px solid var(--bg-card);
}

.wishes-section h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: var(--text-secondary);
}
</style>
```

**Commit:**

```bash
git add src/App.vue
git commit -m "feat: assemble App.vue with all components"
```

---

### 任務 12：新增粒子背景效果

**目標：** 增強視覺效果

**修改：** `src/assets/styles/global.css` 添加粒子動畫

```css
/* 粒子背景 */
.particles::before,
.particles::after {
  content: '';
  position: absolute;
  width: 4px;
  height: 4px;
  background: var(--neon-primary);
  border-radius: 50%;
  box-shadow: 0 0 10px var(--neon-primary);
  animation: float 15s infinite;
  opacity: 0.3;
}

.particles::before {
  left: 20%;
  animation-delay: 0s;
}

.particles::after {
  right: 20%;
  animation-delay: 7s;
}

@keyframes float {
  0%, 100% {
    transform: translateY(100vh) scale(0);
    opacity: 0;
  }
  10% {
    opacity: 0.3;
  }
  90% {
    opacity: 0.3;
  }
  100% {
    transform: translateY(-100vh) scale(1);
    opacity: 0;
  }
}
```

**Commit:**

```bash
git add src/assets/styles/global.css
git commit -m "feat: add floating particles animation"
```

---

### 任務 13：設定 GitHub Pages 部署

**Step 1: 修改 vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: './'  // 重要：相對路徑，適配 GitHub Pages
})
```

**Step 2: 安裝 gh-pages**

```bash
npm install -D gh-pages
```

**Step 3: 修改 package.json 添加部署腳本**

在 `scripts` 中添加：

```json
"deploy": "npm run build && gh-pages -d dist"
```

**Step 4: 添加 deploy config 到 vite.config.ts**

```typescript
export default defineConfig({
  plugins: [vue()],
  base: './'
})
```

**Commit:**

```bash
git add package.json vite.config.ts
git commit -m "chore: add GitHub Pages deployment config"
```

---

### 任務 14：清理預設檔案

**刪除：** `src/components/HelloWorld.vue`
**刪除：** `src/style.css`

**修改：** `src/App.vue` 確保不引用 style.css

**Commit:**

```bash
git rm src/components/HelloWorld.vue src/style.css
git commit -m "chore: remove default Vite template files"
```

---

### 任務 15：最終測試

**Step 1: 本地測試**

```bash
npm run dev
```

檢查：
- [ ] 倒數計時正確顯示
- [ ] 壽命切換有效
- [ ] 顯示模式切換有效
- [ ] 願望新增/刪除/完成正常
- [ ] 進度環正確計算
- [ ] 語錄隨機更換
- [ ] 設定 modal 正常運作
- [ ] localStorage 正確持久化

**Step 2: Build 測試**

```bash
npm run build
```

檢查 `dist/` 資料夾是否正確生成

**Commit:**

```bash
git add .
git commit -m "chore: final testing and cleanup"
```

---

## 執行方式

**Plan complete!**

---

**Two execution options:**

**1. Subagent-Driven (this session)** — 我 dispatch subagent 逐一執行任務，期間審查，快速迭代

**2. 我自己執行** — 你自己 clone 這個 plan 來做

要哪種方式？
