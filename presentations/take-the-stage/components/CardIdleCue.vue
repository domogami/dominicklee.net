<script setup lang="ts">
defineProps<{ name: 'tiles' | 'bar' | 'clock' | 'meter' | 'publish' }>()
</script>

<template>
  <svg class="card-idle-cue" :data-cue="name" viewBox="0 0 68 36" aria-hidden="true" focusable="false">
    <g v-if="name === 'tiles'">
      <rect x="4" y="4" width="60" height="28" rx="3" />
      <path d="M4 10h60" />
      <g class="idle-tile idle-tile--first" data-idle-part>
        <rect x="9" y="14" width="24" height="14" rx="1" />
        <path d="M13 18h11m-11 4h6" />
      </g>
      <g class="idle-tile idle-tile--second" data-idle-part>
        <rect x="36" y="14" width="23" height="14" rx="1" />
        <path d="m39 23 5-3 4 2 6-4" />
      </g>
    </g>
    <g v-else-if="name === 'bar'">
      <rect x="4" y="10" width="60" height="16" rx="5" />
      <path d="M25 18h3m5 0h3m5 0h3m6 0h7" />
      <rect class="idle-bar-focus" data-idle-part x="9" y="14" width="8" height="8" rx="2" />
    </g>
    <g v-else-if="name === 'clock'">
      <circle cx="43" cy="18" r="12" />
      <path d="M43 9v2m0 14v2m7-9h2m-18 0h2" />
      <path class="idle-watch-hand" data-idle-part d="M43 18v-5m0 5 5 3" />
    </g>
    <g v-else-if="name === 'meter'">
      <path d="M30 24a13 13 0 0 1 26 0M32 18l3 2m8-9v3m11 4-3 2" />
      <path class="idle-meter-hand" data-idle-part d="M43 24l-7-7" />
    </g>
    <g v-else>
      <path d="M32 8h12l5 5v14H32zM44 8v6h5m-13 3h9m-9 5h7" />
      <path class="idle-paper-glint" data-idle-part d="M52 13l4-4-4-4m-2 4h6" />
    </g>
  </svg>
</template>
