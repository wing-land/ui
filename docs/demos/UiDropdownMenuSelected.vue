<script setup lang="ts">
import { computed, shallowRef } from 'vue'
import { UiButton, UiDropdownMenu, type UiMenuItem } from '@wing-land/ui'
const sort = shallowRef('updated')
const items: UiMenuItem[] = [
  { label: 'Last updated', value: 'updated' },
  { label: 'Created', value: 'created' },
  { label: 'Title', value: 'title' },
]
const current = computed(() => items.find((item) => 'value' in item && item.value === sort.value))
</script>

<template>
  <div class="demo">
    <UiDropdownMenu :items="items" :selected="sort" label="Sort by" @select="sort = $event">
      <template #trigger>
        <UiButton variant="ghost" size="sm" icon="chevron-down"
          >Sort: {{ current && 'label' in current ? current.label : '' }}</UiButton
        >
      </template>
    </UiDropdownMenu>
  </div>
</template>

<style scoped>
.demo {
  padding: 1rem 0;
}
</style>
