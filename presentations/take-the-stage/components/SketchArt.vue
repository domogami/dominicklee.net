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

const dominoSketches = new Set(['keyboard', 'flight', 'notebook', 'garden', 'compass'])
const src = computed(() => {
  const art = dominoSketches.has(props.name)
    ? `brand/sketches/${props.name}-${props.tone}.svg`
    : `illustrations/${props.name}.webp`

  return import.meta.env.BASE_URL + art
})
</script>

<template>
  <img class="deck-sketch" :src="src" :alt="alt" draggable="false">
</template>
