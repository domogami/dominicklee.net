<script setup lang="ts">
import { provide, shallowRef } from 'vue'
import { slideVisibleKey, useSlideVisibility } from '../composables/useSlideVisibility'

const paper = shallowRef<HTMLElement | null>(null)
const visible = useSlideVisibility(paper)
provide(slideVisibleKey, visible)
</script>

<template>
  <main
    ref="paper"
    class="slidev-layout deck-paper"
    :data-slide-visible="visible ? '' : undefined"
    :data-tone="$frontmatter.tone || 'light'"
    :data-folio="$page === 1 ? 'cover' : undefined"
  >
    <div class="deck-sheet">
      <slot />
    </div>
    <div v-if="$page > 1" class="deck-folio" aria-hidden="true">
      <span>{{ String($page).padStart(2, '0') }}</span>
    </div>
  </main>
</template>
