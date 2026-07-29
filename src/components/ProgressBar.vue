<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePlayerStore } from '@/stores/player'

const playerStore = usePlayerStore()
const hovering = ref(false)
const hoverPercent = ref(0)

const progressPercent = computed(() => playerStore.progress * 100)

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function handleSeek(event: MouseEvent) {
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const x = event.clientX - rect.left
  const percent = Math.max(0, Math.min(1, x / rect.width))
  playerStore.seek(percent * playerStore.duration)
}

function handleHover(event: MouseEvent) {
  const target = event.currentTarget as HTMLElement
  const rect = target.getBoundingClientRect()
  const x = event.clientX - rect.left
  hoverPercent.value = Math.max(0, Math.min(100, (x / rect.width) * 100))
}

const hoverTime = computed(() => {
  const seconds = (hoverPercent.value / 100) * playerStore.duration
  return formatTime(seconds)
})
</script>

<template>
  <div class="progress-container">
    <div
      class="progress-track"
      @click="handleSeek"
      @mouseenter="hovering = true"
      @mouseleave="hovering = false"
      @mousemove="handleHover"
    >
      <div class="progress-bg"></div>
      <div class="progress-fill" :style="{ width: progressPercent + '%' }">
        <div class="fill-glow"></div>
      </div>
      <div
        class="progress-thumb"
        :class="{ visible: hovering }"
        :style="{ left: progressPercent + '%' }"
      ></div>
      <!-- Hover time tooltip -->
      <div
        class="hover-tooltip"
        v-if="hovering && playerStore.duration > 0"
        :style="{ left: hoverPercent + '%' }"
      >
        <span class="mono">{{ hoverTime }}</span>
      </div>
    </div>
    <div class="progress-times">
      <span class="mono">{{ formatTime(playerStore.currentTime) }}</span>
      <span class="mono">{{ formatTime(playerStore.duration) }}</span>
    </div>
  </div>
</template>

<style scoped>
.progress-container {
  padding: 2px 16px 10px;
}

.progress-track {
  height: 16px;
  display: flex;
  align-items: center;
  position: relative;
  cursor: pointer;
}

.progress-bg {
  position: absolute;
  left: 0;
  right: 0;
  height: 3px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 2px;
  transition: height 0.15s ease;
}

.progress-track:hover .progress-bg {
  height: 4px;
}

.progress-fill {
  position: absolute;
  left: 0;
  height: 3px;
  background: var(--accent);
  border-radius: 2px;
  transition: width 0.1s linear, height 0.15s ease;
}

.progress-track:hover .progress-fill {
  height: 4px;
}

.fill-glow {
  position: absolute;
  right: 0;
  top: -2px;
  bottom: -2px;
  width: 20px;
  background: linear-gradient(to right, transparent, var(--accent));
  opacity: 0.3;
  border-radius: 2px;
  filter: blur(2px);
}

.progress-thumb {
  position: absolute;
  width: 10px;
  height: 10px;
  background: var(--accent);
  border-radius: 50%;
  transform: translate(-50%, 0) scale(0);
  transition: transform 0.15s ease, opacity 0.15s ease;
  opacity: 0;
  z-index: 2;
  box-shadow: 0 0 6px rgba(0, 0, 0, 0.3);
}

.progress-thumb.visible {
  transform: translate(-50%, 0) scale(1);
  opacity: 1;
}

.hover-tooltip {
  position: absolute;
  bottom: 100%;
  transform: translateX(-50%);
  margin-bottom: 8px;
  padding: 3px 8px;
  background: rgba(20, 18, 16, 0.95);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 4px;
  font-size: 10px;
  color: var(--text-secondary);
  white-space: nowrap;
  pointer-events: none;
  z-index: 10;
}

.progress-times {
  display: flex;
  justify-content: space-between;
  font-size: 10px;
  color: var(--text-tertiary);
  margin-top: 4px;
  padding: 0 2px;
}
</style>
