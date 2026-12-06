<script setup lang="ts">
import { inject, ref } from 'vue'
import { slideVisibleKey } from '../composables/useSlideVisibility'
import SketchMotionButton from './SketchMotionButton.vue'

const visible = inject(slideVisibleKey, ref(false))
const paused = ref(false)
</script>

<template>
  <div class="slide-idle-motion" :data-motion-paused="paused ? '' : undefined">
    <slot />
    <SketchMotionButton v-if="visible" v-model="paused" />
  </div>
</template>
