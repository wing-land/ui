<script setup lang="ts">
import { computed } from 'vue'
import { useUiConfig } from '../lib/config'
import type { ThemeLabels, UiMenuItem } from '../lib/types'
import UiDropdownMenu from './UiDropdownMenu.vue'
import UiIcon from './UiIcon.vue'

const props = withDefaults(
  defineProps<{
    modelValue: string
    labels?: Partial<ThemeLabels>
    /** `sm` is 32px, for dense places such as a sidebar footer. */
    size?: 'md' | 'sm'
    side?: 'top' | 'right' | 'bottom' | 'left'
    align?: 'start' | 'center' | 'end'
  }>(),
  { labels: undefined, size: 'md', side: 'bottom', align: 'end' },
)
const emit = defineEmits<{ 'update:modelValue': [value: string] }>()
const ui = useUiConfig()
const text = computed<ThemeLabels>(() => ({ ...ui.value.messages.theme, ...props.labels }))
const options = [
  { value: 'system', icon: 'monitor' },
  { value: 'light', icon: 'sun' },
  { value: 'dark', icon: 'moon' },
] as const
const selected = computed(
  () => options.find((option) => option.value === props.modelValue) || options[0]!,
)
const items = computed<UiMenuItem[]>(() => [
  { type: 'label', label: text.value.theme },
  ...options.map((option) => ({
    value: option.value,
    label: text.value[option.value],
    icon: option.icon,
  })),
])
</script>

<template>
  <UiDropdownMenu
    :items="items"
    :selected="selected.value"
    :side="side"
    :align="align"
    @select="emit('update:modelValue', $event)"
  >
    <template #trigger>
      <button
        type="button"
        class="ui-theme-picker"
        :class="`ui-theme-picker--${size}`"
        :aria-label="`${text.theme} (${text.current}: ${text[selected.value]})`"
      >
        <UiIcon :name="selected.icon" />
      </button>
    </template>
  </UiDropdownMenu>
</template>

<style scoped lang="scss">
@use '../assets/scss/component-base';

@include component-base.base;

.ui-theme-picker {
  display: grid;
  place-items: center;
  width: var(--control-min);
  height: var(--control-min);
  border: 1px solid transparent;
  border-radius: var(--radius-control);
  background: transparent;
  color: inherit;
  cursor: pointer;

  &:hover,
  &[aria-expanded='true'] {
    background: var(--color-surface);
  }

  .ui-icon {
    width: 22px;
    height: 22px;
  }
}
.ui-theme-picker--sm {
  width: var(--control-dense);
  height: var(--control-dense);

  .ui-icon {
    width: 18px;
    height: 18px;
  }
}
</style>
