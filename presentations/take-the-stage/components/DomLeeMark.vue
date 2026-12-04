<script setup lang="ts">
import { useId } from 'vue'
import { nameGlyphs, nameWidth } from '../assets/name-glyphs'

withDefaults(defineProps<{
  animate?: boolean
  quiet?: boolean
  replayKey?: string | number
  speed?: 0.5 | 1 | 1.5 | 2
  label?: string
}>(), {
  animate: true,
  quiet: false,
  replayKey: 0,
  speed: 1,
  label: 'Dom Lee.',
})

const id = useId()
const titleId = `${id}-hero-title`
const clipId = `${id}-hero-ink`
const letters = nameGlyphs.slice(0, -1)
const period = nameGlyphs[nameGlyphs.length - 1]
</script>

<template>
  <svg
    :key="`${replayKey}-${speed}-${animate}-${quiet}`"
    class="dom-lee-mark"
    :viewBox="`0 0 ${nameWidth} 108`"
    :role="label ? 'img' : undefined"
    :aria-labelledby="label ? titleId : undefined"
    :aria-hidden="label ? undefined : true"
    focusable="false"
    :data-animate="animate && !quiet ? 'true' : 'false'"
    :style="{ '--drawing-rate': 1 / speed }"
  >
    <title v-if="label" :id="titleId">{{ label }}</title>
    <defs>
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse">
        <polygon class="name-sweep" points="-600,-10 540,-10 480,118 -600,118" />
      </clipPath>
    </defs>
    <g v-for="glyph in letters" :key="glyph.d">
      <path :d="glyph.d" fill="currentColor" :clip-path="`url(#${clipId})`" />
      <path
        :d="glyph.d"
        class="name-outline"
        fill="none"
        stroke="currentColor"
        stroke-width=".65"
        pathLength="1"
      />
    </g>
    <path class="name-period" :d="period.d" />
  </svg>
</template>

<style scoped>
/* Outline, fill sweep, and period timings are from Domino UI's HeroName. */
.dom-lee-mark {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  color: var(--mark-ink, var(--dm-ink, #252b2e));
}

.name-outline {
  opacity: 0;
}

.name-period {
  fill: var(--mark-accent, var(--dm-accent, #0e7c79));
  transform-box: fill-box;
  transform-origin: center;
}

@media (prefers-reduced-motion: no-preference) {
  .dom-lee-mark[data-animate='true'] .name-outline {
    stroke-dasharray: 1;
    animation: name-outline calc(2120ms * var(--drawing-rate)) linear both;
  }

  .dom-lee-mark[data-animate='true'] .name-sweep {
    animation: name-sweep calc(660ms * var(--drawing-rate))
      cubic-bezier(.4, 0, .2, 1) calc(1320ms * var(--drawing-rate)) backwards;
  }

  .dom-lee-mark[data-animate='true'] .name-period {
    animation: name-dot calc(180ms * var(--drawing-rate)) ease-out
      calc(2060ms * var(--drawing-rate)) backwards;
  }
}

@media print {
  .dom-lee-mark[data-animate='true'] :is(.name-outline, .name-sweep, .name-period) {
    animation: none;
  }
}

@keyframes name-outline {
  0%, 7.547% {
    stroke-dashoffset: 1;
    opacity: 1;
  }

  7.547% { animation-timing-function: ease-in-out; }

  55.66%, 93.396% {
    stroke-dashoffset: 0;
    opacity: 1;
  }

  100% {
    stroke-dashoffset: 0;
    opacity: 0;
  }
}

@keyframes name-sweep {
  from { transform: translateX(-560px); }
  to { transform: translateX(0); }
}

@keyframes name-dot {
  from {
    opacity: 0;
    transform: scale(.25);
  }

  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
