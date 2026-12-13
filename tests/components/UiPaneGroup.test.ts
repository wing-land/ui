import { describe, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { defineComponent, h, ref } from 'vue'
import UiPane from '../../app/components/UiPane.vue'
import UiPaneGroup from '../../app/components/UiPaneGroup.vue'
import { moveEdge, normalizeSizes } from '../../app/lib/pane-group'
import { expectAccessible } from './helpers'

const shown = (container: Element, title: string) =>
  [...container.querySelectorAll('section')]
    .filter((section) => section.checkVisibility())
    .some((section) => section.textContent?.includes(`${title} body`))

const Workspace = defineComponent({
  props: { width: { type: Number, default: 1000 } },
  emits: ['close', 'reorder', 'resize'],
  setup(props, { emit }) {
    const panes = ref([
      { id: 'note', title: 'Release plan' },
      { id: 'chat', title: 'Planning chat' },
    ])
    const active = ref('note')
    const sizes = ref<number[]>([])
    const maximized = ref<string | null>(null)
    return () =>
      h('div', { style: `width: ${props.width}px; height: 400px` }, [
        h(
          UiPaneGroup,
          {
            activePane: active.value,
            'onUpdate:activePane': (value: string | undefined) => (active.value = value ?? ''),
            sizes: sizes.value,
            'onUpdate:sizes': (value: number[]) => (sizes.value = value),
            maximizedPane: maximized.value,
            'onUpdate:maximizedPane': (value: string | null) => (maximized.value = value),
            minPaneWidth: 200,
            label: 'Workspace',
            onClose: (id: string) => {
              panes.value = panes.value.filter((pane) => pane.id !== id)
              emit('close', id)
            },
            onReorder: (order: string[]) => {
              panes.value = order.map((id) => panes.value.find((pane) => pane.id === id)!)
              emit('reorder', order)
            },
            onResize: (value: number[]) => emit('resize', value),
          },
          {
            default: () =>
              panes.value.map((pane) =>
                h(
                  UiPane,
                  {
                    key: pane.id,
                    id: pane.id,
                    title: pane.title,
                    closable: true,
                    maximizable: true,
                  },
                  {
                    default: () => h('p', `${pane.title} body`),
                    'header-actions': ({
                      moveAfter,
                      canMoveAfter,
                    }: {
                      moveAfter: () => void
                      canMoveAfter: boolean
                    }) =>
                      canMoveAfter
                        ? h('button', { type: 'button', onClick: moveAfter }, `Move ${pane.title}`)
                        : null,
                  },
                ),
              ),
            'switcher-end': () => h('button', { type: 'button' }, 'Add pane'),
          },
        ),
        h('output', { 'data-active': active.value }, panes.value.map((pane) => pane.id).join(',')),
      ])
  },
})

describe('pane-group helpers', () => {
  it('normalizes weights and keeps both sides of an edge above the minimum', () => {
    expect(normalizeSizes([1, 3])).toEqual([0.25, 0.75])
    expect(normalizeSizes([0, 0])).toEqual([0.5, 0.5])
    expect(moveEdge(500, 500, 100, 200)).toEqual([600, 400])
    expect(moveEdge(500, 500, 900, 200)).toEqual([800, 200])
    expect(moveEdge(300, 100, -50, 300)).toEqual([200, 200])
  })
})

describe('UiPaneGroup', () => {
  it('lays panes side by side and resizes them with the keyboard', async () => {
    const screen = await render(Workspace)
    const note = screen.getByRole('region', { name: 'Release plan' })
    const chat = screen.getByRole('region', { name: 'Planning chat' })
    await expect.element(note).toBeVisible()
    await expect.element(chat).toBeVisible()
    expect(screen.container.querySelector('[role="tablist"]')).toBeNull()

    const handle = screen.getByRole('separator', { name: 'Resize Release plan and Planning chat' })
    await expect.element(handle).toHaveAttribute('aria-valuenow', '50')
    const before = note.element().getBoundingClientRect().width
    await userEvent.click(handle)
    await userEvent.keyboard('{ArrowRight}')
    await expect.poll(() => note.element().getBoundingClientRect().width).toBeGreaterThan(before)
    expect(screen.emitted('resize')).toHaveLength(1)
    await userEvent.keyboard('{End}')
    await expect.poll(() => chat.element().getBoundingClientRect().width).toBeLessThan(203)
    await expectAccessible(screen.container)
  })

  it('resizes with a pointer drag', async () => {
    const screen = await render(Workspace)
    const note = screen.getByRole('region', { name: 'Release plan' })
    const handle = screen.getByRole('separator').element() as HTMLElement
    const before = note.element().getBoundingClientRect().width
    const box = handle.getBoundingClientRect()
    const x = box.left + box.width / 2
    const y = box.top + box.height / 2
    const init = { bubbles: true, pointerId: 1, button: 0, clientY: y }
    handle.dispatchEvent(new PointerEvent('pointerdown', { ...init, clientX: x }))
    handle.dispatchEvent(new PointerEvent('pointermove', { ...init, clientX: x - 100 }))
    handle.dispatchEvent(new PointerEvent('pointerup', { ...init, clientX: x - 100 }))
    await expect
      .poll(() => note.element().getBoundingClientRect().width)
      .toBeCloseTo(before - 100, 0)
    expect(screen.emitted('resize')).toHaveLength(1)
  })

  it('activates, maximizes, reorders and closes panes', async () => {
    const screen = await render(Workspace)
    const output = screen.container.querySelector('output')!
    await screen.getByText('Planning chat body').click()
    expect(output.dataset.active).toBe('chat')

    await screen.getByRole('button', { name: 'Maximize' }).first().click()
    await expect.poll(() => shown(screen.container, 'Planning chat')).toBe(false)
    expect(screen.container.querySelector('[role="separator"]')).toBeNull()
    await screen.getByRole('button', { name: 'Restore layout' }).click()
    await expect.poll(() => shown(screen.container, 'Planning chat')).toBe(true)

    await screen.getByRole('button', { name: 'Move Release plan' }).click()
    expect(screen.emitted('reorder')).toEqual([[['chat', 'note']]])
    await expect.poll(() => output.textContent).toBe('chat,note')
    const sections = [...screen.container.querySelectorAll('section')].map((el) => el.id)
    expect(sections[0]).toMatch(/chat$/)
    await expect
      .element(screen.getByRole('separator'))
      .toHaveAccessibleName('Resize Planning chat and Release plan')

    await screen.getByRole('button', { name: 'Close Planning chat' }).click()
    expect(screen.emitted('close')).toEqual([['chat']])
    await expect.poll(() => output.textContent).toBe('note')
    expect(screen.container.querySelector('[role="separator"]')).toBeNull()
  })

  it('shows one pane with a switcher when narrow', async () => {
    const screen = await render(Workspace, { props: { width: 600 } })
    const tablist = screen.getByRole('tablist', { name: 'Workspace' })
    await expect.element(tablist).toBeVisible()
    await expect.element(screen.getByRole('button', { name: 'Add pane' })).toBeVisible()
    const noteTab = screen.getByRole('tab', { name: 'Release plan' })
    await expect.element(noteTab).toHaveAttribute('aria-selected', 'true')
    await expect.element(screen.getByRole('tabpanel', { name: 'Release plan' })).toBeVisible()
    expect(screen.container.querySelector('[role="separator"]')).toBeNull()
    expect(page.getByRole('button', { name: 'Maximize' }).elements()).toHaveLength(0)

    await userEvent.click(noteTab)
    await userEvent.keyboard('{ArrowRight}')
    const chatTab = screen.getByRole('tab', { name: 'Planning chat' })
    await expect.element(chatTab).toHaveFocus()
    await expect.element(chatTab).toHaveAttribute('aria-selected', 'true')
    await expect.poll(() => shown(screen.container, 'Planning chat')).toBe(true)
    expect(shown(screen.container, 'Release plan')).toBe(false)
    await expectAccessible(screen.container)

    await userEvent.keyboard('{Delete}')
    expect(screen.emitted('close')).toEqual([['chat']])
  })

  it('keeps at most maxVisible panes on screen and brings in the active one', async () => {
    const active = ref('a')
    const screen = await render(
      defineComponent(
        () => () =>
          h('div', { style: 'width: 1000px; height: 300px' }, [
            h(
              UiPaneGroup,
              {
                activePane: active.value,
                'onUpdate:activePane': (value: string | undefined) => (active.value = value ?? ''),
                maxVisible: 2,
                minPaneWidth: 200,
              },
              () =>
                ['a', 'b', 'c'].map((id) =>
                  h(UiPane, { key: id, id, title: `Pane ${id}`, reorderable: true }, () =>
                    h('p', `Pane ${id} body`),
                  ),
                ),
            ),
          ]),
      ),
    )
    await expect.poll(() => shown(screen.container, 'Pane c')).toBe(false)
    expect(shown(screen.container, 'Pane a')).toBe(true)
    const switcher = screen.getByRole('group', { name: 'Open panes' }).last()
    await expect
      .element(switcher.getByRole('button', { name: 'Pane a' }))
      .toHaveAttribute('aria-current', 'true')
    await switcher.getByRole('button', { name: 'Pane c' }).click()
    await expect.poll(() => shown(screen.container, 'Pane c')).toBe(true)
    expect(shown(screen.container, 'Pane b')).toBe(true)
    expect(shown(screen.container, 'Pane a')).toBe(false)
    await expect
      .element(screen.getByRole('separator'))
      .toHaveAccessibleName('Resize Pane b and Pane c')
    await expect.element(screen.getByRole('button', { name: 'Move right' }).last()).toBeDisabled()
    await expectAccessible(screen.container)
  })
})
