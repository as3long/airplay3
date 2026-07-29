<script setup lang="ts">
import { usePlayerStore } from '@/stores/player'
import { eventBus, EVENTS } from '@/utils/eventBus'

const playerStore = usePlayerStore()

function prev() {
  playerStore.previous()
  if (playerStore.currentTrack) eventBus.emit(EVENTS.PLAY_TRACK, playerStore.currentTrack)
}

function toggle() {
  playerStore.toggle()
  eventBus.emit(EVENTS.TOGGLE_PLAY)
}

function next() {
  playerStore.next()
  if (playerStore.currentTrack) eventBus.emit(EVENTS.PLAY_TRACK, playerStore.currentTrack)
}

function toggleShuffle() {
  playerStore.toggleShuffle()
}
</script>

<template>
  <div class="player-controls">
    <button
      class="ctrl-btn shuffle"
      :class="{ active: playerStore.shuffle }"
      @click="toggleShuffle"
      :title="playerStore.shuffle ? 'Shuffle On' : 'Shuffle Off'"
    >
      <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15">
        <path d="M10.59 9.17L5.41 4 4 5.41l5.17 5.17 1.42-1.41zM14.5 4l2.04 2.04L4 18.59 5.41 20 17.96 7.46 20 9.5V4h-5.5zm.33 9.41l-1.41 1.41 3.13 3.13L14.5 20H20v-5.5l-2.04 2.04-3.16-3.13z"/>
      </svg>
    </button>

    <button class="ctrl-btn" @click="prev" title="Previous">
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z"/>
      </svg>
    </button>

    <button class="ctrl-btn play-btn" @click="toggle" :title="playerStore.playing ? 'Pause' : 'Play'">
      <div class="play-btn-inner">
        <svg v-if="!playerStore.playing" viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
          <path d="M8 5v14l11-7z"/>
        </svg>
        <svg v-else viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
          <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
        </svg>
      </div>
    </button>

    <button class="ctrl-btn" @click="next" title="Next">
      <svg viewBox="0 0 24 24" fill="currentColor" width="18" height="18">
        <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z"/>
      </svg>
    </button>
  </div>
</template>

<style scoped>
.player-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.ctrl-btn {
  width: 34px;
  height: 34px;
  border: none;
  background: transparent;
  color: var(--text-secondary);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.ctrl-btn:hover {
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-primary);
}

.ctrl-btn.shuffle {
  width: 30px;
  height: 30px;
}

.ctrl-btn.shuffle.active {
  color: var(--accent);
}

.play-btn {
  width: 48px;
  height: 48px;
  margin: 0 4px;
}

.play-btn-inner {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: var(--accent);
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--bg-main);
  transition: all 0.2s ease;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.3);
}

.play-btn:hover .play-btn-inner {
  filter: brightness(1.1);
  transform: scale(1.04);
}

.play-btn:active .play-btn-inner {
  transform: scale(0.96);
}
</style>
