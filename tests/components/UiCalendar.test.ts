import { describe, expect, it } from 'vitest'
import { userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-vue'
import { h } from 'vue'
import UiCalendar from '../../app/components/UiCalendar.vue'
import { expectAccessible } from './helpers'

const events = [
  {
    key: 'meeting',
    title: 'Meeting',
    start: '2026-11-16T10:00',
    end: '2026-11-16T11:00',
    href: '/meeting',
  },
  { key: 'review', title: 'Review', start: '2026-11-16T10:30', end: '2026-11-16T12:00' },
  { key: 'report', title: 'Report', start: '2026-11-16T18:00', kind: 'deadline' as const },
  { key: 'trip', title: 'Trip', start: '2026-11-18', end: '2026-11-20' },
]

describe('UiCalendar', () => {
  it('is a grid whose days name their date, today, and events', async () => {
    const screen = await render(UiCalendar, {
      props: { events, label: 'November', today: '2026-11-16', date: '2026-11-16' },
    })
    await expect.element(screen.getByRole('grid', { name: 'November' })).toBeVisible()
    await expect.element(screen.getByRole('columnheader', { name: 'Sunday' })).toBeVisible()
    const day = screen.getByRole('gridcell', {
      name: /November 16.*Today.*3 events: Meeting, Review, Report/,
    })
    await expect.element(day).toHaveAttribute('aria-selected', 'true')
    await expect.element(day).toHaveAttribute('aria-current', 'date')
    await screen.getByRole('gridcell', { name: /November 19.*1 event: Trip/ }).click()
    expect(screen.emitted('update:date')).toEqual([['2026-11-19']])
    await expectAccessible(screen.container)
  })

  it('moves the selection with the arrow keys', async () => {
    const screen = await render(UiCalendar, {
      props: {
        events: [],
        label: 'November',
        today: '2026-11-16',
        date: '2026-11-16',
        'onUpdate:date': (value: string) => screen.rerender({ date: value }),
      },
    })
    await screen.getByRole('gridcell', { name: /November 16/ }).click()
    await userEvent.keyboard('{ArrowDown}')
    await expect.element(screen.getByRole('gridcell', { name: /November 23/ })).toHaveFocus()
  })

  it('groups the week by day and reads times and deadlines in full', async () => {
    const screen = await render(UiCalendar, {
      props: { events, view: 'week', label: 'Week', today: '2026-11-16', date: '2026-11-16' },
    })
    const monday = screen.getByRole('group', { name: 'Monday, November 16', exact: true })
    await expect
      .element(monday.getByRole('link', { name: /^10:00\s?–11:00 Meeting$/ }))
      .toBeVisible()
    expect(monday.element().textContent).toContain('Due 18:00')
    await expectAccessible(screen.container)
  })

  it('places overlapping events side by side in the day view', async () => {
    const screen = await render(UiCalendar, {
      props: { events, view: 'day', label: 'November 16', today: '2026-11-16', date: '2026-11-16' },
    })
    const meeting = screen.getByRole('link', { name: /Meeting/ }).element() as HTMLElement
    const review = screen.container.querySelector<HTMLElement>('.ui-calendar__event:not(a)')!
    expect(meeting.getBoundingClientRect().right).toBeLessThanOrEqual(
      review.getBoundingClientRect().left,
    )
  })

  it('shows a compact month of day links with marked days', async () => {
    const screen = await render(UiCalendar, {
      props: {
        events,
        size: 'compact',
        label: 'November',
        today: '2026-11-16',
        date: '2026-11-12',
        dayHref: (day: string) => `/dates/${day}`,
        markedDays: ['2026-11-12'],
        markedLabel: 'has a page',
      },
    })
    await expect.element(screen.getByRole('table', { name: 'November' })).toBeVisible()
    const marked = screen.getByRole('link', { name: 'Thursday, November 12, has a page' })
    await expect.element(marked).toHaveAttribute('href', '/dates/2026-11-12')
    await expect.element(marked).toHaveAttribute('aria-current', 'page')
    await expect
      .element(screen.getByRole('link', { name: 'Monday, November 16, Today' }))
      .toHaveAttribute('aria-current', 'date')
    expect(screen.container.querySelector('.ui-calendar__chip')).toBeNull()
    await expectAccessible(screen.container)
  })

  it('selects a day with a button when there are no day links', async () => {
    const screen = await render(UiCalendar, {
      props: {
        events: [],
        size: 'compact',
        label: 'November',
        today: '2026-11-16',
        date: '2026-11-16',
      },
    })
    await screen.getByRole('button', { name: /November 20/ }).click()
    expect(screen.emitted('update:date')).toEqual([['2026-11-20']])
  })

  it('reports clicks on events when the app listens for selectEvent', async () => {
    const chosen: [string, boolean][] = []
    const screen = await render(UiCalendar, {
      props: {
        events,
        view: 'week',
        label: 'Week',
        today: '2026-11-16',
        date: '2026-11-16',
        onSelectEvent: (event: { key: string }, native: MouseEvent) =>
          chosen.push([event.key, native.shiftKey]),
      },
    })
    const monday = screen.getByRole('group', { name: 'Monday, November 16', exact: true })
    await monday.getByRole('button', { name: /Review/ }).click()
    expect(chosen).toEqual([['review', false]])
    await expectAccessible(screen.container)

    await screen.rerender({ view: 'month' })
    const chip = [...screen.container.querySelectorAll<HTMLElement>('.ui-calendar__chip')].find(
      (element) => element.textContent?.includes('Trip'),
    )!
    chip.click()
    expect(chosen.at(-1)).toEqual(['trip', false])
  })

  it('keeps plain text events without a listener', async () => {
    const screen = await render(UiCalendar, {
      props: { events, view: 'week', label: 'Week', today: '2026-11-16', date: '2026-11-16' },
    })
    expect(screen.container.querySelector('.ui-calendar__event:is(button)')).toBeNull()
  })

  it('scrolls a week sideways in a narrow frame instead of squeezing the days', async () => {
    const screen = await render(() =>
      h('div', { style: 'width: 360px' }, [
        h(UiCalendar, {
          events,
          view: 'week',
          label: 'Week',
          today: '2026-11-16',
          date: '2026-11-16',
        }),
      ]),
    )
    const head = screen.container.querySelector<HTMLElement>('.ui-calendar__head')!
    expect(head.getBoundingClientRect().width).toBeGreaterThanOrEqual(72)
    const calendar = screen.container.querySelector<HTMLElement>('.ui-calendar')!
    expect(calendar.scrollWidth).toBeGreaterThan(calendar.clientWidth)
  })
})
