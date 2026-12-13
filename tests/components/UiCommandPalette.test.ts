import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiCommandPalette from '../../app/components/UiCommandPalette.vue'
import { expectAccessible } from './helpers'

const items = [
  { type: 'label' as const, label: 'Pages' },
  { value: 'design', label: 'Design review', meta: '2 days ago', icon: 'link' as const },
  { value: 'meeting', label: 'Weekly meeting', href: '#meeting' },
  { type: 'label' as const, label: 'Actions' },
  { value: 'new', label: 'New page', shortcut: 'N' },
]

describe('UiCommandPalette', () => {
  it('focuses the input and moves the highlight with the arrow keys', async () => {
    await render(UiCommandPalette, { props: { items, label: 'Go to', open: true } })
    const input = page.getByRole('combobox', { name: 'Go to' })
    await expect.element(input).toHaveFocus()
    await expect
      .element(page.getByRole('option', { name: /Design review/ }))
      .toHaveAttribute('aria-selected', 'true')
    await userEvent.keyboard('{ArrowDown}')
    const meeting = page.getByRole('option', { name: 'Weekly meeting' })
    await expect.element(meeting).toHaveAttribute('aria-selected', 'true')
    await expect.element(input).toHaveAttribute('aria-activedescendant', meeting.element().id)
    await userEvent.keyboard('{ArrowUp}{ArrowUp}')
    await expect
      .element(page.getByRole('option', { name: /New page/ }))
      .toHaveAttribute('aria-selected', 'true')
    await expectAccessible(document.querySelector('.ui-command-palette')!)
  })

  it('emits the chosen value on Enter and closes', async () => {
    const screen = await render(UiCommandPalette, { props: { items, label: 'Go to', open: true } })
    await expect.element(page.getByRole('combobox')).toHaveFocus()
    await userEvent.keyboard('{Enter}')
    const [[value, event]] = screen.emitted('select') as [[string, KeyboardEvent]]
    expect(value).toBe('design')
    expect(event).toBeInstanceOf(KeyboardEvent)
    expect(screen.emitted('update:open')).toEqual([[false]])
  })

  it('passes Shift+Enter on a link to select instead of following it', async () => {
    const screen = await render(UiCommandPalette, { props: { items, label: 'Go to', open: true } })
    await expect.element(page.getByRole('combobox')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}{Shift>}{Enter}{/Shift}')
    const [[value, event]] = screen.emitted('select') as [[string, KeyboardEvent]]
    expect(value).toBe('meeting')
    expect(event.shiftKey).toBe(true)
    expect(location.hash).not.toBe('#meeting')
  })

  it('runs an item action without choosing the option', async () => {
    const acted: string[] = []
    const screen = await render(UiCommandPalette, {
      props: { items, label: 'Go to', open: true },
      slots: {
        'item-actions': ({ item }: { item: { value: string } }) =>
          h(
            'button',
            { type: 'button', tabindex: -1, onClick: () => acted.push(item.value) },
            'Beside',
          ),
      },
    })
    await expect.element(page.getByRole('combobox')).toHaveFocus()
    const design = document.querySelector<HTMLElement>('.ui-command-palette__actions button')!
    design.click()
    expect(acted).toEqual(['design'])
    expect(screen.emitted('select')).toBeUndefined()
    await expect.element(page.getByRole('combobox')).toHaveFocus()
    await expectAccessible(document.querySelector('.ui-command-palette')!)
  })

  it('follows a link option on Enter', async () => {
    const screen = await render(UiCommandPalette, { props: { items, label: 'Go to', open: true } })
    await expect.element(page.getByRole('combobox')).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}{Enter}')
    expect(location.hash).toBe('#meeting')
    expect((screen.emitted('select') as unknown[][])[0]![0]).toBe('meeting')
    history.replaceState(null, '', location.pathname)
  })

  it('shows the empty text for a query without results', async () => {
    await render(UiCommandPalette, {
      props: { items: [], label: 'Go to', open: true, query: 'zzz', emptyText: 'Nothing found' },
    })
    await expect.element(page.getByText('Nothing found')).toBeVisible()
  })
})

describe('UiCommandPalette results', () => {
  it('keeps the first option highlighted when results arrive after typing', async () => {
    const actions = [
      { type: 'label' as const, label: 'Actions' },
      { value: 'search', label: 'Search' },
    ]
    const screen = await render(UiCommandPalette, {
      props: { items: actions, label: 'Go to', open: true },
    })
    await expect
      .element(page.getByRole('option', { name: 'Search' }))
      .toHaveAttribute('aria-selected', 'true')
    await screen.rerender({
      items: [{ value: 'design', label: 'Design review' }, ...actions],
    } as never)
    await expect
      .element(page.getByRole('option', { name: 'Design review' }))
      .toHaveAttribute('aria-selected', 'true')
  })
})
