<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useSlots, watch } from 'vue'
import { useUiConfig } from '../lib/config'
import UiAppHeader from './UiAppHeader.vue'
import UiDrawer from './UiDrawer.vue'

withDefaults(
  defineProps<{
    sidebarLabel?: string
    asideLabel?: string
    menuLabel?: string
    skipLabel?: string
    mainId?: string
    /** Leaves out the header, for apps whose sidebar carries the brand and the main actions. */
    headerless?: boolean
    /** Removes the padding of the main column, for content that fills it, such as panes. */
    flush?: boolean
  }>(),
  {
    sidebarLabel: undefined,
    asideLabel: undefined,
    menuLabel: undefined,
    skipLabel: undefined,
    mainId: 'main',
    headerless: false,
    flush: false,
  },
)
type SidebarSlotProps = { rail: boolean }
defineSlots<{
  header?: (props: { toggleAside: () => void; asideCollapsed: boolean }) => unknown
  sidebar?: (props: SidebarSlotProps) => unknown
  'sidebar-header'?: (props: SidebarSlotProps) => unknown
  'sidebar-footer'?: (props: SidebarSlotProps) => unknown
  default?: (props: { sidebarCollapsed: boolean; openSidebar: () => void }) => unknown
  aside?: () => unknown
}>()
const sidebarOpen = defineModel<boolean>('sidebarOpen', { default: false })
const asideOpen = defineModel<boolean>('asideOpen', { default: false })
/** How the sidebar shows as a column on wide screens. On narrow screens it is always a drawer. */
const sidebarMode = defineModel<'expanded' | 'rail' | 'hidden'>('sidebarMode', {
  default: 'expanded',
})
const slots = useSlots()
const hasSidebar = computed(() =>
  Boolean(slots.sidebar || slots['sidebar-header'] || slots['sidebar-footer']),
)
const sidebarColumn = computed(() => hasSidebar.value && sidebarMode.value !== 'hidden')
const rail = computed(() => sidebarMode.value === 'rail')

const ui = useUiConfig()
// The shell's own width decides the layout, so it also works inside a smaller frame.
// Both start false so the server and the first client render match; CSS hides the columns until then.
const root = shallowRef<HTMLElement | null>(null)
const sidebarCollapsed = shallowRef(false)
const asideCollapsed = shallowRef(false)
let observer: ResizeObserver | undefined

onMounted(() => {
  observer = new ResizeObserver(([entry]) => {
    const width = entry?.contentRect.width ?? 0
    sidebarCollapsed.value = width <= 960
    asideCollapsed.value = width <= 1200
  })
  if (root.value) observer.observe(root.value)
})
onBeforeUnmount(() => observer?.disconnect())
watch(sidebarCollapsed, (collapsed) => {
  if (!collapsed) sidebarOpen.value = false
})
watch(asideCollapsed, (collapsed) => {
  if (!collapsed) asideOpen.value = false
})

function toggleAside() {
  asideOpen.value = !asideOpen.value
}
function openSidebar() {
  sidebarOpen.value = true
}
</script>

<template>
  <div
    ref="root"
    class="ui-app-shell"
    :class="{
      'has-sidebar': sidebarColumn,
      'has-aside': $slots.aside,
      'is-headerless': headerless,
      'is-rail': rail,
      'is-flush': flush,
    }"
  >
    <a class="ui-app-shell__skip" :href="`#${mainId}`">{{
      skipLabel ?? ui.messages.navigation.skipToContent
    }}</a>
    <UiAppHeader
      v-if="!headerless"
      class="ui-app-shell__header"
      :menu="sidebarCollapsed && hasSidebar"
      :menu-label="menuLabel"
      @menu="openSidebar"
    >
      <slot name="header" v-bind="{ toggleAside, asideCollapsed }" />
    </UiAppHeader>
    <div class="ui-app-shell__body">
      <div
        v-if="sidebarColumn && !sidebarCollapsed"
        class="ui-app-shell__sidebar"
        role="region"
        :aria-label="sidebarLabel ?? ui.messages.navigation.sidebar"
      >
        <div v-if="$slots['sidebar-header']" class="ui-app-shell__sidebar-header">
          <slot name="sidebar-header" :rail="rail" />
        </div>
        <div class="ui-app-shell__sidebar-scroll"><slot name="sidebar" :rail="rail" /></div>
        <div v-if="$slots['sidebar-footer']" class="ui-app-shell__sidebar-footer">
          <slot name="sidebar-footer" :rail="rail" />
        </div>
      </div>
      <main :id="mainId" class="ui-app-shell__main" tabindex="0">
        <slot v-bind="{ sidebarCollapsed: sidebarCollapsed && hasSidebar, openSidebar }" />
      </main>
      <aside
        v-if="$slots.aside && !asideCollapsed"
        class="ui-app-shell__aside"
        :aria-label="asideLabel"
        tabindex="0"
      >
        <slot name="aside" />
      </aside>
    </div>
    <UiDrawer
      v-if="hasSidebar && sidebarCollapsed"
      v-model:open="sidebarOpen"
      side="start"
      :label="sidebarLabel ?? ui.messages.navigation.sidebar"
    >
      <template v-if="$slots['sidebar-header']" #header>
        <slot name="sidebar-header" :rail="false" />
      </template>
      <slot name="sidebar" :rail="false" />
      <template v-if="$slots['sidebar-footer']" #footer>
        <slot name="sidebar-footer" :rail="false" />
      </template>
    </UiDrawer>
    <UiDrawer
      v-if="$slots.aside && asideCollapsed"
      v-model:open="asideOpen"
      side="end"
      :label="asideLabel"
    >
      <slot name="aside" />
    </UiDrawer>
  </div>
</template>

<style scoped lang="scss">
@use '../assets/scss/component-base';

@include component-base.base;

.ui-app-shell {
  --_sidebar-width: var(--width-sidebar);

  container: ui-app-shell / inline-size;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  grid-template-columns: minmax(0, 1fr);
  height: 100dvh;

  &.is-headerless {
    grid-template-rows: minmax(0, 1fr);
  }

  &.is-rail {
    --_sidebar-width: var(--width-sidebar-rail);
  }
}
.ui-app-shell__skip {
  position: fixed;
  top: 8px;
  left: 8px;
  z-index: var(--z-toast);
  padding: 8px 12px;
  background: var(--color-canvas);
  transform: translateY(-200%);

  &:focus {
    transform: none;
  }
}
.ui-app-shell__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  min-height: 0;

  .has-sidebar & {
    grid-template-columns: var(--_sidebar-width) minmax(0, 1fr);
  }

  .has-aside & {
    grid-template-columns: minmax(0, 1fr) 280px;
  }

  .has-sidebar.has-aside & {
    grid-template-columns: var(--_sidebar-width) minmax(0, 1fr) 280px;
  }
}
.ui-app-shell__sidebar,
.ui-app-shell__main,
.ui-app-shell__aside {
  min-height: 0;
  overflow-y: auto;
}
.ui-app-shell__sidebar {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-inline-end: 1px solid var(--color-line);
  background: var(--color-sidebar);
}
// Only the middle of the sidebar scrolls, so its header and footer stay in place.
.ui-app-shell__sidebar-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding-block: var(--space-4);
}
.ui-app-shell__sidebar-header,
.ui-app-shell__sidebar-footer {
  flex: none;
}
.ui-app-shell__sidebar-header + .ui-app-shell__sidebar-scroll {
  padding-top: 0;
}
.ui-app-shell__sidebar-footer {
  border-top: 1px solid var(--color-line);
}
.ui-app-shell__main {
  padding: var(--space-6);

  .is-flush & {
    padding: 0;
  }
}
// Scrolling columns take focus so that keyboard users can scroll them.
.ui-app-shell__main,
.ui-app-shell__aside {
  &:focus-visible {
    outline-offset: calc(var(--focus-ring-width) * -1);
  }
}
.ui-app-shell__aside {
  padding: var(--space-4);
  border-inline-start: 1px solid var(--color-line);
}

// Before JavaScript decides where the columns go, a narrow shell shows only the main column.
@container ui-app-shell (max-width: 1200px) {
  .has-aside .ui-app-shell__body {
    grid-template-columns: minmax(0, 1fr);
  }

  .has-sidebar .ui-app-shell__body {
    grid-template-columns: var(--_sidebar-width) minmax(0, 1fr);
  }

  .ui-app-shell__aside {
    display: none;
  }
}
@container ui-app-shell (max-width: 960px) {
  .has-sidebar .ui-app-shell__body {
    grid-template-columns: minmax(0, 1fr);
  }

  .ui-app-shell__sidebar {
    display: none;
  }

  .ui-app-shell__main {
    padding: var(--space-4);
  }

  .is-flush .ui-app-shell__main {
    padding: 0;
  }
}
</style>
