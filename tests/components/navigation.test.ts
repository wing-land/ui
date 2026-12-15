import { describe, expect, it } from 'vitest'
import { h } from 'vue'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import UiSidebarNav from '../../app/components/UiSidebarNav.vue'
import UiSiteHeader from '../../app/components/UiSiteHeader.vue'
import { currentValue } from '../../app/lib/navigation'
import { expectAccessible } from './helpers'

describe('currentValue', () => {
  it('distinguishes the page from its section', () => {
    expect(currentValue('/posts', '/posts/')).toBe('page')
    expect(currentValue('/posts', '/posts/hello', 'exact')).toBeUndefined()
    expect(currentValue('/posts', '/posts/hello', 'prefix')).toBe('true')
    expect(currentValue('/', '/posts', 'prefix')).toBeUndefined()
    expect(currentValue('/guide.html', '/guide')).toBe('page')
    expect(currentValue('/post', '/posts', 'prefix')).toBeUndefined()
  })

  it('compares fragment-only links as written', () => {
    expect(currentValue('#inbox', '#inbox')).toBe('page')
    expect(currentValue('#projects', '#inbox')).toBeUndefined()
  })
})

const navigation = [
  { href: '/', label: 'Home' },
  { href: '/posts', label: 'Posts' },
]

describe('UiSiteHeader', () => {
  it('marks the current section with prefix matching', async () => {
    await render(UiSiteHeader, {
      props: {
        navigation,
        brandHref: '/',
        brandLabel: 'Home page',
        activeHref: '/posts/hello',
        match: 'prefix',
      },
    })
    await expect
      .element(page.getByRole('link', { name: 'Posts' }))
      .toHaveAttribute('aria-current', 'true')
    await expect
      .element(page.getByRole('link', { name: 'Home', exact: true }))
      .not.toHaveAttribute('aria-current')
  })

  it('folds the navigation behind a menu button on narrow screens', async () => {
    await page.viewport(400, 800)
    const screen = await render(UiSiteHeader, {
      props: { navigation, brandHref: '/', brandLabel: 'Home page', collapsible: true },
    })
    const nav = screen.container.querySelector('nav')!
    const menu = page.getByRole('button', { name: 'Menu' })
    await expect.element(menu).toHaveAttribute('aria-expanded', 'false')
    await expect.element(nav).not.toBeVisible()
    await menu.click()
    await expect.element(page.getByRole('link', { name: 'Posts' })).toBeVisible()
    await userEvent.keyboard('{Escape}')
    await expect.element(menu).toHaveAttribute('aria-expanded', 'false')
    await expect.element(menu).toHaveFocus()
    const menuElement = menu.element()
    await page.viewport(1280, 800)
    await expect.element(menuElement).not.toBeVisible()
    await expect.element(nav).toBeVisible()
  })
})

describe('UiSidebarNav', () => {
  it('draws item icons as decoration and keeps the label as the link name', async () => {
    const screen = await render(UiSidebarNav, {
      props: {
        currentHref: '#tokens',
        groups: [
          {
            label: 'Settings',
            items: [
              { href: '#profile', label: 'Profile', icon: 'user' },
              { href: '#tokens', label: 'Access tokens', icon: 'key' },
            ],
          },
        ],
      },
    })

    const current = screen.getByRole('link', { name: 'Access tokens' })
    await expect.element(current).toHaveAttribute('aria-current', 'page')
    const icon = current.element().querySelector('svg')
    expect(icon?.getAttribute('aria-hidden')).toBe('true')
  })

  const history = [
    { items: [{ id: 'home', label: 'Home', icon: 'home' as const }] },
    {
      label: 'Recent notes',
      items: [
        { id: 'n1', label: 'Release plan', icon: 'note' as const, meta: '2m' },
        { id: 'n2', label: 'Weekly meeting', icon: 'note' as const },
      ],
    },
  ]

  it('renders items without href as buttons and reports the click', async () => {
    const screen = await render(UiSidebarNav, {
      props: { groups: history, currentId: 'n1' },
      slots: {
        'item-actions': ({ item }: { item: { label: string } }) =>
          h('button', { type: 'button' }, `Open ${item.label} beside`),
      },
    })
    const current = screen.getByRole('button', { name: /^Release plan/ })
    await expect.element(current).toHaveAttribute('aria-current', 'true')
    await expect.element(screen.getByRole('heading', { name: 'Recent notes' })).toBeVisible()
    expect(screen.container.querySelectorAll('h2')).toHaveLength(1)

    await screen.getByRole('button', { name: 'Weekly meeting', exact: true }).click()
    const [[item, event]] = screen.emitted('select') as [[{ id: string }, MouseEvent]]
    expect(item.id).toBe('n2')
    expect(event).toBeInstanceOf(MouseEvent)

    ;(current.element() as HTMLElement).focus()
    await userEvent.tab()
    await expect
      .element(screen.getByRole('button', { name: 'Open Release plan beside' }))
      .toHaveFocus()
    await expectAccessible(screen.container)
  })

  it('reads as an app sidebar with variant="app" and keeps its behavior', async () => {
    const screen = await render(UiSidebarNav, {
      props: { groups: history, currentId: 'n1', variant: 'app', truncate: true },
      slots: {
        'item-actions': ({ item }: { item: { label: string } }) =>
          h('button', { type: 'button' }, `Open ${item.label} beside`),
      },
    })
    const nav = screen.getByRole('navigation').element()
    expect(nav.classList).toContain('ui-sidebar-nav--app')
    const current = screen.getByRole('button', { name: /^Release plan/ }).element() as HTMLElement
    const other = screen.getByRole('button', { name: 'Weekly meeting', exact: true }).element()
    // Resolves a token to the computed color, to compare with the items' computed styles.
    const token = (name: string) => {
      const probe = nav.appendChild(document.createElement('span'))
      probe.style.color = `var(${name})`
      const value = getComputedStyle(probe).color
      probe.remove()
      return value
    }
    expect(getComputedStyle(other).color).toBe(token('--color-text'))
    expect(getComputedStyle(other).minHeight).toBe('34px')
    expect(getComputedStyle(current).color).toBe(token('--color-accent'))
    expect(getComputedStyle(current.closest('.row')!).backgroundColor).toBe(
      token('--color-accent-surface'),
    )

    await screen.getByRole('button', { name: 'Weekly meeting', exact: true }).click()
    expect(screen.emitted('select')).toHaveLength(1)
    current.focus()
    await userEvent.tab()
    await expect
      .element(screen.getByRole('button', { name: 'Open Release plan beside' }))
      .toHaveFocus()
    await expectAccessible(screen.container)
  })

  it('keeps the labels as names when collapsed into an icon rail', async () => {
    const screen = await render(UiSidebarNav, {
      props: { groups: history, collapsed: true },
      slots: { 'item-actions': () => h('button', { type: 'button' }, 'Beside') },
    })
    const home = screen.getByRole('button', { name: 'Home' })
    expect(home.element().querySelector('.label')!.getBoundingClientRect().width).toBeLessThan(2)
    await expect.element(screen.getByRole('heading', { name: 'Recent notes' })).toBeInTheDocument()
    expect(screen.container.querySelector('.meta')).toBeNull()
    expect(screen.container.querySelector('.actions')).toBeNull()
    await userEvent.tab()
    await expect.element(home).toHaveFocus()
    await expect.element(page.getByRole('tooltip', { name: 'Home' })).toBeInTheDocument()
    await expectAccessible(screen.container)
  })

  it('keeps its labels inside a collapsed pane', async () => {
    const screen = await render(
      () => h('div', { class: 'is-collapsed' }, [h(UiSidebarNav, { groups: history })]),
    )
    const home = screen.getByRole('button', { name: 'Home' })
    expect(home.element().querySelector('.label')!.getBoundingClientRect().width).toBeGreaterThan(20)
  })
})
