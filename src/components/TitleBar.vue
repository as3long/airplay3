<script setup lang="ts">
import { getCurrentWindow } from '@tauri-apps/api/window'
import { usePlayerStore } from '@/stores/player'

const props = defineProps<{
  themeName: string
}>()

const emit = defineEmits<{
  toggleTheme: []
}>()

const playerStore = usePlayerStore()
const appWindow = getCurrentWindow()

const themeLabels: Record<string, string> = {
  amber: 'Amber',
  jade: 'Jade',
  dusk: 'Dusk',
  rose: 'Rose',
}

async function minimize() {
  await appWindow.minimize()
}

async function toggleMaximize() {
  await appWindow.toggleMaximize()
}

async function close() {
  await appWindow.close()
}
</script>

<template>
  <div class="title-bar" data-tauri-drag-region>
    <div class="title-left" data-tauri-drag-region>
      <span class="title-logo">♫</span>
      <span class="title-text">AirPlay3</span>
    </div>

    <div class="track-marquee" v-if="playerStore.currentTrack" data-tauri-drag-region>
      <span class="marquee-title">{{ playerStore.currentTrack.title }}</span>
      <span class="marquee-sep">·</span>
      <span class="marquee-artist">{{ playerStore.currentTrack.artist }}</span>
    </div>
    <div class="track-marquee idle" v-else data-tauri-drag-region>
      No track playing
    </div>

    <div class="controls">
      <button
        class="theme-btn"
        @click="emit('toggleTheme')"
        :title="'Theme: ' + (themeLabels[props.themeName] || props.themeName)"
      >
        <span class="theme-dot" :class="props.themeName"></span>
      </button>
      <button class="win-btn" @click="minimize" title="Minimize">
        <svg viewBox="0 0 12 12" width="10" height="10">
          <line x1="1" y1="6" x2="11" y2="6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
        </svg>
      </button>
      <button class="win-btn" @click="toggleMaximize" title="Maximize">
        <svg viewBox="0 0 12 12" width="10" height="10">
          <rect x="1.5" y="1.5" width="9" height="9" rx="1.5" stroke="currentColor" stroke-width="1.2" fill="none"/>
        </svg>
      </button>
      <button class="win-btn close" @click="close" title="Close">
        <svg viewBox="0 0 12 12" width="10" height="10">
          <line x1="2" y1="2" x2="10" y2="10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
          <line x1="10" y1="2" x2="2" y2="10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
        </svg>
      </button>
    </div>
  </div>
</template>

<style scoped>
.title-bar {
  height: 38px;
  background: var(--bg-titlebar);
  display: flex;
  align-items: center;
  padding: 0 14px;
  user-select: none;
  -webkit-user-select: none;
  flex-shrink: 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
  backdrop-filter: blur(12px);
}

.title-left {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
}

.title-logo {
  font-size: 14px;
  color: var(--accent);
  line-height: 1;
}

.title-text {
  font-weight: 600;
  font-size: 12px;
  color: var(--accent);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.track-marquee {
  flex: 1;
  font-size: 11px;
  color: var(--text-secondary);
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 16px;
}

.track-marquee.idle {
  color: var(--text-tertiary);
  font-style: italic;
}

.marquee-title {
  color: var(--text-primary);
  font-weight: 500;
}

.marquee-sep {
  margin: 0 6px;
  color: var(--text-tertiary);
}

.marquee-artist {
  color: var(--text-secondary);
}

.controls {
  display: flex;
  gap: 1px;
  align-items: center;
  flex-shrink: 0;
}

.theme-btn {
  width: 28px;
  height: 28px;
  border: none;
  background: transparent;
  cursor: pointer;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 6px;
  transition: background 0.15s;
}

.theme-btn:hover {
  background: rgba(255, 255, 255, 0.06);
}

.theme-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  transition: background 0.2s;
}

.theme-dot.amber { background: #d4915e; }
.theme-dot.jade { background: #6bba8a; }
.theme-dot.dusk { background: #9b8ec4; }
.theme-dot.rose { background: #c4788a; }

.win-btn {
  width: 30px;
  height: 30px;
  border: none;
  background: transparent;
  color: var(--text-tertiary);
  cursor: pointer;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.win-btn:hover {
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-secondary);
}

.win-btn.close:hover {
  background: rgba(200, 60, 60, 0.7);
  color: #fff;
}
</style>
