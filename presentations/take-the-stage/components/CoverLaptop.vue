<script setup lang="ts">
import { inject, onMounted, onUnmounted, ref, watch } from 'vue'
import { slideVisibleKey } from '../composables/useSlideVisibility'
import SketchArt from './SketchArt.vue'
import SketchMotionButton from './SketchMotionButton.vue'

type Tile = readonly [x: number, y: number, width: number, height: number, opacity: number]

const initial: readonly Tile[] = [[90, 76, 90, 57, 1], [187, 77, 56, 26, 1], [187, 110, 56, 23, 1]]
const expanded: Tile = [85, 73, 161, 65, 1]
const layouts: ReadonlyArray<{ at: number, tiles: readonly Tile[] }> = [
  { at: 0, tiles: initial },
  { at: 1920, tiles: [[90, 77, 56, 26, 1], [153, 76, 90, 57, 1], [90, 110, 56, 23, 1]] },
  { at: 4200, tiles: [[90, 77, 56, 26, 0], expanded, [90, 110, 56, 23, 0]] },
  { at: 5880, tiles: [[90, 110, 76, 23, 1], [173, 110, 70, 23, 1], [90, 76, 153, 27, 1]] },
  { at: 8280, tiles: [[90, 110, 76, 23, 0], [173, 110, 70, 23, 0], expanded] },
  { at: 9960, tiles: initial },
]

const openingDuration = 2400
const loopDuration = 12000
const moveDuration = 300
const attributes = ['x', 'y', 'width', 'height', 'opacity'] as const

const visible = inject(slideVisibleKey, ref(false))
const illustration = ref<HTMLDivElement | null>(null)
const motionAllowed = ref(false)
const paused = ref(false)
let windows: SVGSVGElement[] = []
let elapsed = 0

function paint(from: readonly Tile[], to: readonly Tile[], progress: number) {
  const eased = 1 - (1 - progress) ** 3
  windows.forEach((tile, index) => {
    attributes.forEach((attribute, axis) => {
      const start = from[index][axis]
      tile.setAttribute(attribute, String(start + (to[index][axis] - start) * eased))
    })
  })
}

onMounted(() => {
  windows = Array.from(illustration.value?.querySelectorAll<SVGSVGElement>('.laptop-window') ?? [])
  const preference = window.matchMedia('(prefers-reduced-motion: no-preference)')
  const syncPreference = () => { motionAllowed.value = preference.matches }
  syncPreference()
  preference.addEventListener('change', syncPreference)
  onUnmounted(() => preference.removeEventListener('change', syncPreference))
})

watch([visible, motionAllowed, paused], ([active, allowed, stopped], _, onCleanup) => {
  if (!active || !allowed) {
    elapsed = 0
    paint(initial, initial, 1)
    return
  }
  if (stopped)
    return

  const started = performance.now() - elapsed
  let frame = 0
  let hold = 0

  function draw(now: number) {
    const sinceOpening = now - started - openingDuration
    const position = Math.max(sinceOpening, 0) % loopDuration
    const index = layouts.findLastIndex(layout => layout.at <= position)
    const current = layouts[index]
    const previous = layouts[Math.max(0, index - 1)]
    const progress = index === 0 ? 1 : Math.min((position - current.at) / moveDuration, 1)
    // Resizing the actual SVG viewports keeps their artwork aligned and clipped.
    paint(previous.tiles, current.tiles, progress)

    if (progress < 1) {
      frame = window.requestAnimationFrame(draw)
    } else {
      const next = layouts[index + 1]?.at ?? loopDuration
      const wait = next - position + Math.max(0, -sinceOpening)
      hold = window.setTimeout(() => { frame = window.requestAnimationFrame(draw) }, wait)
    }
  }

  frame = window.requestAnimationFrame(draw)
  onCleanup(() => {
    elapsed = performance.now() - started
    window.cancelAnimationFrame(frame)
    window.clearTimeout(hold)
  })
}, { flush: 'post' })
</script>

<template>
  <div ref="illustration" class="cover-illustration">
    <SketchArt name="mac-workflow" />
    <SketchMotionButton
      v-if="visible && motionAllowed"
      v-model="paused"
      class="laptop-motion-toggle"
      motion="window motion"
    />
  </div>
</template>
