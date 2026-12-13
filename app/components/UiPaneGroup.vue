<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  provide,
  shallowRef,
  useId,
  useTemplateRef,
} from 'vue'
import { useUiConfig } from '../lib/config'
import {
  moveEdge,
  normalizeSizes,
  paneElementId,
  paneGroupKey,
  paneTabId,
  type UiPaneEntry,
} from '../lib/pane-group'
import UiIcon from './UiIcon.vue'

const props = withDefaults(
  defineProps<{
    /** Narrowest width of a pane in px while the panes are side by side. */
    minPaneWidth?: number
    /** At this width in px or less, only the active pane shows, with a switcher above it. */
    collapseBelow?: number
    /** Accessible name of the group and its switcher. Defaults to the locale text. */
    label?: string
  }>(),
  { minPaneWidth: 320, collapseBelow: 768, label: undefined },
)
const emit = defineEmits<{
  resize: [sizes: number[]]
  reorder: [order: string[]]
  close: [id: string]
}>()
defineSlots<{ default?: () => unknown; 'switcher-end'?: () => unknown }>()
const activePane = defineModel<string>('activePane')
/** Share of each pane, in the order of the panes. Leave it empty for equal shares. */
const sizes = defineModel<number[]>('sizes', { default: () => [] })
/** The pane shown alone in place of the others, or `null`. */
const maximizedPane = defineModel<string | null>('maximizedPane', { default: null })

const ui = useUiConfig()
const baseId = useId()
const root = useTemplateRef<HTMLElement>('root')
const panes = shallowRef<UiPaneEntry[]>([])
const collapsed = shallowRef(false)
const step = 24
let observer: ResizeObserver | undefined

const ids = computed(() => panes.value.map((pane) => pane.id))
const active = computed(() =>
  activePane.value !== undefined && ids.value.includes(activePane.value)
    ? activePane.value
    : ids.value[0],
)
const maximized = computed(() =>
  !collapsed.value && maximizedPane.value && ids.value.includes(maximizedPane.value)
    ? maximizedPane.value
    : null,
)
const shares = computed(() =>
  normalizeSizes(
    sizes.value.length === panes.value.length ? sizes.value : panes.value.map(() => 1),
  ),
)
const groupLabel = computed(() => props.label ?? ui.value.messages.paneGroup.panes)

function register(entry: UiPaneEntry) {
  panes.value = [...panes.value, entry]
  return () => {
    panes.value = panes.value.filter((pane) => pane !== entry)
  }
}

// Panes register as they are set up, so the order follows the DOM once they are mounted.
function sort() {
  const sorted = [...panes.value].sort((a, b) => {
    if (!a.el || !b.el) return 0
    return a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
  })
  if (sorted.some((pane, index) => pane !== panes.value[index])) panes.value = sorted
}

function activate(id: string) {
  if (activePane.value !== id) activePane.value = id
}

function close(id: string) {
  emit('close', id)
}

function move(id: string, by: -1 | 1) {
  const order = [...ids.value]
  const from = order.indexOf(id)
  const to = from + by
  if (from < 0 || to < 0 || to >= order.length) return
  order.splice(from, 1)
  order.splice(to, 0, id)
  emit('reorder', order)
}

function toggleMaximize(id: string) {
  maximizedPane.value = maximized.value === id ? null : id
}

const visibleIds = computed(() => {
  if (collapsed.value) return active.value ? [active.value] : []
  return maximized.value ? [maximized.value] : ids.value
})
const isVisible = (id: string) => visibleIds.value.includes(id)
const hasSeparatorBefore = (id: string) => visibleIds.value.indexOf(id) > 0

function separatorValue(id: string) {
  const index = ids.value.indexOf(id)
  const before = shares.value[index - 1] ?? 0
  const after = shares.value[index] ?? 0
  return before + after > 0 ? Math.round((before / (before + after)) * 100) : 50
}

function paneStyle(id: string) {
  if (visibleIds.value.length < 2) return undefined
  const share = shares.value[ids.value.indexOf(id)] ?? 0
  return { flex: `${share * 100} 1 0px`, minWidth: `${props.minPaneWidth}px` }
}

// Pixel widths of every pane in order. Only called while all panes are side by side.
function widths() {
  return panes.value.map((pane) => pane.el?.getBoundingClientRect().width ?? 0)
}

function resizeEdge(id: string, delta: number, from = widths()) {
  const index = ids.value.indexOf(id)
  if (index < 1) return
  const next = [...from]
  ;[next[index - 1], next[index]] = moveEdge(
    from[index - 1]!,
    from[index]!,
    delta,
    props.minPaneWidth,
  )
  const result = normalizeSizes(next)
  sizes.value = result
  // The model only reads back the new value after the parent re-renders, so callers use this one.
  return result
}

function resizeByKey(id: string, event: KeyboardEvent) {
  const index = ids.value.indexOf(id)
  const current = widths()
  const pair = (current[index - 1] ?? 0) + (current[index] ?? 0)
  const delta = {
    ArrowLeft: -step,
    ArrowRight: step,
    Home: -pair,
    End: pair,
  }[event.key]
  if (delta === undefined) return
  event.preventDefault()
  const result = resizeEdge(id, delta, current)
  if (result) emit('resize', result)
}

function startResize(id: string, event: PointerEvent) {
  if (event.button !== 0) return
  const handle = event.currentTarget as HTMLElement
  const startX = event.clientX
  const from = widths()
  const direction = root.value && getComputedStyle(root.value).direction === 'rtl' ? -1 : 1
  // Stopping text selection also stops the focus move, so the handle takes focus for the arrow keys.
  event.preventDefault()
  handle.focus()
  handle.setPointerCapture(event.pointerId)
  handle.dataset.dragging = ''
  let result: number[] | undefined
  const onMove = (moveEvent: PointerEvent) => {
    result = resizeEdge(id, (moveEvent.clientX - startX) * direction, from) ?? result
  }
  const onEnd = () => {
    delete handle.dataset.dragging
    handle.removeEventListener('pointermove', onMove)
    handle.removeEventListener('pointerup', onEnd)
    handle.removeEventListener('pointercancel', onEnd)
    if (result) emit('resize', result)
  }
  handle.addEventListener('pointermove', onMove)
  handle.addEventListener('pointerup', onEnd)
  handle.addEventListener('pointercancel', onEnd)
}

provide(paneGroupKey, {
  baseId,
  panes,
  active,
  collapsed,
  maximized,
  minPaneWidth: computed(() => props.minPaneWidth),
  register,
  sort,
  activate,
  close,
  move,
  toggleMaximize,
  isVisible,
  hasSeparatorBefore,
  separatorValue,
  paneStyle,
  startResize,
  resizeByKey,
})

onMounted(() => {
  sort()
  observer = new ResizeObserver(([entry]) => {
    collapsed.value = (entry?.contentRect.width ?? 0) <= props.collapseBelow
  })
  if (root.value) observer.observe(root.value)
})
onUpdated(sort)
onBeforeUnmount(() => observer?.disconnect())

const showSwitcher = computed(() => collapsed.value && panes.value.length > 0)

function focusTab(id: string) {
  activate(id)
  void nextTick(() => document.getElementById(paneTabId(baseId, id))?.focus())
}

function onTabKeydown(event: KeyboardEvent, id: string) {
  const index = ids.value.indexOf(id)
  const last = ids.value.length - 1
  const target = {
    ArrowLeft: index - 1 < 0 ? last : index - 1,
    ArrowRight: index + 1 > last ? 0 : index + 1,
    Home: 0,
    End: last,
  }[event.key]
  if (target !== undefined) {
    event.preventDefault()
    focusTab(ids.value[target]!)
    return
  }
  const pane = panes.value[index]
  if (event.key === 'Delete' && pane?.closable) {
    event.preventDefault()
    close(id)
  }
}
</script>

<template>
  <div
    ref="root"
    class="ui-pane-group"
    :class="{ 'is-collapsed': collapsed }"
    role="group"
    :aria-label="groupLabel"
  >
    <div v-if="showSwitcher" class="ui-pane-group__switcher">
      <div class="ui-pane-group__tabs" role="tablist" :aria-label="groupLabel">
        <span
          v-for="pane in panes"
          :key="pane.id"
          class="ui-pane-group__pill"
          :class="{ 'is-active': pane.id === active }"
          role="presentation"
        >
          <button
            :id="paneTabId(baseId, pane.id)"
            type="button"
            class="ui-pane-group__tab"
            role="tab"
            :aria-selected="pane.id === active"
            :aria-controls="paneElementId(baseId, pane.id)"
            :tabindex="pane.id === active ? 0 : -1"
            @click="activate(pane.id)"
            @keydown="onTabKeydown($event, pane.id)"
          >
            <UiIcon v-if="pane.icon" :name="pane.icon" />
            <span class="ui-pane-group__tab-title">{{ pane.title }}</span>
          </button>
          <!-- Pointer shortcut only: the tab closes with Delete, and the pane header has a close button. -->
          <span
            v-if="pane.closable"
            class="ui-pane-group__tab-close"
            aria-hidden="true"
            @click="close(pane.id)"
            ><UiIcon name="close"
          /></span>
        </span>
      </div>
      <div v-if="$slots['switcher-end']" class="ui-pane-group__switcher-end">
        <slot name="switcher-end" />
      </div>
    </div>
    <div class="ui-pane-group__panes"><slot /></div>
  </div>
</template>

<style scoped lang="scss">
@use '../assets/scss/component-base';

@include component-base.base;

.ui-pane-group {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 0;
  background: var(--color-canvas);
}
.ui-pane-group__panes {
  display: flex;
  flex: 1;
  min-height: 0;
  padding: var(--space-2);
  overflow-x: auto;

  .is-collapsed & {
    padding: 0;
  }
}
.ui-pane-group__switcher {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-2);
  padding: 6px 10px;
  border-bottom: 1px solid var(--color-line);
}
.ui-pane-group__tabs {
  display: flex;
  flex: 1;
  gap: 6px;
  min-width: 0;
  overflow-x: auto;
  scrollbar-width: none;
}
.ui-pane-group__switcher-end {
  display: flex;
  flex: none;
  align-items: center;
  gap: var(--space-1);
}
.ui-pane-group__pill {
  display: inline-flex;
  flex: none;
  align-items: center;
  max-width: 200px;
  min-height: 32px;
  border: 1px solid var(--color-line);
  border-radius: 999px;
  background: var(--color-field);
  font-size: 13px;

  &.is-active {
    border-color: var(--color-accent);
    background: var(--color-accent-surface);
    color: var(--color-accent);
  }
}
.ui-pane-group__tab {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  min-width: 0;
  min-height: 30px;
  padding: 0 12px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: inherit;
  font: inherit;
  cursor: pointer;

  &:focus-visible {
    outline-offset: 0;
  }
}
.ui-pane-group__pill:has(.ui-pane-group__tab-close) .ui-pane-group__tab {
  padding-inline-end: 4px;
}
.ui-pane-group__tab-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ui-pane-group__tab-close {
  display: inline-grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-inline-end: 4px;
  border-radius: 50%;
  color: var(--color-muted);
  cursor: pointer;

  &:hover {
    background: var(--color-line);
    color: var(--color-text);
  }
}
</style>
