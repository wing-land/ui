<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, watch } from 'vue'
import { useClipboard } from '../lib/clipboard'
import { useUiConfig } from '../lib/config'
import { preloadImages, useImageLoading } from '../lib/image-loading'
import type { UiPhotoAlbum as Album } from '../lib/types'
import UiButton from './UiButton.vue'
import UiModal from './UiModal.vue'
import UiVisuallyHidden from './UiVisuallyHidden.vue'

const props = withDefaults(
  defineProps<{
    albumLabel?: string
    albumSuffix?: string
    photoLabel?: string
    previousLabel?: string
    nextLabel?: string
  }>(),
  {
    albumLabel: undefined,
    albumSuffix: undefined,
    photoLabel: undefined,
    previousLabel: undefined,
    nextLabel: undefined,
  },
)
const emit = defineEmits<{ close: [] }>()
const ui = useUiConfig()
const text = computed(() => {
  const { photoAlbum, common } = ui.value.messages
  return {
    album: props.albumLabel ?? photoAlbum.viewer,
    albumSuffix: props.albumSuffix ?? photoAlbum.album,
    photo: props.photoLabel ?? photoAlbum.photo,
    previous: props.previousLabel ?? common.previous,
    next: props.nextLabel ?? common.next,
  }
})
const { status: copyState, copy, reset: resetCopy } = useClipboard()
const copyStatus = computed(() =>
  copyState.value === 'copied'
    ? ui.value.messages.clipboard.linkCopied
    : copyState.value === 'error'
      ? ui.value.messages.clipboard.copyLinkFailed
      : '',
)

const modal = shallowRef<{ open: () => void } | null>(null)
const activeAlbum = shallowRef<Album | null>(null)
const activePhotoIndex = shallowRef(0)
const modalOpen = shallowRef(false)
const activePhoto = computed(() => activeAlbum.value?.photos[activePhotoIndex.value])
const imageWrap = shallowRef<HTMLElement | null>(null)
useImageLoading(imageWrap)

// Fetch the neighbors in advance so moving between photos rarely waits.
watch([activeAlbum, activePhotoIndex], ([album, index]) => {
  if (album) preloadImages([album.photos[index - 1]?.src, album.photos[index + 1]?.src])
})

function open(album: Album, photoIndex = 0) {
  if (!album.photos.length) return
  activeAlbum.value = album
  resetCopy()
  activePhotoIndex.value = Math.max(0, Math.min(photoIndex, album.photos.length - 1))
  modal.value?.open()
}

function movePhoto(direction: -1 | 1) {
  if (!activeAlbum.value) return
  const next = activePhotoIndex.value + direction
  if (next >= 0 && next < activeAlbum.value.photos.length) activePhotoIndex.value = next
}

function onKeydown(event: KeyboardEvent) {
  if (!modalOpen.value || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    movePhoto(event.key === 'ArrowLeft' ? -1 : 1)
  }
}

function onModalOpen() {
  modalOpen.value = true
  window.addEventListener('keydown', onKeydown)
}

function onModalClose() {
  modalOpen.value = false
  window.removeEventListener('keydown', onKeydown)
  activeAlbum.value = null
  resetCopy()
  emit('close')
}

async function copyLink() {
  if (!activeAlbum.value?.href) return
  await copy(new URL(activeAlbum.value.href, window.location.origin).href)
}

onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
defineExpose({ open })
</script>

<template>
  <UiModal
    ref="modal"
    class="ui-photo-album-viewer"
    :label="activeAlbum ? `${activeAlbum.title} ${text.albumSuffix}` : text.album"
    :description="activeAlbum?.description"
    size="large"
    @open="onModalOpen"
    @close="onModalClose"
  >
    <template #header>
      <div v-if="activeAlbum" class="viewer-heading">
        <h2>{{ activeAlbum.title }}</h2>
        <span class="viewer-count" aria-live="polite"
          >{{ activePhotoIndex + 1 }} / {{ activeAlbum.photos.length }}</span
        >
      </div>
    </template>
    <template v-if="activeAlbum?.href" #actions>
      <UiButton
        variant="ghost"
        :icon="copyState === 'copied' ? 'check' : 'link'"
        :label="ui.messages.clipboard.copyLink"
        @click="copyLink"
      />
      <UiVisuallyHidden role="status">{{ copyStatus }}</UiVisuallyHidden>
    </template>
    <div v-if="modalOpen && activeAlbum && activePhoto" class="viewer">
      <figure>
        <div class="viewer-stage">
          <div ref="imageWrap" class="viewer-image-wrap">
            <img
              :key="activePhoto.src"
              :src="activePhoto.src"
              :alt="activePhoto.alt"
              decoding="async"
            />
          </div>
          <div class="viewer-nav">
            <UiButton
              class="viewer-nav-button"
              icon="arrow-left"
              :label="`${text.previous} ${text.photo}`"
              :disabled="activePhotoIndex === 0"
              @click="movePhoto(-1)"
            />
            <UiButton
              class="viewer-nav-button"
              icon="arrow-right"
              :label="`${text.next} ${text.photo}`"
              :disabled="activePhotoIndex === activeAlbum.photos.length - 1"
              @click="movePhoto(1)"
            />
          </div>
        </div>
        <figcaption v-if="activePhoto.caption" aria-live="polite">
          {{ activePhoto.caption }}
        </figcaption>
      </figure>
    </div>
  </UiModal>
</template>

<style scoped lang="scss">
@use '../assets/scss/component-base';
@use '../assets/scss/image-loading';

@include component-base.base;

.viewer-heading {
  display: flex;
  align-items: baseline;
  gap: 16px;
  min-width: 0;

  h2 {
    overflow: hidden;
    margin: 0;
    font-size: 18px;
    font-weight: 600;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.viewer-count {
  flex: none;
  color: var(--color-muted);
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
.viewer figure {
  margin: 0;
}
.viewer-stage {
  position: relative;
}
.viewer-image-wrap {
  display: grid;
  place-items: center;
  min-height: min(70dvh, 760px);
  background: var(--color-surface);

  img {
    display: block;
    max-width: 100%;
    max-height: min(70dvh, 760px);
    width: auto;
    height: auto;
    object-fit: contain;

    @include image-loading.reveal;
  }
}
// Over the image on wide screens; a row under it on narrow ones so thumbs can reach.
.viewer-nav {
  position: absolute;
  inset: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-inline: var(--space-3);
  pointer-events: none;
}
.viewer-nav-button {
  border-color: var(--color-line);
  border-radius: 50%;
  background: var(--color-canvas);
  pointer-events: auto;
}
.viewer figcaption {
  min-height: 28px;
  padding-top: 12px;
  color: var(--color-muted);
  font-size: 14px;
  line-height: 1.5;
}

@media (max-width: 650px) {
  .viewer-image-wrap {
    min-height: 0;

    img {
      max-height: min(60dvh, 560px);
    }
  }

  .viewer-nav {
    position: static;
    padding: var(--space-2) 0 0;
  }
}
</style>
