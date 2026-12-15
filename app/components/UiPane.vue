<script setup lang="ts">
import { computed, inject, onBeforeUnmount, onMounted, reactive, toRef, useId, warn } from 'vue'
import { useUiConfig } from '../lib/config'
import type { UiIconName } from '../lib/icons'
import { paneElementId, paneGroupKey, paneTabId, type UiPaneEntry } from '../lib/pane-group'
import UiButton from './UiButton.vue'
import UiIcon from './UiIcon.vue'

const props = withDefaults(
  defineProps<{
    /** Identifies the pane in `activePane`, `sizes` order and the events of UiPaneGroup. */
    id: string
    title: string
    icon?: UiIconName
    /** Shows a close button. UiPaneGroup emits `close`; the app removes the pane. */
    closable?: boolean
    /** Shows a button that shows this pane alone while there are other panes. */
    maximizable?: boolean
    /** Shows buttons that move the pane left and right. UiPaneGroup emits `reorder`. */
    reorderable?: boolean
  }>(),
  { icon: undefined, closable: false, maximizable: false, reorderable: false },
)
defineOptions({ inheritAttrs: false })
defineSlots<{
  default?: () => unknown
  'header-meta'?: () => unknown
  'header-actions'?: (props: {
    moveBefore: () => void
    moveAfter: () => void
    canMoveBefore: boolean
    canMoveAfter: boolean
  }) => unknown
}>()

const ui = useUiConfig()
const group = inject(paneGroupKey, null)
if (!group) warn('UiPane must be placed inside UiPaneGroup.')
const titleId = useId()

const entry: UiPaneEntry = reactive({
  id: toRef(props, 'id'),
  title: toRef(props, 'title'),
  icon: toRef(props, 'icon'),
  closable: toRef(props, 'closable'),
  el: null,
})
const unregister = group?.register(entry)
onMounted(() => group?.sort())
onBeforeUnmount(() => unregister?.())

const index = computed(() => group?.panes.value.indexOf(entry) ?? 0)
const count = computed(() => group?.panes.value.length ?? 1)
const isActive = computed(() => group?.active.value === props.id)
const collapsed = computed(() => group?.collapsed.value ?? false)
// Collapsed with others, the pane is a tab panel of the switcher; alone, there is no switcher to name it.
const tabbed = computed(() => collapsed.value && count.value > 1)
const visible = computed(() => group?.isVisible(props.id) ?? true)
const isMaximized = computed(() => group?.maximized.value === props.id)
const showMaximize = computed(
  () => props.maximizable && !collapsed.value && (count.value > 1 || isMaximized.value),
)
const domId = computed(() => (group ? paneElementId(group.baseId, props.id) : undefined))
const previous = computed(() => {
  const id = group?.previousVisible(props.id)
  return group?.panes.value.find((pane) => pane.id === id)
})
const previousId = computed(() =>
  group && previous.value ? paneElementId(group.baseId, previous.value.id) : undefined,
)
// With one pane on screen there is nothing to tell apart, so the active line is left out.
const marked = computed(
  () =>
    isActive.value &&
    (group?.panes.value.filter((pane) => group.isVisible(pane.id)).length ?? 0) > 1,
)

function setElement(element: unknown) {
  entry.el = element instanceof HTMLElement ? element : null
}
function activate() {
  group?.activate(props.id)
}
const slotProps = computed(() => ({
  moveBefore: () => group?.move(props.id, -1),
  moveAfter: () => group?.move(props.id, 1),
  canMoveBefore: index.value > 0,
  canMoveAfter: index.value < count.value - 1,
}))
</script>

<template>
  <div
    v-if="group?.hasSeparatorBefore(id)"
    class="ui-pane-separator"
    role="separator"
    tabindex="0"
    aria-orientation="vertical"
    aria-valuemin="0"
    aria-valuemax="100"
    :aria-valuenow="group.separatorValue(id)"
    :aria-controls="previousId"
    :aria-label="ui.messages.paneGroup.resize(previous?.title ?? '', title)"
    @pointerdown="group.startResize(id, $event)"
    @keydown="group.resizeByKey(id, $event)"
  />
  <section
    v-show="visible"
    v-bind="$attrs"
    :id="domId"
    :ref="setElement"
    class="ui-pane"
    :class="{ 'is-active': isActive, 'is-marked': marked, 'is-collapsed': collapsed }"
    :style="group?.paneStyle(id)"
    :role="tabbed ? 'tabpanel' : undefined"
    :aria-labelledby="tabbed && group ? paneTabId(group.baseId, id) : titleId"
    @pointerdown="activate"
    @focusin="activate"
  >
    <div class="ui-pane__header">
      <UiIcon v-if="icon" :name="icon" class="ui-pane__icon" />
      <span :id="titleId" class="ui-pane__title">{{ title }}</span>
      <div v-if="$slots['header-meta']" class="ui-pane__meta"><slot name="header-meta" /></div>
      <div class="ui-pane__actions">
        <slot name="header-actions" v-bind="slotProps" />
        <template v-if="reorderable && !collapsed && count > 1">
          <UiButton
            variant="ghost"
            size="sm"
            icon="arrow-left"
            :label="ui.messages.paneGroup.moveBefore"
            :disabled="!slotProps.canMoveBefore"
            @click="slotProps.moveBefore"
          />
          <UiButton
            variant="ghost"
            size="sm"
            icon="arrow-right"
            :label="ui.messages.paneGroup.moveAfter"
            :disabled="!slotProps.canMoveAfter"
            @click="slotProps.moveAfter"
          />
        </template>
        <UiButton
          v-if="showMaximize"
          variant="ghost"
          size="sm"
          :icon="isMaximized ? 'minimize' : 'maximize'"
          :label="isMaximized ? ui.messages.paneGroup.restore : ui.messages.paneGroup.maximize"
          @click="group?.toggleMaximize(id)"
        />
        <UiButton
          v-if="closable"
          variant="ghost"
          size="sm"
          icon="close"
          :label="ui.messages.paneGroup.close(title)"
          @click="group?.close(id)"
        />
      </div>
    </div>
    <div class="ui-pane__body" tabindex="0"><slot /></div>
  </section>
</template>

<style scoped lang="scss">
@use '../assets/scss/component-base';

@include component-base.base;

.ui-pane {
  position: relative;
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-popover);
  background: var(--color-pane);
  container-type: inline-size;

  &.is-collapsed {
    border: 0;
    border-radius: 0;
  }

  // The active pane is marked by a line along its top edge as well as the accent icon.
  &.is-marked::before {
    content: '';
    position: absolute;
    inset: 0 0 auto;
    z-index: 1;
    height: 2px;
    background: var(--color-accent);
  }
}
.ui-pane__header {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: 0 6px 0 14px;
  border-bottom: 1px solid var(--color-line);
  font-size: 14px;
}
.ui-pane__icon {
  flex: none;
  width: 18px;
  height: 18px;
  color: var(--color-muted);

  .is-active & {
    color: var(--color-accent);
  }
}
// The title takes only its own width so the meta, such as a sync status, sits right after it.
.ui-pane__title {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ui-pane__meta {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-2);
  color: var(--color-muted);
  font-size: 13px;
}
.ui-pane__actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 2px;
  margin-inline-start: auto;

  &:empty {
    display: none;
  }
}
.ui-pane__body {
  position: relative;
  flex: 1;
  min-height: 0;
  overflow-y: auto;

  &:focus-visible {
    outline-offset: calc(var(--focus-ring-width) * -1);
  }
}
.ui-pane-separator {
  position: relative;
  flex: none;
  width: var(--space-2);
  cursor: col-resize;
  touch-action: none;

  &::after {
    content: '';
    position: absolute;
    inset-block: 20%;
    inset-inline-start: 3px;
    width: 2px;
    border-radius: 2px;
  }

  &:hover::after,
  &:focus-visible::after,
  &[data-dragging]::after {
    background: var(--color-accent);
  }

  &:focus-visible {
    outline-offset: -2px;
  }
}
</style>
