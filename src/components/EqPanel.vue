<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{
  eqBands: readonly number[]
  eqEnabled: boolean
}>()

const emit = defineEmits<{
  bandChange: [index: number, gain: number]
  toggle: [enabled: boolean]
  reset: []
  preset: [name: string]
}>()

const showPresets = ref(false)

const presets = [
  { label: 'Flat', value: 'flat', gains: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  { label: 'Rock', value: 'rock', gains: [5, 4, 3, 1, -1, 1, 3, 4, 5, 5] },
  { label: 'Pop', value: 'pop', gains: [-1, 2, 4, 5, 4, 1, -1, -1, 2, 3] },
  { label: 'Jazz', value: 'jazz', gains: [3, 2, 1, 2, -1, -1, 0, 1, 3, 4] },
  { label: 'Classical', value: 'classical', gains: [4, 3, 2, 1, -1, -1, 0, 2, 3, 4] },
  { label: 'Bass Boost', value: 'bass', gains: [8, 6, 4, 2, 0, 0, 0, 0, 0, 0] },
  { label: 'Treble Boost', value: 'treble', gains: [0, 0, 0, 0, 0, 1, 3, 5, 7, 9] },
  { label: 'Vocal', value: 'vocal', gains: [-2, -1, 0, 3, 5, 5, 3, 1, 0, -1] },
]

const bandLabels = ['32', '64', '125', '250', '500', '1K', '2K', '4K', '8K', '16K']

function onSliderInput(index: number, event: Event) {
  const target = event.target as HTMLInputElement
  emit('bandChange', index, Number(target.value))
}

function toggleEnabled() {
  emit('toggle', !props.eqEnabled)
}

function resetBands() {
  emit('reset')
}

function selectPreset(p: typeof presets[0]) {
  showPresets.value = false
  p.gains.forEach((g, i) => emit('bandChange', i, g))
}
</script>

<template>
  <div class="eq-panel panel">
    <div class="eq-header">
      <span class="eq-title">Equalizer</span>
      <div class="eq-header-right">
        <button class="eq-toggle" :class="{ active: eqEnabled }" @click="toggleEnabled">
          <span class="toggle-dot"></span>
          <span>{{ eqEnabled ? 'ON' : 'OFF' }}</span>
        </button>
      </div>
    </div>

    <div class="eq-bands">
      <div class="eq-band-item" v-for="(label, index) in bandLabels" :key="label">
        <span class="band-value mono" :class="{ positive: eqBands[index] > 0, negative: eqBands[index] < 0 }">
          {{ eqBands[index] > 0 ? '+' : '' }}{{ eqBands[index] }}
        </span>
        <div class="band-slider-wrap">
          <div class="slider-track-vertical">
            <div class="slider-fill-vertical" :style="{
              top: (eqBands[index] >= 0 ? 50 : 50 + ((eqBands[index] / 12) * 50)) + '%',
              height: (Math.abs(eqBands[index]) / 12 * 50) + '%'
            }"></div>
          </div>
          <input
            type="range"
            class="eq-slider"
            orient="vertical"
            min="-12"
            max="12"
            step="1"
            :value="eqBands[index]"
            @input="onSliderInput(index, $event)"
          />
        </div>
        <span class="band-label">{{ label }}</span>
      </div>
    </div>

    <div class="eq-scale-bar">
      <span>+12</span>
      <span>0</span>
      <span>-12</span>
    </div>

    <div class="eq-buttons">
      <button class="eq-btn" @click="resetBands">Reset</button>
      <div class="eq-preset-wrapper">
        <button class="eq-btn preset-btn" @click="showPresets = !showPresets">
          Presets
          <svg viewBox="0 0 12 12" width="8" height="8" fill="currentColor">
            <path d="M2 4l4 4 4-4"/>
          </svg>
        </button>
        <div v-if="showPresets" class="preset-dropdown">
          <button
            v-for="p in presets"
            :key="p.value"
            @click="selectPreset(p)"
          >
            {{ p.label }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.eq-panel {
  margin: 0 12px 12px;
  padding: 14px;
  position: relative;
  overflow: visible;
}

.eq-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
}

.eq-title {
  font-size: 11px;
  font-weight: 600;
  color: var(--text-secondary);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.eq-toggle {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 12px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  color: var(--text-tertiary);
  font-family: inherit;
  font-size: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.toggle-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--text-tertiary);
  transition: all 0.2s;
}

.eq-toggle.active {
  background: var(--accent-bg);
  border-color: rgba(255, 255, 255, 0.08);
  color: var(--accent);
}

.eq-toggle.active .toggle-dot {
  background: var(--accent);
  box-shadow: 0 0 6px var(--accent);
}

.eq-bands {
  display: flex;
  justify-content: space-between;
  gap: 0;
  padding: 0 4px;
}

.eq-band-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  width: 32px;
}

.band-value {
  font-size: 9px;
  color: var(--text-tertiary);
  min-height: 14px;
  transition: color 0.15s;
}

.band-value.positive {
  color: var(--accent);
}

.band-value.negative {
  color: var(--text-secondary);
}

.band-slider-wrap {
  display: flex;
  justify-content: center;
  position: relative;
}

.slider-track-vertical {
  position: absolute;
  width: 3px;
  height: 100px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 2px;
  pointer-events: none;
}

.slider-fill-vertical {
  position: absolute;
  width: 100%;
  background: var(--accent);
  border-radius: 2px;
  opacity: 0.3;
  transition: top 0.1s ease, height 0.1s ease;
}

.eq-slider {
  -webkit-appearance: slider-vertical;
  appearance: slider-vertical;
  width: 3px;
  height: 100px;
  background: transparent;
  outline: none;
  cursor: pointer;
  position: relative;
  z-index: 2;
}

.eq-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 10px;
  height: 10px;
  background: var(--text-secondary);
  border-radius: 50%;
  cursor: pointer;
  transition: all 0.15s;
}

.eq-slider::-webkit-slider-thumb:hover {
  background: var(--accent);
  transform: scale(1.2);
  box-shadow: 0 0 8px rgba(0, 0, 0, 0.3);
}

.band-label {
  font-size: 9px;
  color: var(--text-tertiary);
  font-weight: 500;
  font-variant-numeric: tabular-nums;
}

.eq-scale-bar {
  display: flex;
  justify-content: space-between;
  padding: 6px 4px 0;
  font-size: 8px;
  color: var(--text-tertiary);
  opacity: 0.5;
  font-variant-numeric: tabular-nums;
}

.eq-buttons {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  justify-content: center;
}

.eq-btn {
  padding: 5px 14px;
  height: 26px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 16px;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 10px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s;
  white-space: nowrap;
}

.eq-btn:hover {
  background: rgba(255, 255, 255, 0.06);
  color: var(--text-primary);
}

.preset-btn {
  display: flex;
  align-items: center;
  gap: 4px;
}

.eq-preset-wrapper {
  position: relative;
}

.preset-dropdown {
  position: absolute;
  bottom: 100%;
  right: 0;
  margin-bottom: 6px;
  background: rgba(18, 16, 14, 0.97);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 8px;
  padding: 4px;
  min-width: 120px;
  z-index: 1000;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(12px);
}

.preset-dropdown button {
  display: block;
  width: 100%;
  padding: 6px 12px;
  background: none;
  border: none;
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 11px;
  text-align: left;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.1s;
}

.preset-dropdown button:hover {
  background: var(--accent-bg);
  color: var(--accent);
}
</style>
