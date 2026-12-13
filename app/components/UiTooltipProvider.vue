<script setup lang="ts">
import { TooltipProvider } from 'reka-ui'

withDefaults(
  defineProps<{
    /** Milliseconds before a tooltip opens on hover. */
    delay?: number
    /** Within this many milliseconds of closing one tooltip, the next one opens at once. */
    skipDelay?: number
  }>(),
  { delay: 400, skipDelay: 300 },
)
defineSlots<{ default?: () => unknown }>()
</script>

<template>
  <TooltipProvider :delay-duration="delay" :skip-delay-duration="skipDelay">
    <slot />
  </TooltipProvider>
</template>
