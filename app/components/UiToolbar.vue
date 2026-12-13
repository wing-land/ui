<script setup lang="ts">
import { ToolbarRoot } from 'reka-ui'

withDefaults(
  defineProps<{
    /** Accessible name, such as "Formatting". */
    label: string
    orientation?: 'horizontal' | 'vertical'
    /** Moves focus from the last control back to the first with the arrow keys. */
    loop?: boolean
    /** `plain` drops the frame, for a toolbar inside another frame, such as a pane header. */
    variant?: 'bordered' | 'plain'
  }>(),
  { orientation: 'horizontal', loop: true, variant: 'bordered' },
)
defineSlots<{ default?: () => unknown }>()
</script>

<template>
  <ToolbarRoot
    class="ui-toolbar"
    :class="[`ui-toolbar--${orientation}`, { 'ui-toolbar--plain': variant === 'plain' }]"
    :aria-label="label"
    :orientation="orientation"
    :loop="loop"
  >
    <slot />
  </ToolbarRoot>
</template>

<style scoped lang="scss">
@use '../assets/scss/component-base';

@include component-base.base;

.ui-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px;
  padding: 2px;
  border: 1px solid var(--color-line);
  border-radius: var(--radius-control);

  &--vertical {
    flex-direction: column;
    align-items: stretch;
  }

  &--plain {
    padding: 0;
    border: 0;
  }
}
</style>
