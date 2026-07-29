<script setup lang="ts">
import { computed } from 'vue'
import { usePlayerStore } from '@/stores/player'

const playerStore = usePlayerStore()

const formattedCurrentTime = computed(() => formatTime(playerStore.currentTime))
const formattedDuration = computed(() => formatTime(playerStore.duration))

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

/** Generate a gradient based on the track title for visual variety */
const coverGradient = computed(() => {
  if (!playerStore.currentTrack) return 'linear-gradient(135deg, #1a1714, #0e0c0b)'
  const title = playerStore.currentTrack.title
  let hash = 0
  for (let i = 0; i < title.length; i++) {
    hash = ((hash << 5) - hash + title.charCodeAt(i)) | 0
  }
  const hue = ((hash % 360) + 360) % 360
  return `linear-gradient(135deg, hsl(${hue}, 25%, 18%), hsl(${(hue + 40) % 360}, 20%, 10%))`
})

const coverLetter = computed(() => {
  if (!playerStore.currentTrack) return '♪'
  return playerStore.currentTrack.title[0]?.toUpperCase() || '♪'
})
</script>

<template>
  <div class="song-info">
    <div class="cover-wrapper">
      <div class="cover-art" :style="{ background: coverGradient }">
        <span class="cover-letter">{{ coverLetter }}</span>
        <!-- Subtle vinyl ring effect -->
        <div class="cover-ring"></div>
      </div>
      <!-- Playing indicator -->
      <div v-if="playerStore.playing" class="playing-indicator">
        <span class="bar"></span>
        <span class="bar"></span>
        <span class="bar"></span>
      </div>
    </div>

    <div class="song-text">
      <div class="song-title" v-if="playerStore.currentTrack">
        {{ playerStore.currentTrack.title }}
      </div>
      <div class="song-title empty" v-else>No Track Loaded</div>

      <div class="song-artist" v-if="playerStore.currentTrack">
        {{ playerStore.currentTrack.artist }}
        <span v-if="playerStore.currentTrack.album && playerStore.currentTrack.album !== 'Unknown Album'" class="song-album">
          — {{ playerStore.currentTrack.album }}
        </span>
      </div>
      <div class="song-artist empty" v-else>Drag files or add music to begin</div>

      <div class="song-time">
        <span class="mono">{{ formattedCurrentTime }}</span>
        <span class="time-sep">/</span>
        <span class="mono">{{ formattedDuration }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.song-info {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  margin: 8px 12px;
}

.cover-wrapper {
  position: relative;
  flex-shrink: 0;
}

.cover-art {
  width: 64px;
  height: 64px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}

.cover-letter {
  font-size: 26px;
  font-weight: 700;
  color: rgba(255, 255, 255, 0.15);
  z-index: 1;
  text-transform: uppercase;
}

.cover-ring {
  position: absolute;
  inset: 8px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.04);
  pointer-events: none;
}

.playing-indicator {
  position: absolute;
  bottom: -4px;
  right: -4px;
  display: flex;
  align-items: flex-end;
  gap: 2px;
  height: 14px;
  padding: 2px 3px;
  background: var(--bg-main);
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.playing-indicator .bar {
  width: 3px;
  background: var(--accent);
  border-radius: 1px;
  animation: eq-bar 0.8s ease-in-out infinite alternate;
}

.playing-indicator .bar:nth-child(1) {
  height: 40%;
  animation-delay: 0s;
}

.playing-indicator .bar:nth-child(2) {
  height: 70%;
  animation-delay: 0.2s;
}

.playing-indicator .bar:nth-child(3) {
  height: 50%;
  animation-delay: 0.4s;
}

@keyframes eq-bar {
  0% { height: 30%; }
  100% { height: 100%; }
}

.song-text {
  flex: 1;
  min-width: 0;
}

.song-title {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.song-title.empty {
  color: var(--text-tertiary);
  font-weight: 500;
}

.song-artist {
  font-size: 12px;
  color: var(--text-secondary);
  margin-top: 3px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.song-artist.empty {
  color: var(--text-tertiary);
  font-size: 11px;
}

.song-album {
  color: var(--text-tertiary);
  font-size: 11px;
}

.song-time {
  font-size: 11px;
  color: var(--text-tertiary);
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.time-sep {
  opacity: 0.4;
  font-size: 10px;
}
</style>
