<script setup lang="ts">
import { ref } from 'vue'
import { invoke } from '@tauri-apps/api/core'

const emit = defineEmits<{
  songDownloaded: [path: string]
}>()

interface Song {
  id: string
  title: string
  artist: string
  play_id: string
  play_url: string
  cached: boolean
}

const songs = ref<Song[]>([])
const loading = ref(false)
const downloading = ref<string | null>(null)
const error = ref('')
const loadProgress = ref('')

async function loadAll() {
  if (loading.value) return
  loading.value = true
  error.value = ''
  songs.value = []
  for (let page = 1; page <= 10; page++) {
    loadProgress.value = `Loading page ${page} / 10…`
    try {
      const result = await invoke<Song[]>('fetch_hot_songs', { page })
      songs.value.push(...result)
      if (result.length === 0) break
    } catch (e) {
      error.value = String(e)
      break
    }
  }
  loadProgress.value = ''
  loading.value = false
}

async function downloadAndPlay(song: Song) {
  if (song.cached) {
    emit('songDownloaded', `/cached/${song.title}-${song.artist}.mp3`)
    return
  }
  downloading.value = song.id
  try {
    const path = await invoke<string>('download_song', {
      songId: song.id,
      title: song.title,
      artist: song.artist,
    })
    song.cached = true
    emit('songDownloaded', path)
  } catch (e) {
    error.value = String(e)
  } finally {
    downloading.value = null
  }
}
</script>

<template>
  <div class="online-panel panel">
    <div class="online-header">
      <span class="online-title">Hot Music</span>
      <button class="online-btn" @click="loadAll" :disabled="loading">
        {{ loading ? loadProgress || 'Loading…' : 'Refresh' }}
      </button>
    </div>

    <div v-if="error" class="online-error">{{ error }}</div>

    <div v-if="loading && songs.length === 0" class="online-progress">
      <div class="online-spinner"></div>
      <span>{{ loadProgress }}</span>
    </div>

    <div class="online-list" v-if="songs.length > 0">
      <div
        v-for="song in songs"
        :key="song.id"
        class="online-item"
        @click="downloadAndPlay(song)"
      >
        <div class="online-item-info">
          <span class="online-item-title">{{ song.title }}</span>
          <span class="online-item-artist" v-if="song.artist">{{ song.artist }}</span>
        </div>
        <button
          v-if="!song.cached"
          class="online-download-btn"
          :disabled="downloading === song.id"
        >
          <svg v-if="downloading !== song.id" viewBox="0 0 16 16" fill="currentColor" width="12" height="12">
            <path d="M8 1v10M4 8l4 4 4-4M2 14h12" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <span v-else class="downloading-dot">…</span>
        </button>
        <span v-else class="online-cached">
          <svg viewBox="0 0 16 16" fill="currentColor" width="12" height="12">
            <path d="M3 8l4 4 6-8" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </span>
      </div>
    </div>

    <div v-else-if="!loading" class="online-empty">
      Click "Refresh" to load hot songs
    </div>
  </div>
</template>

<style scoped>
.online-panel {
  margin: 0 12px 12px;
  padding: 12px;
  max-height: 240px;
  display: flex;
  flex-direction: column;
}

.online-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.online-title {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.online-btn {
  padding: 4px 12px;
  background: var(--accent-bg);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  color: var(--accent);
  font-family: inherit;
  font-size: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.online-btn:hover {
  background: var(--accent-bg);
  filter: brightness(1.2);
}

.online-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.online-error {
  font-size: 10px;
  color: #e05555;
  margin-bottom: 8px;
  padding: 6px 10px;
  background: rgba(224, 85, 85, 0.08);
  border-radius: 6px;
}

.online-progress {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 0;
  font-size: 11px;
  color: var(--accent);
}

.online-spinner {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.06);
  border-top-color: var(--accent);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
  flex-shrink: 0;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.online-list {
  flex: 1;
  overflow-y: auto;
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.06) transparent;
}

.online-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 8px;
  cursor: pointer;
  border-radius: 6px;
  transition: background 0.15s;
}

.online-item:hover {
  background: rgba(255, 255, 255, 0.03);
}

.online-item-info {
  flex: 1;
  min-width: 0;
}

.online-item-title {
  font-size: 12px;
  color: var(--text-primary);
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
}

.online-item-artist {
  font-size: 10px;
  color: var(--text-tertiary);
  line-height: 1.3;
}

.online-download-btn {
  width: 26px;
  height: 26px;
  border: none;
  background: rgba(255, 255, 255, 0.04);
  color: var(--text-secondary);
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.online-download-btn:hover {
  background: var(--accent-bg);
  color: var(--accent);
}

.online-download-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.downloading-dot {
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 1; }
}

.online-cached {
  font-size: 12px;
  color: #6bba8a;
  flex-shrink: 0;
  width: 26px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.online-empty {
  font-size: 11px;
  color: var(--text-tertiary);
  text-align: center;
  padding: 24px 0;
}
</style>
