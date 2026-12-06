<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ motion?: string }>(), {
  motion: 'illustration motion',
})
const paused = defineModel<boolean>({ required: true })
const label = computed(() => `${paused.value ? 'Play' : 'Pause'} ${props.motion}`)

function toggle(event: MouseEvent) {
  paused.value = !paused.value
  if (event.detail > 0)
    (event.currentTarget as HTMLButtonElement).blur()
}
</script>

<template>
  <button
    class="sketch-motion-toggle"
    type="button"
    :aria-label="label"
    :title="label"
    @click.stop="toggle"
    @keydown.space.stop
    @keydown.enter.stop
  >
    <svg viewBox="0 0 20 20" aria-hidden="true" fill="none">
      <path v-if="paused" d="M7 4.5 15 10 7 15.5Z" fill="currentColor" />
      <path v-else d="M7 5v10m6-10v10" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
    </svg>
  </button>
</template>
