<script setup lang="ts">
defineEmits<{
  about: []
}>()

defineProps<{
  visible: boolean
  x: number
  y: number
}>()
</script>

<template>
  <Transition name="ctx">
    <div
      v-if="visible"
      class="context-menu"
      :style="{ left: x + 'px', top: y + 'px' }"
      @click.stop
    >
      <div class="menu-item" @click="$emit('about')">
        <span class="menu-icon">♫</span>
        About AirPlay3
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.context-menu {
  position: fixed;
  background: rgba(18, 16, 14, 0.97);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 10px;
  padding: 4px;
  min-width: 170px;
  z-index: 10001;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(16px);
}

.menu-item {
  padding: 8px 14px;
  font-size: 12px;
  color: var(--text-primary);
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.12s;
  display: flex;
  align-items: center;
  gap: 8px;
}

.menu-item:hover {
  background: var(--accent-bg);
  color: var(--accent);
}

.menu-icon {
  font-size: 14px;
  color: var(--accent);
  opacity: 0.7;
}

.ctx-enter-active {
  transition: opacity 0.12s ease, transform 0.12s ease;
}

.ctx-leave-active {
  transition: opacity 0.08s ease, transform 0.08s ease;
}

.ctx-enter-from,
.ctx-leave-to {
  opacity: 0;
  transform: scale(0.95) translateY(-4px);
}
</style>
