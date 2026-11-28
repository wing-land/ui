import { describe, expect, it } from 'vitest'
import { h, shallowRef } from 'vue'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiPhotoAlbumViewer from '../../app/components/UiPhotoAlbumViewer.vue'
import type { UiPhotoAlbum } from '../../app/lib/types'
import { expectAccessible } from './helpers'

const pixel = 'data:image/gif;base64,R0lGODlhAQABAAAAACw='

function harness(album: UiPhotoAlbum) {
  const viewer = shallowRef<{ open: (album: UiPhotoAlbum) => void } | null>(null)
  return () => [
    h('button', { type: 'button', onClick: () => viewer.value?.open(album) }, 'Open album'),
    h(UiPhotoAlbumViewer, { ref: viewer }),
  ]
}

const album: UiPhotoAlbum = {
  title: 'Trip',
  href: '/gallery/trip',
  photos: [
    { src: pixel, alt: 'First photo', caption: 'First caption' },
    { src: pixel, alt: 'Second photo' },
  ],
}

describe('UiPhotoAlbumViewer', () => {
  it('moves between photos with the buttons beside the image and the arrow keys', async () => {
    await render({ setup: () => harness(album) })
    await page.getByRole('button', { name: 'Open album' }).click()
    const dialog = page.getByRole('dialog', { name: 'Trip album' })
    await expect.element(dialog).toBeVisible()
    await expectAccessible(dialog.element())

    const previous = page.getByRole('button', { name: 'Previous photo' })
    const next = page.getByRole('button', { name: 'Next photo' })
    await expect.element(previous).toBeDisabled()
    await expect.element(page.getByText('1 / 2')).toBeVisible()
    await expect.element(page.getByText('First caption')).toBeVisible()

    await next.click()
    await expect.element(page.getByText('2 / 2')).toBeVisible()
    await expect.element(next).toBeDisabled()
    await expect.element(page.getByRole('img', { name: 'Second photo' })).toBeVisible()

    await userEvent.keyboard('{ArrowLeft}')
    await expect.element(page.getByText('1 / 2')).toBeVisible()
  })

  it('shows the album description and uses it as the dialog description', async () => {
    await render({
      setup: () => harness({ ...album, description: 'Photos from a weekend trip.' }),
    })
    await page.getByRole('button', { name: 'Open album' }).click()
    const dialog = page.getByRole('dialog', { name: 'Trip album' })
    await expect.element(dialog).toHaveAccessibleDescription('Photos from a weekend trip.')
    await expect.element(dialog.getByText('Photos from a weekend trip.')).toBeVisible()
  })

  it('copies the album link from the header and announces it', async () => {
    let copied = ''
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText: async (text: string) => void (copied = text) },
    })
    await render({ setup: () => harness(album) })
    await page.getByRole('button', { name: 'Open album' }).click()
    await page.getByRole('button', { name: 'Copy link' }).click()
    expect(copied).toBe(new URL('/gallery/trip', window.location.origin).href)
    await expect.element(page.getByRole('status')).toHaveTextContent('Link copied.')
  })

  it('has no copy button when the album has no link', async () => {
    await render({ setup: () => harness({ ...album, href: undefined }) })
    await page.getByRole('button', { name: 'Open album' }).click()
    await expect.element(page.getByRole('dialog')).toBeVisible()
    await expect.element(page.getByRole('button', { name: 'Copy link' })).not.toBeInTheDocument()
  })
})
