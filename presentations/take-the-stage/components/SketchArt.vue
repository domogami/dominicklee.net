<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  name: string
  tone?: 'light' | 'dark' | 'hybrid'
  alt?: string
}>(), {
  tone: 'hybrid',
  alt: '',
})

// Only the bundled, editable SVG sources are rendered inline.
const sketches = import.meta.glob<string>('../assets/sketches/*.svg', {
  eager: true,
  query: '?raw',
  import: 'default',
})
const vector = computed(() => sketches[`../assets/sketches/${props.name}.svg`])
const rasterSrc = computed(() => import.meta.env.BASE_URL + `illustrations/${props.name}.webp`)
</script>

<template>
  <div
    v-if="vector"
    class="deck-sketch deck-sketch--vector"
    :data-tone="tone"
    :role="alt ? 'img' : undefined"
    :aria-label="alt || undefined"
    :aria-hidden="alt ? undefined : true"
    v-html="vector"
  />
  <img v-else class="deck-sketch" :src="rasterSrc" :alt="alt" draggable="false">
</template>
