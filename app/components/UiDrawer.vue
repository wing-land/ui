<script setup lang="ts">
import { shallowRef } from 'vue'
import UiModal, { type UiModalCloseReason } from './UiModal.vue'

withDefaults(
  defineProps<{
    side?: 'start' | 'end'
    label?: string
    title?: string
    description?: string
    /** Width: `small` is 280px, `default` 360px and `large` 480px. */
    size?: 'small' | 'default' | 'large'
    closeLabel?: string
    dismissible?: boolean
    beforeClose?: (reason: UiModalCloseReason) => boolean | Promise<boolean>
    /** Opens over the nearest positioned parent, such as a pane, and leaves the rest usable. */
    contained?: boolean
    /** When false, the page behind stays usable: no backdrop, no scroll lock. */
    modal?: boolean
  }>(),
  {
    side: 'start',
    label: undefined,
    title: undefined,
    description: undefined,
    size: 'default',
    closeLabel: undefined,
    dismissible: true,
    beforeClose: undefined,
    contained: false,
    modal: true,
  },
)
defineOptions({ inheritAttrs: false })
defineSlots<{ default?: () => unknown; header?: () => unknown; footer?: () => unknown }>()
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ open: []; close: [] }>()
const inner = shallowRef<InstanceType<typeof UiModal> | null>(null)

defineExpose({ open: () => inner.value?.open(), close: () => inner.value?.close() })
</script>

<template>
  <UiModal
    v-bind="$attrs"
    ref="inner"
    v-model:open="open"
    class="ui-drawer"
    :placement="side"
    :label="label"
    :title="title"
    :description="description"
    :size="size"
    :close-label="closeLabel"
    :dismissible="dismissible"
    :before-close="beforeClose"
    :contained="contained"
    :modal="modal"
    @open="emit('open')"
    @close="emit('close')"
  >
    <template v-if="$slots.header" #header><slot name="header" /></template>
    <slot />
    <template v-if="$slots.footer" #footer><slot name="footer" /></template>
  </UiModal>
</template>
