<script setup lang="ts">
import {
  injectTooltipProviderContext,
  TooltipContent,
  TooltipPortal,
  TooltipProvider,
  TooltipRoot,
  TooltipTrigger,
} from 'reka-ui'
import type { SetupContext } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Extra description of the trigger. It is not shown on touch screens, so keep it non-essential. */
    text: string
    side?: 'top' | 'right' | 'bottom' | 'left'
    /** Milliseconds before the tooltip opens on hover. Defaults to the UiTooltipProvider's, or 400. */
    delay?: number
    disabled?: boolean
  }>(),
  { side: 'top', delay: undefined },
)
defineSlots<{ default?: () => unknown }>()
// Inside a shared provider, moving between neighbouring triggers skips the delay; alone it keeps its own.
const shared = injectTooltipProviderContext(null) !== null
const ownDelay = props.delay ?? 400
const Passthrough = (_props: unknown, { slots }: SetupContext) => slots.default?.()
</script>

<template>
  <component
    :is="shared ? Passthrough : TooltipProvider"
    v-bind="shared ? {} : { delayDuration: ownDelay }"
  >
    <TooltipRoot :delay-duration="delay" :disabled="disabled">
      <TooltipTrigger as-child><slot /></TooltipTrigger>
      <TooltipPortal>
        <TooltipContent class="ui-tooltip" :side="side" :side-offset="6" :collision-padding="8">
          {{ text }}
        </TooltipContent>
      </TooltipPortal>
    </TooltipRoot>
  </component>
</template>

<!-- Not scoped: Reka UI teleports these panels, so the scoped attribute does not reach them. -->
<style lang="scss">
@use '../assets/scss/component-base';

@include component-base.base('.ui-tooltip');

.ui-tooltip {
  z-index: var(--z-toast);
  max-width: min(280px, calc(100vw - 16px));
  padding: 4px 8px;
  border-radius: var(--radius-control);
  background: var(--color-text);
  color: var(--color-canvas);
  font-size: 12px;
  line-height: 1.5;
}
</style>
