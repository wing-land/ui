<script setup lang="ts">
import { useUiConfig, type UiLinkComponent } from '../lib/config'
import { currentValue, type UiNavMatch } from '../lib/navigation'
import type { UiNavGroup, UiSidebarNavItem } from '../lib/types'
import UiIcon from './UiIcon.vue'
import UiTooltip from './UiTooltip.vue'

const props = withDefaults(
  defineProps<{
    groups: readonly UiNavGroup[]
    currentHref?: string
    /** Marks the item with this `id` as current. Use it for button items, which have no `href`. */
    currentId?: string
    navigationLabel?: string
    linkComponent?: UiLinkComponent
    match?: UiNavMatch
    /** Icon rail: hides labels, headings and actions, and names each item in a tooltip. */
    collapsed?: boolean
    /** Keeps each label on one line and cuts it off with an ellipsis. */
    truncate?: boolean
    /** `app` is for an app's main sidebar: plain text for items, an accent row for the current one, tighter spacing. */
    variant?: 'default' | 'app'
  }>(),
  {
    currentHref: undefined,
    currentId: undefined,
    navigationLabel: undefined,
    linkComponent: undefined,
    match: 'exact',
    collapsed: false,
    truncate: false,
    variant: 'default',
  },
)
const emit = defineEmits<{ select: [item: UiSidebarNavItem, event: MouseEvent] }>()
defineSlots<{ 'item-actions'?: (props: { item: UiSidebarNavItem }) => unknown }>()
const ui = useUiConfig()

const itemKey = (item: UiSidebarNavItem) => item.id ?? item.href ?? item.label

function current(item: UiSidebarNavItem) {
  if (props.currentId !== undefined && item.id === props.currentId) return 'true'
  return item.href ? currentValue(item.href, props.currentHref, props.match) : undefined
}
</script>

<template>
  <nav
    class="ui-sidebar-nav"
    :class="{
      'is-collapsed': collapsed,
      'is-truncated': truncate,
      'ui-sidebar-nav--app': variant === 'app',
    }"
    :aria-label="navigationLabel || ui.messages.navigation.sidebar"
  >
    <section
      v-for="(group, groupIndex) in groups"
      :key="group.label ?? groupIndex"
      class="group"
      :class="{ 'is-labelled': group.label }"
    >
      <h2 v-if="group.label">{{ group.label }}</h2>
      <ul>
        <li v-for="item in group.items" :key="itemKey(item)" class="row">
          <UiTooltip :text="item.label" side="right" :disabled="!collapsed">
            <component
              :is="item.href ? (linkComponent ?? ui.linkComponent) : 'button'"
              class="item"
              :href="item.href"
              :type="item.href ? undefined : 'button'"
              :aria-current="current(item)"
              @click="emit('select', item, $event)"
              ><UiIcon v-if="item.icon" :name="item.icon" class="icon" /><span class="label">{{
                item.label
              }}</span
              ><span v-if="item.meta && !collapsed" class="meta">{{ item.meta }}</span></component
            >
          </UiTooltip>
          <span v-if="$slots['item-actions'] && !collapsed" class="actions">
            <slot name="item-actions" :item="item" />
          </span>
        </li>
      </ul>
    </section>
  </nav>
</template>

<style scoped lang="scss">
@use '../assets/scss/component-base';

@include component-base.base;

.ui-sidebar-nav {
  padding-inline: 10px;

  &.is-collapsed {
    padding-inline: var(--space-2);
  }
}
.group + .group {
  margin-top: 32px;
}
.group + .group:not(.is-labelled) {
  margin-top: var(--space-4);
}
h2 {
  margin: 0 0 12px;
  color: var(--color-muted);
  font-size: 13px;
  line-height: 1.5;
  font-weight: 600;
}
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
.row {
  position: relative;
  display: flex;
  align-items: flex-start;
  border-radius: var(--radius-control);

  &:hover,
  &:focus-within {
    background: var(--color-surface);
  }

  &:has([aria-current]) {
    background: var(--color-surface);
  }
}
.item {
  display: flex;
  flex: 1;
  gap: 8px;
  align-items: flex-start;
  min-width: 0;
  min-height: 32px;
  padding: 5px 10px;
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: var(--color-muted);
  font: inherit;
  font-size: 14px;
  line-height: 1.5;
  text-align: start;
  text-decoration: none;
  overflow-wrap: anywhere;
  cursor: pointer;

  &:hover,
  &:focus-visible {
    color: var(--color-accent);
  }

  &[aria-current] {
    color: var(--color-accent);
    font-weight: 600;
  }
}
.label {
  flex: 1;
  min-width: 0;
}
.meta {
  flex: none;
  margin-top: 1px;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 400;
  white-space: nowrap;
}
// Line up with the first line of a label that wraps.
.icon {
  flex: none;
  margin-top: calc((1lh - 1em) / 2);
}
.ui-sidebar-nav.is-truncated {
  .item {
    align-items: center;
  }

  .label {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .icon {
    margin-top: 0;
  }
}
// Actions sit over the end of the row and appear on hover or focus, so they stay reachable by keyboard.
.actions {
  position: absolute;
  inset-block: 0;
  inset-inline-end: 2px;
  display: flex;
  align-items: center;
  gap: 2px;
  padding-inline-start: var(--space-1);
  border-radius: var(--radius-control);
  background: var(--color-surface);
  opacity: 0;

  .row:hover &,
  .row:focus-within & {
    opacity: 1;
  }

  @media (hover: none) {
    position: static;
    opacity: 1;
  }
}
.row:has(.actions):is(:hover, :focus-within) .meta {
  visibility: hidden;
}
// On the root only: a pane around the nav may carry its own `is-collapsed`.
.ui-sidebar-nav.is-collapsed {
  h2 {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .group + .group {
    margin-top: var(--space-2);
    padding-top: var(--space-2);
    border-top: 1px solid var(--color-line);
  }

  .item {
    justify-content: center;
    align-items: center;
    min-height: 36px;
    padding: 0;
  }

  .label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }

  .icon {
    width: 18px;
    height: 18px;
    margin-top: 0;
  }
}
// Always on screen as the app's main navigation, so items read as plain text and the current row stands out.
.ui-sidebar-nav--app {
  h2 {
    margin: 0 0 var(--space-1);
    padding-inline: 10px;
    font-size: 12px;
  }

  .item {
    color: var(--color-text);

    &:hover,
    &:focus-visible {
      color: var(--color-text);
    }

    &[aria-current] {
      color: var(--color-accent);
      font-weight: 600;
    }
  }

  // Keeps the accent under the actions, so hovering the current row shows no surface-coloured band.
  .row:has([aria-current]),
  .row:has([aria-current]) .actions {
    background: var(--color-accent-surface);
  }

  &:not(.is-collapsed) {
    .group + .group {
      margin-top: var(--space-4);
    }

    .item {
      min-height: 34px;
    }
  }
}
</style>
