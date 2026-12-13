<script setup lang="ts">
import { ref } from 'vue'
import { UiBadge, UiButton, UiPane, UiPaneGroup, type UiIconName } from '@wing-land/ui'

interface Pane {
  id: string
  title: string
  icon: UiIconName
}
const all: Pane[] = [
  { id: 'note', title: 'Release plan', icon: 'note' },
  { id: 'chat', title: 'Planning chat', icon: 'message' },
  { id: 'calendar', title: 'Calendar', icon: 'calendar' },
]
const panes = ref<Pane[]>(all.slice(0, 2))
const active = ref('note')
const sizes = ref<number[]>([])

function close(id: string) {
  panes.value = panes.value.filter((pane) => pane.id !== id)
  sizes.value = []
}
function reorder(order: string[]) {
  panes.value = order.map((id) => panes.value.find((pane) => pane.id === id)!)
  sizes.value = []
}
function add() {
  const next = all.find((pane) => !panes.value.some((open) => open.id === pane.id))
  if (!next) return
  panes.value = [...panes.value, next]
  active.value = next.id
  sizes.value = []
}
</script>
<template>
  <div class="demo">
    <UiPaneGroup
      v-model:active-pane="active"
      v-model:sizes="sizes"
      :min-pane-width="200"
      :collapse-below="480"
      label="Workspace"
      @close="close"
      @reorder="reorder"
    >
      <UiPane
        v-for="pane in panes"
        :id="pane.id"
        :key="pane.id"
        :title="pane.title"
        :icon="pane.icon"
        :closable="panes.length > 1"
        maximizable
      >
        <template v-if="pane.id === 'note'" #header-meta>
          <UiBadge tone="success">Saved</UiBadge>
        </template>
        <template #header-actions="{ moveBefore, moveAfter, canMoveBefore, canMoveAfter }">
          <UiButton
            v-if="canMoveBefore"
            variant="ghost"
            size="sm"
            icon="arrow-left"
            label="Move left"
            @click="moveBefore"
          />
          <UiButton
            v-if="canMoveAfter"
            variant="ghost"
            size="sm"
            icon="arrow-right"
            label="Move right"
            @click="moveAfter"
          />
        </template>
        <div class="body">
          <p v-for="n in 16" :key="n">{{ pane.title }}, line {{ n }}</p>
        </div>
      </UiPane>
      <template #switcher-end>
        <UiButton
          variant="ghost"
          size="sm"
          icon="plus"
          label="Add pane"
          :disabled="panes.length === all.length"
          @click="add"
        />
      </template>
    </UiPaneGroup>
    <UiButton size="sm" icon="columns" :disabled="panes.length === all.length" @click="add"
      >Add pane</UiButton
    >
  </div>
</template>
<style scoped>
.demo {
  display: grid;
  gap: 12px;
  justify-items: start;
  padding: 1rem 0;
}
.demo > :first-child {
  justify-self: stretch;
  height: 380px;
  border: 1px solid var(--color-line);
}
.body {
  padding: 16px 20px;
}
p {
  margin: 0 0 8px;
}
</style>
