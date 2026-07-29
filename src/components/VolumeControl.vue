<script setup lang="ts">
import { computed } from 'vue'
import { usePlayerStore } from '@/stores/player'

const playerStore = usePlayerStore()
const volumePercent = computed(() => Math.round(playerStore.volume * 100))

function handleVolumeChange(event: Event) {
  const target = event.target as HTMLInputElement
  playerStore.setVolume(parseFloat(target.value) / 100)
}

function toggleMute() {
  playerStore.setVolume(playerStore.volume > 0 ? 0 : 0.7)
}
</script>

<template>
  <div class="volume-control">
    <button class="vol-icon" @click="toggleMute" :title="playerStore.volume > 0 ? 'Mute' : 'Unmute'">
      <svg v-if="playerStore.volume === 0" viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
        <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z"/>
      </svg>
      <svg v-else-if="playerStore.volume < 0.5" viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
        <path d="M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L7 9H5z"/>
      </svg>
      <svg v-else viewBox="0 0 24 24" fill="currentColor" width="14" height="14">
        <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/>
      </svg>
    </button>
    <div class="slider-track">
      <input
        type="range"
        class="volume-slider"
        min="0"
        max="100"
        :value="volumePercent"
        @input="handleVolumeChange"
      />
      <div class="slider-fill" :style="{ width: volumePercent + '%' }"></div>
    </div>
    <span class="vol-text mono">{{ volumePercent }}</span>
  </div>
</template>

<style scoped>
.volume-control {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 16px;
}

.vol-icon {
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  display: flex;
  align-items: center;
  padding: 2px;
  transition: color 0.15s;
}

.vol-icon:hover {
  color: var(--text-secondary);
}

.slider-track {
  flex: 1;
  position: relative;
  height: 16px;
  display: flex;
  align-items: center;
}

.volume-slider {
  width: 100%;
  height: 3px;
  -webkit-appearance: none;
  appearance: none;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 2px;
  outline: none;
  cursor: pointer;
  position: relative;
  z-index: 2;
}

.volume-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 10px;
  height: 10px;
  background: var(--text-secondary);
  border-radius: 50%;
  cursor: pointer;
  transition: background 0.15s, transform 0.15s;
}

.volume-slider:hover::-webkit-slider-thumb {
  background: var(--accent);
  transform: scale(1.2);
}

.slider-fill {
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  height: 3px;
  background: var(--accent);
  border-radius: 2px;
  pointer-events: none;
  z-index: 1;
  opacity: 0.6;
}

.vol-text {
  font-size: 10px;
  color: var(--text-tertiary);
  min-width: 24px;
  text-align: right;
}
</style>
