<script setup lang="ts">
import { UiButton, UiCommandPalette, type UiCommandItem } from '@wing-land/ui'
import { computed, ref } from 'vue'

const open = ref(false)
const query = ref('')
const chosen = ref('')

function choose(value: string, beside: boolean) {
  chosen.value = beside ? `${value} (beside)` : value
  open.value = false
}
function onSelect(value: string, event: KeyboardEvent | MouseEvent) {
  choose(value, event.shiftKey)
}
const pages = ['Design review', 'Weekly meeting', 'Release checklist', 'Reading notes']
const items = computed<UiCommandItem[]>(() => {
  const typed = query.value.trim().toLowerCase()
  const matches = pages.filter((page) => page.toLowerCase().includes(typed))
  return [
    { type: 'label', label: typed ? 'Pages' : 'Recent pages' },
    ...matches.map((page) => ({
      value: `page:${page}`,
      label: page,
      icon: 'link' as const,
      meta: '2 days ago',
    })),
    { type: 'label', label: 'Actions' },
    { value: 'new', label: 'New page', icon: 'plus', shortcut: 'N' },
  ]
})
</script>
<template>
  <div class="demo">
    <UiButton icon="search" @click="open = true">Search</UiButton>
    <span v-if="chosen">Chose: {{ chosen }}</span>
    <UiCommandPalette
      v-model:open="open"
      v-model:query="query"
      :items="items"
      label="Go to"
      placeholder="Type a page name or an action"
      @select="onSelect"
    >
      <template #item-actions="{ item }">
        <UiButton
          v-if="item.value.startsWith('page:')"
          variant="ghost"
          size="sm"
          icon="columns"
          label="Open beside"
          tabindex="-1"
          @click="choose(item.value, true)"
        />
      </template>
      <template #footer>↑↓ to choose · Enter to open · Shift+Enter to open beside</template>
    </UiCommandPalette>
  </div>
</template>
<style scoped>
.demo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 1rem 0;
}
</style>
