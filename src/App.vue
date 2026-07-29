<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { invoke } from '@tauri-apps/api/core'
import { open } from '@tauri-apps/plugin-dialog'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { WebviewWindow } from '@tauri-apps/api/webviewWindow'
import { usePlayerStore } from './stores/player'
import { eventBus, EVENTS } from './utils/eventBus'
import { useEqualizer } from './composables/useEqualizer'
import { useTheme } from './composables/useTheme'
import type { Track } from './types/player'
import TitleBar from './components/TitleBar.vue'
import SongInfo from './components/SongInfo.vue'
import LyricsDisplay from './components/LyricsDisplay.vue'
import EqPanel from './components/EqPanel.vue'
import PlayerControls from './components/PlayerControls.vue'
import ProgressBar from './components/ProgressBar.vue'
import VolumeControl from './components/VolumeControl.vue'
import PlaylistPanel from './components/PlaylistPanel.vue'
import OnlineMusic from './components/OnlineMusic.vue'
import ContextMenu from './components/ContextMenu.vue'

const playerStore = usePlayerStore()
const eq = useEqualizer()
const theme = useTheme()
const isDragging = ref(false)
let currentAudio: HTMLAudioElement | null = null
const unlisteners: (() => void)[] = []
const SUPPORTED_EXTS = ['mp3', 'wav', 'flac', 'ogg', 'aac', 'm4a', 'wma', 'opus']

const initialized = !!(window as unknown as Record<string, unknown>).__airplay3_loaded

const eqBands = computed(() => eq.gains.value)
const eqEnabled = computed(() => eq.enabled.value)
const eqVisible = computed(() => eq.visible.value)
const showOnline = ref(false)
const showContextMenu = ref(false)
const contextMenuX = ref(0)
const contextMenuY = ref(0)

function onContextMenu(e: MouseEvent) {
  e.preventDefault()
  contextMenuX.value = e.clientX
  contextMenuY.value = e.clientY
  showContextMenu.value = true
}

function closeContextMenu() {
  showContextMenu.value = false
}

async function openAboutWindow() {
  showContextMenu.value = false
  const existing = await WebviewWindow.getByLabel('about')
  if (existing) {
    await existing.show()
    await existing.setFocus()
    return
  }
  new WebviewWindow('about', {
    url: '/about.html',
    title: 'About AirPlay3',
    width: 440,
    height: 500,
    decorations: false,
    transparent: true,
    center: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
  })
}

async function openFilePicker() {
  const selected = await open({
    multiple: true,
    filters: [{ name: 'Audio', extensions: SUPPORTED_EXTS }],
  })
  if (!selected) return
  const paths = Array.isArray(selected) ? selected : [selected]
  await loadFilesFromPaths(paths)
}

function isDuplicate(filePath: string): boolean {
  return playerStore.playlist.some(
    (t) => t.path.toLowerCase() === filePath.toLowerCase(),
  )
}

async function playTrack(track: Track) {
  if (!track) return
  if (currentAudio) {
    currentAudio.pause()
    currentAudio.removeEventListener('timeupdate', onTimeUpdate)
    currentAudio.removeEventListener('ended', onEnded)
    currentAudio.removeEventListener('loadedmetadata', onMetadata)
  }

  let audioSrc = track.path
  if (!audioSrc.startsWith('data:') && !audioSrc.startsWith('blob:')) {
    audioSrc = await invoke<string>('read_file_as_data_url', { filePath: audioSrc })
  }

  const el = new Audio()
  el.src = audioSrc
  el.volume = playerStore.volume
  currentAudio = el

  eq.init(el)

  playerStore.play(track)
  savePlayerState()
  el.addEventListener('loadedmetadata', onMetadata)
  el.addEventListener('timeupdate', onTimeUpdate)
  el.addEventListener('ended', onEnded)
  el.play().catch(() => {})
}

function onMetadata() {
  if (!currentAudio || !playerStore.currentTrack) return
  playerStore.currentTrack.duration = currentAudio.duration
  playerStore.duration = currentAudio.duration
}

function onTimeUpdate() {
  if (currentAudio) playerStore.currentTime = currentAudio.currentTime
}

function onEnded() {
  playerStore.next()
  if (playerStore.currentTrack) playTrack(playerStore.currentTrack)
}

function handleRemoveTrack(trackId: number) {
  const wasPlaying = playerStore.currentTrack?.id === trackId
  playerStore.removeFromPlaylist(trackId)
  if (wasPlaying && playerStore.playlist.length > 0) {
    playTrack(playerStore.playlist[0])
  }
  persistPlaylist()
}

function onSongDownloaded(path: string) {
  loadFilesFromPaths([path])
}

async function persistPlaylist() {
  try {
    const tracks = playerStore.playlist.map((t) => ({
      title: t.title, artist: t.artist, album: t.album,
      duration: t.duration, path: t.path,
    }))
    await invoke('save_playlist', { tracks })
  } catch { /* silent */ }
}

async function loadSavedPlaylist() {
  try {
    const tracks = (await invoke('load_playlist')) as Array<{
      title: string; artist: string; album: string; duration: number; path: string
    }>
    for (const t of tracks) {
      let { title, artist, album, duration } = t
      if ((artist === 'Unknown Artist' || !artist) && t.path && !t.path.startsWith('data:') && !t.path.startsWith('blob:')) {
        try {
          const meta = await invoke<{
            title: string | null; artist: string | null; album: string | null; duration: number
          }>('read_audio_metadata', { filePath: t.path })
          title = meta.title || title
          artist = meta.artist || artist
          album = meta.album || album
          if (meta.duration > 0) duration = meta.duration
        } catch { /* silent */ }
      }
      playerStore.addToPlaylist({
        id: Date.now() + Math.random(),
        title, artist, album, duration, path: t.path,
      })
    }
  } catch { /* silent */ }
}

async function loadSavedVolume() {
  try {
    const vol = (await invoke('load_volume')) as number
    playerStore.setVolume(vol)
  } catch { /* silent */ }
}

async function loadFilesFromPaths(paths: string[]) {
  let addedFirst = false
  for (const filePath of paths) {
    const ext = filePath.split('.').pop()?.toLowerCase() ?? ''
    if (!SUPPORTED_EXTS.includes(ext)) continue
    const fileName = filePath.split(/[/\\]/).pop() ?? filePath
    const name = fileName.replace(/\.[^.]+$/, '')
    if (isDuplicate(filePath)) continue

    const metadata = await invoke<{
      title: string | null; artist: string | null; album: string | null; duration: number
    }>('read_audio_metadata', { filePath }).catch(() => null)

    const track: Track = {
      id: Date.now() + Math.random(),
      title: metadata?.title || name,
      artist: metadata?.artist || 'Unknown Artist',
      album: metadata?.album || 'Unknown Album',
      duration: metadata?.duration || 0,
      path: filePath,
    }
    playerStore.addToPlaylist(track)
    if (!playerStore.currentTrack && !addedFirst) {
      playTrack(track)
      addedFirst = true
    }
  }
  persistPlaylist()
}

async function setupDragDrop() {
  const unlisten = await getCurrentWindow().onDragDropEvent((event) => {
    if (event.payload.type === 'enter') {
      isDragging.value = true
    } else if (event.payload.type === 'over') {
      isDragging.value = true
    } else if (event.payload.type === 'drop') {
      isDragging.value = false
      const paths = event.payload.paths
      if (paths && paths.length > 0) loadFilesFromPaths(paths)
    } else if (event.payload.type === 'leave') {
      isDragging.value = false
    }
  })
  unlisteners.push(unlisten)
}

function onPlayTrack(track: unknown) {
  if (track && typeof track === 'object' && 'id' in track) {
    playTrack(track as Track)
  }
}

function onTogglePlay() {
  if (!currentAudio) return
  if (playerStore.playing) currentAudio.play().catch(() => {})
  else currentAudio.pause()
  savePlayerState()
}

watch(() => playerStore.volume, (vol) => {
  if (currentAudio) {
    currentAudio.volume = vol
    savePlayerState()
  }
})

watch(() => playerStore.shuffle, () => {
  if (currentAudio) savePlayerState()
})

async function savePlayerState() {
  try {
    await invoke('save_player_state', {
      currentTrackId: playerStore.currentTrack?.id ?? null,
      currentTrackTitle: playerStore.currentTrack?.title ?? null,
      currentTrackArtist: playerStore.currentTrack?.artist ?? null,
      currentTrackPath: playerStore.currentTrack?.path ?? null,
      shuffle: playerStore.shuffle,
      volume: playerStore.volume,
      currentTime: playerStore.currentTime,
    })
  } catch { /* silent */ }
}

async function loadPlayerState() {
  try {
    const state = await invoke<{
      current_track_id: number | null
      current_track_title: string | null
      current_track_artist: string | null
      current_track_path: string | null
      shuffle: boolean
      volume: number
      current_time: number
    }>('load_player_state')

    playerStore.shuffle = state.shuffle
    playerStore.setVolume(state.volume)

    if (state.current_track_path && state.current_track_title) {
      let track = playerStore.playlist.find(
        (t) => t.path === state.current_track_path,
      )
      if (!track) {
        track = {
          id: Date.now() + Math.random(),
          title: state.current_track_title,
          artist: state.current_track_artist || 'Unknown Artist',
          album: 'Unknown Album',
          duration: 0,
          path: state.current_track_path,
        }
        playerStore.addToPlaylist(track)
      }
      playerStore.play(track)
      await playTrack(track)
      if (state.current_time > 0 && currentAudio) {
        const seekOnce = () => {
          if (currentAudio && currentAudio.readyState >= 1) {
            currentAudio.currentTime = state.current_time
            playerStore.currentTime = state.current_time
          }
        }
        if (currentAudio.readyState >= 1) {
          seekOnce()
        } else {
          currentAudio.addEventListener('loadedmetadata', seekOnce, { once: true })
        }
      }
    }
  } catch { /* silent */ }
}

onMounted(async () => {
  eventBus.on(EVENTS.PLAY_TRACK, onPlayTrack)
  eventBus.on(EVENTS.TOGGLE_PLAY, onTogglePlay)
  document.addEventListener('contextmenu', onContextMenu)
  document.addEventListener('click', closeContextMenu)
  if (!initialized) {
    ;(window as unknown as Record<string, unknown>).__airplay3_loaded = true
    await loadSavedVolume()
    await loadSavedPlaylist()
    await eq.loadEq()
    await loadPlayerState()
  }
  await setupDragDrop()
})

onUnmounted(() => {
  eventBus.off(EVENTS.PLAY_TRACK, onPlayTrack)
  eventBus.off(EVENTS.TOGGLE_PLAY, onTogglePlay)
  document.removeEventListener('contextmenu', onContextMenu)
  document.removeEventListener('click', closeContextMenu)
  unlisteners.forEach((fn) => fn())
  eq.destroy()
  if (currentAudio) currentAudio.pause()
})
</script>

<template>
  <div class="app-container">
    <TitleBar :theme-name="theme.currentThemeName.value" @toggle-theme="theme.toggleTheme" />
    <div class="main-content">
      <Transition name="drop">
        <div v-show="isDragging" class="drop-overlay">
          <div class="drop-content">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" width="32" height="32">
              <path d="M12 3v12M8 11l4 4 4-4M4 17v2a2 2 0 002 2h12a2 2 0 002-2v-2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <div class="drop-text">Drop audio files here</div>
          </div>
        </div>
      </Transition>
      <div class="left-panel">
        <SongInfo :key="playerStore.currentTrack?.id ?? 'empty'" />
        <div class="controls-row"><PlayerControls /></div>
        <ProgressBar />
        <VolumeControl />
        <LyricsDisplay />
        <div class="eq-toggle-row">
          <button class="eq-show-btn" @click="eq.toggleVisible()">
            {{ eqVisible ? '▾ Hide EQ' : '▸ EQ' }}
          </button>
          <button class="eq-show-btn" @click="showOnline = !showOnline">
            {{ showOnline ? '▾ Hide Hot' : '▸ Hot Music' }}
          </button>
        </div>
        <Transition name="expand">
          <EqPanel
            v-show="eqVisible"
            :eq-bands="eqBands"
            :eq-enabled="eqEnabled"
            @band-change="(i, g) => eq.setBandGain(i, g)"
            @toggle="(v) => eq.setEnabled(v)"
            @reset="() => eq.reset()"
            @preset="(n) => eq.setPreset(n)"
          />
        </Transition>
        <Transition name="expand">
          <OnlineMusic v-show="showOnline" @song-downloaded="onSongDownloaded" />
        </Transition>
      </div>
      <div class="divider"></div>
      <PlaylistPanel @add-files="openFilePicker" @remove-track="handleRemoveTrack" />
    </div>
    <ContextMenu :visible="showContextMenu" :x="contextMenuX" :y="contextMenuY" @about="openAboutWindow" />
  </div>
</template>

<style>
/* Drop overlay animation */
.drop-enter-active,
.drop-leave-active {
  transition: opacity 0.2s ease;
}

.drop-enter-from,
.drop-leave-to {
  opacity: 0;
}

/* Expand animation for panels */
.expand-enter-active {
  transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.expand-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}

.expand-enter-from,
.expand-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
