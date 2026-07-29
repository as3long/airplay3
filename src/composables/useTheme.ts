import { ref, readonly } from 'vue'
import type { SkinColors } from '@/types/skin'

interface Theme {
  name: string
  label: string
  colors: SkinColors
}

function cssVarName(key: string): string {
  return key.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
}

/**
 * Amber — warm, luxurious dark theme
 * Inspired by studio monitor environments and high-end audio gear
 */
const AMBER_THEME: Theme = {
  name: 'amber',
  label: 'Amber',
  colors: {
    accent: '#d4915e',
    accentHover: '#e8a56f',
    accentBg: 'rgba(212, 145, 94, 0.12)',
    bgMain: '#0e0c0b',
    bgTitlebar: 'rgba(14, 12, 11, 0.85)',
    bgPanel: 'rgba(255, 255, 255, 0.03)',
    textPrimary: '#c8beb4',
    textSecondary: '#7a706a',
    textTertiary: '#4a4440',
    border: 'rgba(255, 255, 255, 0.06)',
  },
}

/**
 * Jade — cool, calm, collected
 * Deep forest greens with mint accents
 */
const JADE_THEME: Theme = {
  name: 'jade',
  label: 'Jade',
  colors: {
    accent: '#6bba8a',
    accentHover: '#82d4a1',
    accentBg: 'rgba(107, 186, 138, 0.12)',
    bgMain: '#0a0e0c',
    bgTitlebar: 'rgba(10, 14, 12, 0.85)',
    bgPanel: 'rgba(255, 255, 255, 0.03)',
    textPrimary: '#b8c8be',
    textSecondary: '#6a7a70',
    textTertiary: '#404a44',
    border: 'rgba(255, 255, 255, 0.06)',
  },
}

/**
 * Dusk — violet/indigo twilight mood
 * Deep purple-blue with soft lavender accents
 */
const DUSK_THEME: Theme = {
  name: 'dusk',
  label: 'Dusk',
  colors: {
    accent: '#9b8ec4',
    accentHover: '#b5a7d8',
    accentBg: 'rgba(155, 142, 196, 0.12)',
    bgMain: '#0c0b10',
    bgTitlebar: 'rgba(12, 11, 16, 0.85)',
    bgPanel: 'rgba(255, 255, 255, 0.03)',
    textPrimary: '#c0bcc8',
    textSecondary: '#706a7a',
    textTertiary: '#44404a',
    border: 'rgba(255, 255, 255, 0.06)',
  },
}

/**
 * Rose — muted, warm, romantic
 * Deep wine with dusty rose accents
 */
const ROSE_THEME: Theme = {
  name: 'rose',
  label: 'Rose',
  colors: {
    accent: '#c4788a',
    accentHover: '#d8909f',
    accentBg: 'rgba(196, 120, 138, 0.12)',
    bgMain: '#0e0b0c',
    bgTitlebar: 'rgba(14, 11, 12, 0.85)',
    bgPanel: 'rgba(255, 255, 255, 0.03)',
    textPrimary: '#c8b8be',
    textSecondary: '#7a6a70',
    textTertiary: '#4a4044',
    border: 'rgba(255, 255, 255, 0.06)',
  },
}

const THEMES: Record<string, Theme> = {
  amber: AMBER_THEME,
  jade: JADE_THEME,
  dusk: DUSK_THEME,
  rose: ROSE_THEME,
}

const STORAGE_KEY = 'airplay3-theme'

export function useTheme() {
  const currentThemeName = ref<string>(AMBER_THEME.name)
  const currentTheme = ref<Theme>(AMBER_THEME)
  const themeList = ref(Object.keys(THEMES))

  function applyTheme(theme: Theme) {
    currentTheme.value = theme
    currentThemeName.value = theme.name
    const root = document.documentElement
    for (const [key, value] of Object.entries(theme.colors)) {
      root.style.setProperty(`--${cssVarName(key)}`, value)
    }
  }

  function switchTheme(name: string) {
    const theme = THEMES[name]
    if (!theme) return
    applyTheme(theme)
    localStorage.setItem(STORAGE_KEY, name)
  }

  function toggleTheme() {
    const names = Object.keys(THEMES)
    const idx = names.indexOf(currentThemeName.value)
    const next = names[(idx + 1) % names.length]
    switchTheme(next)
  }

  function initTheme() {
    const saved = localStorage.getItem(STORAGE_KEY)
    // Migrate old theme names
    const migrated = saved === 'orange' ? 'amber' : saved === 'cyan' ? 'jade' : saved === 'green' ? 'jade' : saved === 'red' ? 'rose' : saved
    const theme = migrated && THEMES[migrated] ? THEMES[migrated] : AMBER_THEME
    applyTheme(theme)
  }

  initTheme()

  return {
    currentThemeName: readonly(currentThemeName),
    currentTheme: readonly(currentTheme),
    themeList: readonly(themeList),
    switchTheme,
    toggleTheme,
  }
}
