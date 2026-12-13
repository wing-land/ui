<script setup lang="ts">
withDefaults(
  defineProps<{
    /** `prose` is as wide as body text, for reading or chat; `wide` is for side-by-side areas. */
    size?: 'default' | 'prose' | 'wide'
  }>(),
  { size: 'default' },
)
defineSlots<{ default?: () => unknown }>()
</script>

<template>
  <div class="ui-container" :class="size === 'default' ? undefined : `ui-container--${size}`">
    <slot />
  </div>
</template>

<style scoped lang="scss">
@use '../assets/scss/component-base';

@include component-base.base;

.ui-container {
  width: min(var(--width-site), calc(100% - 2 * var(--gutter)));
  margin-inline: auto;
}
.ui-container--prose {
  width: min(var(--width-prose), calc(100% - 2 * var(--gutter)));
}
.ui-container--wide {
  width: min(var(--width-wide), calc(100% - 2 * var(--gutter)));
}
</style>
