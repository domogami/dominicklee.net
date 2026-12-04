<script setup lang="ts">
import { useIsSlideActive, useNav, useSlideContext } from '@slidev/client'
import { computed, ref } from 'vue'
import DomLeeMark from './DomLeeMark.vue'

const { $renderContext } = useSlideContext()
const { isPrintMode } = useNav()
const isActive = useIsSlideActive()
const replayKey = ref(0)
const interactive = computed(() => !isPrintMode.value
  && isActive.value
  && ($renderContext.value === 'slide' || $renderContext.value === 'presenter'))

function replay(event: MouseEvent) {
  replayKey.value += 1

  // Resume Slidev's navigation shortcuts after a pointer click.
  if (event.detail > 0)
    (event.currentTarget as HTMLButtonElement).blur()
}
</script>

<template>
  <div class="cover-signature cover-mark">
    <DomLeeMark :animate="interactive" :replay-key="replayKey" />
    <button
      v-if="interactive"
      type="button"
      class="signature-replay"
      aria-label="Replay Dom.Lee animation"
      title="Replay Dom.Lee animation"
      @click.stop="replay"
    >
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
        <path d="M19 7C11-2 1 6 4 15S20 25 21 13M19 2Q18 5 19 9Q15 10 12 9" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.cover-signature {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cover-signature :deep(.dom-lee-mark) {
  flex: 1;
  min-width: 0;
}

.signature-replay {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  color: var(--mark-ink, var(--dm-ink, #252b2e));
  background: transparent;
  border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
  border-radius: 50%;
  cursor: pointer;
}

.signature-replay svg {
  width: 15px;
  height: 15px;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.signature-replay:hover,
.signature-replay:focus-visible {
  color: var(--mark-accent, var(--dm-accent, #0e7c79));
  background: color-mix(in srgb, currentColor 10%, transparent);
  border-color: currentColor;
}

.signature-replay:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce), print {
  .signature-replay { display: none; }
}
</style>
