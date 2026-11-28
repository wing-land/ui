import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiAvatar from '../../app/components/UiAvatar.vue'
import UiImageLightbox from '../../app/components/UiImageLightbox.vue'
import UiPhotoAlbumCard from '../../app/components/UiPhotoAlbumCard.vue'

// A distinct image per test, so one test's cached copy does not make another's load instantly.
function pixel(name: string) {
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"><!--${name}--></svg>`)}`
}

function card(cover: string, style = '') {
  return () =>
    h('div', { style }, [
      h(UiPhotoAlbumCard, { cover, coverAlt: 'Cover photo', title: 'Trip', style: 'width: 200px' }),
    ])
}

describe('image loading reveal', () => {
  it('hides a cover until it loads, then shows it', async () => {
    // A lazy image below the fold stays unloaded until it is scrolled into view.
    await render({ setup: () => card(pixel('lazy-card'), 'margin-top: 4000px') })
    const image = page.getByRole('img', { name: 'Cover photo' })
    await expect.element(image).toHaveAttribute('data-ui-loading')
    image.element().scrollIntoView()
    await expect.element(image).not.toHaveAttribute('data-ui-loading')
  })

  it('leaves an image that has already loaded visible', async () => {
    await render({ setup: () => card(pixel('loaded-card')) })
    const image = page.getByRole('img', { name: 'Cover photo' })
    await expect.poll(() => (image.element() as HTMLImageElement).complete).toBe(true)
    await expect.element(image).not.toHaveAttribute('data-ui-loading')
  })

  it('does not keep a broken image hidden', async () => {
    await render({ setup: () => card('/missing-image.webp') })
    const image = page.getByRole('img', { name: 'Cover photo' })
    await expect.element(image).not.toHaveAttribute('data-ui-loading')
  })

  it('shows an avatar photo once loaded and keeps the initials fallback for broken ones', async () => {
    await render({
      setup: () => () =>
        h('div', [
          h(UiAvatar, { name: 'Ada Lovelace', src: pixel('avatar'), alt: 'Ada' }),
          h(UiAvatar, { name: 'Grace Hopper', src: '/missing-avatar.webp', alt: 'Grace' }),
        ]),
    })
    const photo = page.getByRole('img', { name: 'Ada' })
    await expect.poll(() => (photo.element() as HTMLImageElement).complete).toBe(true)
    await expect.element(photo).not.toHaveAttribute('data-ui-loading')
    await expect.element(page.getByRole('img', { name: 'Grace' })).toHaveTextContent('GH')
  })

  it('tracks images passed into a lightbox slot', async () => {
    await render({
      setup: () => () =>
        h('div', { style: 'margin-top: 4000px' }, [
          h(UiImageLightbox, { src: pixel('preview'), alt: 'Diagram' }, () =>
            h('img', {
              src: pixel('slot'),
              alt: 'Diagram',
              loading: 'lazy',
              width: 40,
              height: 40,
            }),
          ),
        ]),
    })
    const image = page.getByRole('img', { name: 'Diagram' })
    await expect.element(image).toHaveAttribute('data-ui-loading')
    image.element().scrollIntoView()
    await expect.element(image).not.toHaveAttribute('data-ui-loading')
  })
})
