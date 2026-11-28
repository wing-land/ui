<script setup lang="ts">
import { shallowRef } from 'vue'
import { useUiConfig } from '../lib/config'
import { useImageLoading } from '../lib/image-loading'
import UiModal from './UiModal.vue'

defineProps<{ src: string; alt: string; caption?: string; label?: string }>()
const ui = useUiConfig()
const modal = shallowRef<{ open: () => void } | null>(null)
const isOpen = shallowRef(false)
const trigger = shallowRef<HTMLElement | null>(null)
const preview = shallowRef<HTMLElement | null>(null)
useImageLoading(trigger)
useImageLoading(preview)
</script>

<template>
  <button
    ref="trigger"
    class="image-trigger ui-image-lightbox"
    type="button"
    :aria-label="ui.messages.image.viewLarger(alt)"
    @click="modal?.open()"
  >
    <slot />
  </button>
  <UiModal
    ref="modal"
    :label="label ?? ui.messages.image.preview"
    size="large"
    @open="isOpen = true"
    @close="isOpen = false"
  >
    <template v-if="caption" #header
      ><p class="image-caption">{{ caption }}</p></template
    >
    <img v-if="isOpen" ref="preview" class="image-preview" :src="src" :alt="alt" />
  </UiModal>
</template>

<style scoped lang="scss">
@use '../assets/scss/component-base';
@use '../assets/scss/image-loading';

@include component-base.base;

.image-trigger {
  display: block;
  width: 100%;
  padding: 0;
  border: 0;
  background: transparent;
  text-align: left;
  cursor: zoom-in;

  // Only while loading, so transparent images keep the page behind them once shown.
  &:has(img[data-ui-loading]) {
    background: var(--color-surface);
  }
}
// Slot content is the app's image, so the reveal rules are written out for :slotted().
.image-trigger :slotted(img) {
  color: transparent;
  transition: opacity 200ms ease-out;

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
}
.image-trigger :slotted(img[data-ui-loading]) {
  opacity: 0;
}
.image-caption {
  margin: 0;
  color: var(--color-muted);
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.image-preview {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: calc(100dvh - 104px);
  margin-inline: auto;
  object-fit: contain;

  @include image-loading.reveal;
}
</style>
