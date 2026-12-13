<script setup lang="ts">
import { ref } from 'vue'
import { UiButton, UiSidebarNav, UiSwitch, type UiNavGroup } from '@wing-land/ui'

const collapsed = ref(false)
const current = ref('n1')
const opened = ref('')
const groups: UiNavGroup[] = [
  {
    items: [
      { id: 'home', label: 'Home', icon: 'home' },
      { id: 'calendar', label: 'Calendar', icon: 'calendar' },
    ],
  },
  {
    label: 'Recent notes',
    items: [
      { id: 'n1', label: 'Release plan for the fourth quarter', icon: 'note', meta: '2m' },
      { id: 'n2', label: 'Weekly meeting', icon: 'note', meta: '1h' },
      { id: 'n3', label: 'Editor harness design notes', icon: 'note', meta: 'Yesterday' },
    ],
  },
]
</script>
<template>
  <div class="demo">
    <UiSwitch v-model="collapsed" label="Icon rail" />
    <div class="sidebar" :class="{ rail: collapsed }">
      <UiSidebarNav
        navigation-label="Workspace"
        variant="app"
        :groups="groups"
        :current-id="current"
        :collapsed="collapsed"
        truncate
        @select="(item) => (current = item.id ?? '')"
      >
        <template #item-actions="{ item }">
          <UiButton
            v-if="item.id?.startsWith('n')"
            variant="ghost"
            size="sm"
            icon="columns"
            :label="`Open ${item.label} beside`"
            @click="opened = item.label"
          />
        </template>
      </UiSidebarNav>
    </div>
    <p v-if="opened">Opened beside: {{ opened }}</p>
  </div>
</template>

<style scoped>
.demo {
  display: grid;
  gap: 12px;
  padding: 1rem 0;
}
.sidebar {
  width: var(--width-sidebar);
  padding-block: 12px;
  background: var(--color-sidebar);
  border: 1px solid var(--color-line);
}
.sidebar.rail {
  width: var(--width-sidebar-rail);
}
p {
  margin: 0;
}
</style>
