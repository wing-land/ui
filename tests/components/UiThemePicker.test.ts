import { describe, expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h } from 'vue'
import UiThemePicker from '../../app/components/UiThemePicker.vue'
import { expectAccessible } from './helpers'

async function renderPicker(props: Record<string, unknown> = {}) {
  const screen = await render(UiThemePicker, {
    props: { modelValue: 'system', ...props },
  })
  // An open menu hides the rest of the page from the accessibility tree, so keep the element.
  const trigger = screen
    .getByRole('button', { name: 'Theme (current: System)' })
    .element() as HTMLElement
  return { screen, trigger }
}

describe('UiThemePicker', () => {
  it('opens a menu with the current theme checked and emits the choice', async () => {
    const { screen, trigger } = await renderPicker()
    await userEvent.click(trigger)
    expect(trigger.getAttribute('aria-expanded')).toBe('true')
    const menu = page.getByRole('menu')
    await expect
      .element(menu.getByRole('menuitemradio', { name: 'System' }))
      .toHaveAttribute('aria-checked', 'true')
    await menu.getByRole('menuitemradio', { name: 'Dark' }).click()
    expect(screen.emitted('update:modelValue')).toEqual([['dark']])
    await vi.waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'))
    await expectAccessible(screen.container)
  })

  it('opens with ArrowDown and returns focus on Escape', async () => {
    const { trigger } = await renderPicker()
    trigger.focus()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(page.getByRole('menu')).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await vi.waitFor(() => expect(trigger.getAttribute('aria-expanded')).toBe('false'))
    await vi.waitFor(() => expect(document.activeElement).toBe(trigger))
  })

  it('stays on screen at the bottom left corner', async () => {
    await page.viewport(800, 600)
    const screen = await render(() =>
      h('div', { style: 'position: fixed; left: 0; bottom: 0' }, [
        h(UiThemePicker, { modelValue: 'light', size: 'sm', side: 'top', align: 'start' }),
      ]),
    )
    const trigger = screen.getByRole('button', { name: 'Theme (current: Light)' }).element()
    expect(trigger.getBoundingClientRect().width).toBe(32)
    await userEvent.click(trigger)
    const menu = page.getByRole('menu')
    await expect.element(menu).toBeVisible()
    const box = menu.element().getBoundingClientRect()
    expect(box.left).toBeGreaterThanOrEqual(0)
    expect(box.bottom).toBeLessThanOrEqual(600)
  })
})
