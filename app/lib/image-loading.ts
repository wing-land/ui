import { onBeforeUnmount, watch, type Ref } from 'vue'

export const IMAGE_LOADING_ATTRIBUTE = 'data-ui-loading'

/**
 * Marks images inside `root` that are still loading with `data-ui-loading`, so styles can hide them
 * and fade them in. Images start visible: only ones found unfinished after mount are marked, so an
 * image that loaded before hydration (or a page without JavaScript) never stays hidden.
 * `root` may appear later (v-if) and may itself be an image; images added later are tracked too.
 */
export function useImageLoading(root: Readonly<Ref<HTMLElement | null>>) {
  let observer: MutationObserver | null = null
  let attached: HTMLElement | null = null

  function track(image: HTMLImageElement) {
    if (image.complete) image.removeAttribute(IMAGE_LOADING_ATTRIBUTE)
    else image.setAttribute(IMAGE_LOADING_ATTRIBUTE, '')
  }

  function trackWithin(node: Node) {
    if (node instanceof HTMLImageElement) track(node)
    else if (node instanceof Element) node.querySelectorAll('img').forEach(track)
  }

  // `load` and `error` do not bubble, so they are caught in the capture phase.
  function onSettled(event: Event) {
    if (event.target instanceof HTMLImageElement) {
      event.target.removeAttribute(IMAGE_LOADING_ATTRIBUTE)
    }
  }

  function detach() {
    observer?.disconnect()
    attached?.removeEventListener('load', onSettled, true)
    attached?.removeEventListener('error', onSettled, true)
    attached = null
  }

  function attach(element: HTMLElement) {
    attached = element
    element.addEventListener('load', onSettled, true)
    element.addEventListener('error', onSettled, true)
    trackWithin(element)
    observer ??= new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === 'attributes') trackWithin(record.target)
        else record.addedNodes.forEach(trackWithin)
      }
    })
    observer.observe(element, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['src', 'srcset'],
    })
  }

  watch(
    root,
    (element) => {
      detach()
      if (element) attach(element)
    },
    { immediate: true, flush: 'post' },
  )
  onBeforeUnmount(detach)
}

/** Starts downloading images ahead of time, for example the photos next to the one on screen. */
export function preloadImages(sources: readonly (string | undefined)[]) {
  for (const src of sources) {
    if (src) new Image().src = src
  }
}
