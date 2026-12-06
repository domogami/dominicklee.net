<script setup lang="ts">
import { computed, inject, onMounted, onUnmounted, ref, useId, watch } from 'vue'
import { slideVisibleKey } from '../composables/useSlideVisibility'
import SketchMotionButton from './SketchMotionButton.vue'

const keys = [
  { key: 'h', label: 'Left', arrow: '←', row: 0, column: -1 },
  { key: 'j', label: 'Down', arrow: '↓', row: 1, column: 0 },
  { key: 'k', label: 'Up', arrow: '↑', row: -1, column: 0 },
  { key: 'l', label: 'Right', arrow: '→', row: 0, column: 1 },
] as const

const lines = [
  '# My Mac, remapped',
  '',
  '  One keyboard. A few shortcuts.',
  '  Edit, browse, and move.',
  '  Leave room to think.',
]

type Move = (typeof keys)[number]

const headingId = useId()
const origin = { row: 2, column: 10 }
const visible = inject(slideVisibleKey, ref(false))
const motionAllowed = ref(false)
const paused = ref(false)
const cursor = ref(origin)
const active = ref<Move | null>(null)
const character = computed(() => lines[cursor.value.row][cursor.value.column] || '\u00a0')

function reset() {
  cursor.value = origin
  active.value = null
}

function move(command: Move) {
  const row = Math.max(0, Math.min(lines.length - 1, cursor.value.row + command.row))
  const lastColumn = Math.max(0, lines[row].length - 1)
  const column = Math.max(0, Math.min(lastColumn, cursor.value.column + command.column))
  cursor.value = { row, column }
  active.value = command
}

function manualMove(command: Move) {
  paused.value = true
  move(command)
}

function handleKeydown(event: KeyboardEvent) {
  if (!visible.value || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.isComposing)
    return
  if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable]'))
    return

  const command = keys.find(item => item.key === event.key)
  if (!command)
    return

  event.preventDefault()
  event.stopPropagation()
  manualMove(command)
}

onMounted(() => {
  const preference = window.matchMedia('(prefers-reduced-motion: no-preference)')
  const syncPreference = () => { motionAllowed.value = preference.matches }
  syncPreference()
  preference.addEventListener('change', syncPreference)
  window.addEventListener('keydown', handleKeydown, true)
  onUnmounted(() => {
    preference.removeEventListener('change', syncPreference)
    window.removeEventListener('keydown', handleKeydown, true)
  })
})

watch([visible, motionAllowed, paused], ([inView, allowed, stopped], _, onCleanup) => {
  if (!inView) {
    reset()
    return
  }
  if (!allowed || stopped)
    return

  reset()
  let step = 0
  let timer = window.setTimeout(advance, 750)

  function advance() {
    move(keys[step])
    step = (step + 1) % keys.length
    timer = window.setTimeout(advance, step === 0 ? 1550 : 1050)
  }

  onCleanup(() => window.clearTimeout(timer))
}, { flush: 'post' })
</script>

<template>
  <section class="vim-navigation" :aria-labelledby="headingId">
    <header class="vim-nav-mast">
      <h1 :id="headingId">Vim navigation</h1>
      <div class="vim-nav-tools">
        <span class="vim-nav-mode">Normal mode</span>
        <SketchMotionButton v-if="visible && motionAllowed" v-model="paused" motion="Vim demo" />
      </div>
    </header>

    <div class="vim-nav-editor" role="group" aria-label="Sample Vim editor">
      <div class="vim-editor-bar">
        <span class="vim-editor-dots" aria-hidden="true"><i /><i /><i /></span>
        <span class="vim-editor-file">notes.md</span>
        <span class="vim-editor-status" aria-hidden="true">{{ active ? `${active.key} · ${active.label}` : 'Ready' }}</span>
      </div>
      <div class="vim-editor-lines">
        <span class="vim-editor-gutter" aria-hidden="true">
          <span v-for="(_, row) in lines" :key="row">{{ String(row + 1).padStart(2, '0') }}</span>
        </span>
        <div class="vim-editor-buffer">
          <div v-for="(line, row) in lines" :key="row" class="vim-editor-line">{{ line || '\u00a0' }}</div>
          <span
            class="vim-editor-caret"
            aria-hidden="true"
            :data-row="cursor.row"
            :data-column="cursor.column"
            :style="{ '--vim-row': cursor.row, '--vim-column': cursor.column }"
          >{{ character }}</span>
        </div>
      </div>
    </div>

    <div class="vim-nav-controls" role="group" aria-label="Vim movement keys">
      <div class="vim-nav-key-row">
        <button
          v-for="item in keys"
          :key="item.key"
          class="vim-nav-key"
          type="button"
          :data-key="item.key"
          :data-active="active?.key === item.key ? '' : undefined"
          :aria-label="`${item.key}, move ${item.label.toLowerCase()}`"
          :aria-keyshortcuts="item.key"
          @click.stop="manualMove(item)"
          @keydown.space.stop
          @keydown.enter.stop
        >
          <kbd>{{ item.key }}</kbd>
          <span class="vim-nav-key-arrow" aria-hidden="true">{{ item.arrow }}</span>
          <span class="vim-nav-key-label">{{ item.label }}</span>
        </button>
      </div>
    </div>
  </section>
</template>
