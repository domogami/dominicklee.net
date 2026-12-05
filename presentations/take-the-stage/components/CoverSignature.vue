<script setup lang="ts">
import { inject, ref } from 'vue'
import { slideVisibleKey } from '../composables/useSlideVisibility'
import DomLeeMark from './DomLeeMark.vue'

const visible = inject(slideVisibleKey, ref(false))
const replayKey = ref(0)

function replay(event: MouseEvent) {
  replayKey.value += 1

  // Resume Slidev's navigation shortcuts after a pointer click.
  if (event.detail > 0)
    (event.currentTarget as HTMLButtonElement).blur()
}
</script>

<template>
  <div class="cover-signature cover-mark">
    <DomLeeMark :animate="visible" :replay-key="replayKey" />
    <button
      v-if="visible"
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
  display: grid;
  grid-template-columns: minmax(0, 1fr) 28px;
  align-items: center;
  gap: 8px;
}

.signature-replay {
  display: grid;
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
