<template>
  <main
    class="slidev-layout deck-paper"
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
