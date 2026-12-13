---
api:
  UiCalendar:
    props:
      events: 'Events. `UiCalendarEvent` is `{ key, title, start, end?, kind?, href?, highlighted? }`. `start` and `end` are `YYYY-MM-DD` for all-day events and `YYYY-MM-DDTHH:mm` for timed ones; `end` is exclusive.'
      label: 'Accessible name of the calendar, such as the period it shows.'
      view: '`month`, `week`, or `day`.'
      today: 'Today as `YYYY-MM-DD`, in the time zone the app shows.'
      weekStartsOn: '`0` starts weeks on Sunday, `1` on Monday.'
      startHour: 'First hour of the time grid in the week and day views.'
      endHour: 'Hour where the time grid ends in the week and day views.'
      maxPerDay: 'Events shown in a month cell before the rest are counted.'
      linkComponent: 'Component used for event and day links. Defaults to `linkComponent` in the [config](../config.md).'
      size: '`compact` shows a small month of day numbers without events, for a side column. `view` is ignored.'
      dayHref: 'In the compact size, makes each day a link to the returned URL. Without it, each day is a button that selects it.'
      markedDays: 'Days to underline with a dotted line in the compact size, as `YYYY-MM-DD`.'
      markedLabel: 'Text read after a marked day, such as "has a page".'
      date: 'Selected day as `YYYY-MM-DD`. It also decides which month, week, or day is shown. Use `v-model:date`.'
    events:
      selectEvent: 'Emitted with the event and the click event when an event is clicked. While there is a listener, events without `href` become buttons and month chips respond to clicks.'
    slots:
      event: 'Text of an event. Receives `event`. Defaults to its title.'
---

# Calendar

## UiCalendar

Shows events in a month grid, or along the hours of a week or a day. Choosing a day selects it.

<DocsDemo name="UiCalendar" />

### Code

<<< ../demos/UiCalendar.vue{vue}

### Usage

Bind the selected day with `v-model:date`. The month, week, or day that contains it is shown, so moving to the previous or next period means changing `date`. Build the controls that do this (the period title, previous and next buttons, and the view switch) with UiButton and UiTabs or UiToggleGroup next to the calendar.

Dates are plain `YYYY-MM-DD` strings, and times are local times without an offset. Convert your events into the time zone you want to show before passing them, and pass `today` in the same time zone.

An event with `kind: 'deadline'` marks a point in time: a hollow square in the month view and a dashed line in the week and day views. A timed event without `end` lasts 30 minutes. Events that overlap in time are placed side by side.

In the month view, a cell shows up to `maxPerDay` events and counts the rest. Below 560px, cells show only the marks, so show the selected day's events elsewhere, for example in a list next to the calendar. Below 560px, the week view keeps each day at least 72px wide and scrolls sideways.

To open events from the calendar, for example in another pane on a modified click, listen for `selectEvent`. It receives the event and the click event. While there is a listener, events without `href` in the week and day views become buttons, and the chips in month cells respond to clicks too. Chips stay hidden from screen readers, so keep a list of the selected day's events for keyboard and screen reader users.

### Compact size

For a small month in a side column, set `size="compact"`. It shows only day numbers: today is filled, the selected day is outlined, and `markedDays` are underlined with a dotted line. With `dayHref`, each day is a link, for example to a page about that day; without it, each day is a button that selects it.

<DocsDemo name="UiCalendarCompact" />

### Accessibility

The month view is a grid (`role="grid"`): weekdays are column headers with their full names, and each day is a grid cell. The selected day has `aria-selected`, and today has `aria-current="date"`. Each day's name gives the full date and, because the event chips are hidden from screen readers, the number and titles of its events. Only the selected day is in the tab order, and selection follows focus: the arrow keys move by day and week, Home and End move to the start and end of the week, and Page Up and Page Down move by month. Days of the neighbouring months are shown in the muted color rather than faded, so they keep enough contrast.

In the week and day views, each day's events are a group named by the date, and all-day events are a separate group. Timed events read their start and end times, and deadlines are read with "Due" before the time. Events with `href` are links. The week's day headers are named by their visible text, so voice control can find them, followed by today and the day's events.

In the compact size, the month is a plain table: each day is a link or a button in the tab order, named by its full date, today, and `markedLabel` when it is marked. Today has `aria-current="date"`, and with `dayHref` the selected day has `aria-current="page"`; without it, the selected button has `aria-pressed`.

The month view's event chips are not links, and with a `selectEvent` listener they respond only to pointer clicks. Show the selected day's events as links elsewhere, for example in a list next to the calendar.

### API

<DocsApi name="UiCalendar" />
