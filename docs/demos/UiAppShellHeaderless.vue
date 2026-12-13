<script setup lang="ts">
import { ref } from 'vue'
import { UiAppShell, UiAvatar, UiButton, UiSidebarNav, type UiNavGroup } from '@wing-land/ui'

const mode = ref<'expanded' | 'rail' | 'hidden'>('expanded')
const current = ref('inbox')
const groups: UiNavGroup[] = [
  {
    items: [
      { id: 'inbox', label: 'Inbox', icon: 'message' },
      { id: 'notes', label: 'Notes', icon: 'note' },
      { id: 'calendar', label: 'Calendar', icon: 'calendar' },
    ],
  },
]
</script>
<template>
  <div class="demo">
    <UiAppShell v-model:sidebar-mode="mode" headerless main-id="demo-headerless-main">
      <template #sidebar-header="{ rail }">
        <div class="side-head" :class="{ rail }">
          <strong v-if="!rail">Sample</strong>
          <UiButton
            variant="ghost"
            size="sm"
            icon="panel-left"
            :label="rail ? 'Expand sidebar' : 'Collapse sidebar'"
            @click="mode = mode === 'rail' ? 'expanded' : 'rail'"
          />
        </div>
      </template>
      <template #sidebar="{ rail }">
        <UiSidebarNav
          :groups="groups"
          :current-id="current"
          :collapsed="rail"
          navigation-label="Workspace"
          @select="(item) => (current = item.id ?? '')"
        />
      </template>
      <template #sidebar-footer="{ rail }">
        <div class="side-foot" :class="{ rail }">
          <UiAvatar name="Wing" :size="28" />
          <span v-if="!rail">wing</span>
        </div>
      </template>
      <template #default="{ sidebarCollapsed, openSidebar }">
        <UiButton
          v-if="sidebarCollapsed"
          variant="ghost"
          size="sm"
          icon="menu"
          label="Menu"
          @click="openSidebar"
        />
        <p>Selected: {{ current }}</p>
        <p v-for="n in 12" :key="n">Message {{ n }}</p>
      </template>
    </UiAppShell>
  </div>
</template>
<style scoped>
.demo {
  overflow: hidden;
  border: 1px solid var(--color-line);
}
.demo :deep(.ui-app-shell) {
  height: 420px;
}
.side-head,
.side-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 10px 10px 16px;
}
.side-head strong {
  flex: 1;
}
.side-head.rail,
.side-foot.rail {
  justify-content: center;
  padding-inline: 0;
}
p {
  margin: 0 0 8px;
}
</style>
