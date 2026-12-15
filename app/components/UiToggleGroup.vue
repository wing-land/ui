<script setup lang="ts">
import { computed } from 'vue'
import { useUiConfig } from '../lib/config'
import type { UiToggleGroupItem } from '../lib/types'
import UiIcon from './UiIcon.vue'

const props = withDefaults(
  defineProps<{
    items: readonly (string | UiToggleGroupItem)[]
    /** Accessible name of the group. */
    label: string
    multiple?: boolean
    /** Adds a first button that clears the selection. Pass a string to change its text. */
    allOption?: boolean | string
    /** `sm` is 32px tall with tighter padding, for narrow places such as sidebars. */
    size?: 'md' | 'sm'
    /** `segmented` joins the buttons into one bar, for switching modes or views in a small space. */
    variant?: 'pills' | 'segmented'
  }>(),
  { allOption: false, size: 'md', variant: 'pills' },
)
const selected = defineModel<string | null | readonly string[]>({ required: true })
const ui = useUiConfig()

const options = computed(() =>
  props.items.map((item) => (typeof item === 'string' ? { value: item, label: item } : item)),
)
const allLabel = computed(() =>
  typeof props.allOption === 'string' ? props.allOption : ui.value.messages.common.all,
)
const selectedValues = computed<readonly string[]>(() => {
  const value = selected.value
  if (Array.isArray(value)) return value
  return typeof value === 'string' ? [value] : []
})

function isSelected(value: string) {
  return selectedValues.value.includes(value)
}

function toggle(value: string) {
  if (!props.multiple) {
    selected.value = value
    return
  }
  const values = selectedValues.value
  selected.value = values.includes(value) ? values.filter((v) => v !== value) : [...values, value]
}

function clear() {
  selected.value = props.multiple ? [] : null
}
</script>

<template>
  <div
    class="ui-toggle-group"
    :class="{
      'ui-toggle-group--sm': size === 'sm',
      'ui-toggle-group--segmented': variant === 'segmented',
    }"
    role="group"
    :aria-label="label"
  >
    <button
      v-if="allOption"
      type="button"
      class="ui-toggle-group__item"
      :aria-pressed="selectedValues.length === 0"
      @click="clear"
    >
      {{ allLabel }}
    </button>
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      class="ui-toggle-group__item"
      :aria-pressed="isSelected(option.value)"
      :disabled="option.disabled"
      @click="toggle(option.value)"
    >
      <UiIcon v-if="option.icon" :name="option.icon" class="ui-toggle-group__icon" />{{
        option.label
      }}<span v-if="option.count !== undefined" class="ui-toggle-group__count">{{
        option.count
      }}</span>
    </button>
  </div>
</template>

<style scoped lang="scss">
@use '../assets/scss/component-base';

@include component-base.base;

.ui-toggle-group {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}
.ui-toggle-group__item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 40px;
  padding: 6px 16px;
  border: 1px solid var(--color-line);
  border-radius: 999px;
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-size: var(--font-size-small);
  cursor: pointer;

  &:hover {
    background: var(--color-surface);
  }

  &[aria-pressed='true'] {
    border-color: var(--color-accent);
    background: var(--color-accent);
    color: var(--color-on-accent);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}
.ui-toggle-group--sm {
  gap: 6px;

  .ui-toggle-group__item {
    min-height: var(--control-dense);
    padding: 4px 12px;
  }
}
.ui-toggle-group--segmented {
  display: inline-flex;
  flex-wrap: nowrap;
  gap: 0;
  max-width: 100%;
  // A bar wider than its column scrolls sideways, so no option is cut off out of reach.
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  border: 1px solid var(--color-line);
  border-radius: 999px;

  .ui-toggle-group__item {
    min-height: 34px;
    padding: 4px 14px;
    border: 0;
    border-radius: 0;
    white-space: nowrap;

    & + .ui-toggle-group__item {
      border-inline-start: 1px solid var(--color-line);
    }

    &[aria-pressed='true'] + .ui-toggle-group__item {
      border-inline-start-color: var(--color-accent);
    }

    // The bar clips the outline, so the ring is drawn inside the button.
    &:focus-visible {
      outline-offset: calc(var(--focus-ring-width) * -1 - 2px);
    }
  }

  // With its border the small bar is as tall as a small button, so the two line up in a toolbar row.
  &.ui-toggle-group--sm .ui-toggle-group__item {
    min-height: calc(var(--control-dense) - 2px);
    padding: 2px 12px;
  }
}
.ui-toggle-group__icon {
  flex: none;
  width: 16px;
  height: 16px;
}
.ui-toggle-group__count {
  font-variant-numeric: tabular-nums;
  opacity: 0.75;
}
</style>
