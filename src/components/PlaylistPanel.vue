<script setup lang="ts">
import { computed } from 'vue'
import { usePlayerStore } from '@/stores/player'
import { eventBus, EVENTS } from '@/utils/eventBus'

const emit = defineEmits<{
  addFiles: []
  removeTrack: [trackId: number]
}>()

const playerStore = usePlayerStore()

const totalDuration = computed(() => {
  const total = playerStore.playlist.reduce((sum, t) => sum + t.duration, 0)
  const hours = Math.floor(total / 3600)
  const mins = Math.floor((total % 3600) / 60)
  const secs = Math.floor(total % 60)
  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }
  return `${mins}:${secs.toString().padStart(2, '0')}`
})

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

function selectTrack(trackId: number) {
  const track = playerStore.playlist.find((t) => t.id === trackId)
  if (track) eventBus.emit(EVENTS.PLAY_TRACK, track)
}

function getTrackIndex(trackId: number): number {
  return playerStore.playlist.findIndex((t) => t.id === trackId) + 1
}
</script>

<template>
  <div class="playlist-panel panel">
    <div class="playlist-header">
      <div class="header-left">
        <span class="playlist-title">Playlist</span>
        <span class="playlist-count">{{ playerStore.playlist.length }}</span>
      </div>
      <button class="add-btn" @click="emit('addFiles')" title="Add files">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14" stroke-linecap="round">
          <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
        </svg>
      </button>
    </div>

    <div class="playlist-list">
      <div v-if="playerStore.playlist.length === 0" class="playlist-empty">
        <div class="empty-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" width="32" height="32">
            <path d="M9 18V5l12-2v13"/>
            <circle cx="6" cy="18" r="3"/>
            <circle cx="18" cy="16" r="3"/>
          </svg>
        </div>
        <div class="empty-hint">Drop audio files here</div>
        <button class="add-files-btn" @click="emit('addFiles')">+ Add Files</button>
      </div>
      <div
        v-for="track in playerStore.playlist"
        :key="track.id"
        class="playlist-item"
        :class="{ active: track.id === playerStore.currentTrack?.id }"
        @click="selectTrack(track.id)"
      >
        <span class="item-index">{{ getTrackIndex(track.id) }}</span>
        <div class="item-info">
          <span class="item-title">{{ track.title }}</span>
          <span class="item-artist">{{ track.artist }}</span>
        </div>
        <span class="item-duration mono">{{ formatDuration(track.duration) }}</span>
        <button class="remove-btn" @click.stop="emit('removeTrack', track.id)" title="Remove">
          <svg viewBox="0 0 12 12" width="10" height="10">
            <line x1="2" y1="2" x2="10" y2="10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
            <line x1="10" y1="2" x2="2" y2="10" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
          </svg>
        </button>
      </div>
    </div>

    <div class="playlist-footer">
      <span class="footer-count mono">{{ playerStore.playlist.length }} tracks</span>
      <span class="footer-duration mono">{{ totalDuration }}</span>
    </div>
  </div>
</template>

<style scoped>
.playlist-panel {
  display: flex;
  flex-direction: column;
  margin: 8px 12px 12px 0;
  width: 260px;
  flex-shrink: 0;
}

.playlist-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px 10px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.04);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.playlist-title {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.playlist-count {
  font-size: 10px;
  color: var(--text-tertiary);
  background: rgba(255, 255, 255, 0.04);
  padding: 1px 6px;
  border-radius: 10px;
}

.add-btn {
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 5px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.add-btn:hover {
  background: rgba(255, 255, 255, 0.06);
  color: var(--accent);
}

.playlist-list {
  flex: 1;
  overflow-y: auto;
  padding: 4px 0;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.06) transparent;
}

.playlist-list::-webkit-scrollbar {
  width: 4px;
}

.playlist-list::-webkit-scrollbar-track {
  background: transparent;
}

.playlist-list::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.06);
  border-radius: 2px;
}

.playlist-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 0;
  gap: 12px;
}

.empty-icon {
  color: var(--text-tertiary);
  opacity: 0.3;
}

.empty-hint {
  font-size: 12px;
  color: var(--text-tertiary);
}

.add-files-btn {
  padding: 7px 18px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.add-files-btn:hover {
  background: var(--accent-bg);
  border-color: var(--accent);
  color: var(--accent);
}

.playlist-item {
  display: flex;
  align-items: center;
  padding: 7px 14px;
  cursor: pointer;
  transition: background 0.15s;
  gap: 10px;
}

.playlist-item:hover {
  background: rgba(255, 255, 255, 0.03);
}

.playlist-item.active {
  background: var(--accent-bg);
  border-left: 2px solid var(--accent);
  padding-left: 12px;
}

.item-index {
  font-size: 10px;
  color: var(--text-tertiary);
  width: 18px;
  text-align: right;
  flex-shrink: 0;
  font-variant-numeric: tabular-nums;
}

.playlist-item.active .item-index {
  color: var(--accent);
}

.item-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.item-title {
  font-size: 12px;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.playlist-item.active .item-title {
  color: var(--accent);
  font-weight: 500;
}

.item-artist {
  font-size: 10px;
  color: var(--text-tertiary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.item-duration {
  font-size: 10px;
  color: var(--text-tertiary);
  flex-shrink: 0;
}

.remove-btn {
  opacity: 0;
  background: none;
  border: none;
  color: var(--text-tertiary);
  cursor: pointer;
  padding: 3px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.15s;
}

.playlist-item:hover .remove-btn {
  opacity: 0.6;
}

.remove-btn:hover {
  opacity: 1 !important;
  color: #e05555;
  background: rgba(224, 85, 85, 0.1);
}

.playlist-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.04);
  font-size: 10px;
  color: var(--text-tertiary);
}
</style>
