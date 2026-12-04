<script setup lang="ts">
const marks = {
  vim: { file: 'vim.svg', tint: 'sage' },
  vimium: { file: 'vimium.png', tint: 'blue' },
  aerospace: { file: 'aerospace.png', tint: 'sage' },
  sketchybar: { text: 'SB', tint: 'peach' },
  obsidian: { file: 'obsidian.svg', tint: 'lavender' },
  actions: { file: 'github-actions.svg', tint: 'blue' },
}

defineProps<{ name: keyof typeof marks }>()

const base = import.meta.env.BASE_URL
</script>

<template>
  <span class="tool-mark" :data-tint="marks[name].tint" aria-hidden="true">
    <img v-if="'file' in marks[name]" :src="base + 'tool-marks/' + marks[name].file" alt="">
    <span v-else>{{ marks[name].text }}</span>
  </span>
</template>
