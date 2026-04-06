<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  progress: number
  completed: number
  total: number
}>()

const circumference = 2 * Math.PI * 45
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
