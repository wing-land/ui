<script setup lang="ts">
import { provideUiConfig, type UiConfigInput } from '../lib/config'
import UiTooltipProvider from './UiTooltipProvider.vue'

const props = defineProps<{ config: UiConfigInput }>()
provideUiConfig(() => props.config)
</script>

<!-- Tooltips inside share one provider, so moving along a row of icon buttons opens the next at once. -->
<template>
  <UiTooltipProvider><slot /></UiTooltipProvider>
</template>
