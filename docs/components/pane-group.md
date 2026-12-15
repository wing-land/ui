---
api:
  UiPaneGroup:
    props:
      activePane: '`id` of the active pane. Use `v-model:activePane`. Defaults to the first pane.'
      sizes: 'Share of each pane, in the order of the panes. Use `v-model:sizes`. When its length does not match the number of panes, the panes share the width equally.'
      maximizedPane: '`id` of the pane shown alone, or `null`. Use `v-model:maximizedPane`.'
      minPaneWidth: 'Narrowest width of a pane in px while the panes are side by side.'
      maxVisible: 'Most panes side by side. The others wait in a switcher above the panes and come in when they become active.'
      collapseBelow: 'At this width in px or less, only the active pane shows, with a switcher above it when there are two or more.'
      label: 'Accessible name of the group and its switcher. Defaults to the locale text.'
    events:
      resize: 'Emitted with the new `sizes` when a resize by mouse, touch, or keyboard ends.'
      reorder: 'Emitted with the pane `id`s in their new order. The app reorders its panes.'
      close: 'Emitted with the `id` of a pane whose close button was pressed. The app removes the pane.'
    slots:
      default: '`UiPane` elements.'
      switcher-end: 'Shown at the end of the switcher on narrow screens, such as a button that adds a pane.'
  UiPane:
    props:
      id: 'Identifies the pane in `activePane`, `maximizedPane`, and the events of UiPaneGroup.'
      title: 'Title shown in the header and the switcher. Also names the pane.'
      icon: '[UiIcon](./icon.md) name shown before the title.'
      closable: 'Shows a close button. UiPaneGroup emits `close`.'
      maximizable: 'Shows a button that shows this pane alone while there are other panes.'
      reorderable: 'Shows buttons that move the pane left and right. UiPaneGroup emits `reorder`.'
    slots:
      default: 'Content. It scrolls on its own.'
      header-meta: 'Short status after the title, such as a save state.'
      header-actions: 'Buttons in the header, before the maximize and close buttons. Receives `moveBefore`, `moveAfter`, `canMoveBefore`, and `canMoveAfter` to reorder the pane.'
---

# Pane Group

## UiPaneGroup

Working areas side by side, such as a document next to a chat, or an editor split in two. Each pane has a header and scrolls on its own, and the handles between panes change their widths. On narrow screens, only the active pane shows, and a switcher above it moves between panes when there are two or more.

<DocsDemo name="UiPaneGroup" />

### Code

<<< ../demos/UiPaneGroup.vue{vue}

### Usage

Put a `UiPane` for each working area in the default slot, in the order they appear. The group does not own the list of panes: it emits `close` and `reorder`, and the app updates its list. Bind `v-model:activePane` to know where the person is working, for example to open a link next to the active pane. A pane becomes active when it is clicked or receives focus, and the active pane is marked with a line along its top edge.

Bind `v-model:sizes` to keep the widths, for example in local storage. Reset it to `[]` when panes are added or removed, so the panes share the width again. When the panes cannot all be `minPaneWidth` wide, the group scrolls sideways. To keep the number of panes on screen down instead, set `maxVisible`: the panes that do not fit wait in a switcher above the group, and activating one brings it in, moving the window of panes on screen only as far as needed.

The group fills its parent's height. Inside [UiAppShell](./shell.md), set `flush` on the shell so the group reaches the edges of the main column.

`collapseBelow` is compared with the group's own width, not the screen's, so the group also works inside a smaller frame. Maximizing is turned off while the group is collapsed. This demo sets `collapseBelow` to 480 so it fits the page; narrow your window to see the switcher. Put a button that adds a pane in `switcher-end`, because the app's own buttons for that are often beside the panes.

### Accessibility

The group is `role="group"`, named by `label`. Each pane is a `<section>` named by its title. Each handle between panes is a focusable `role="separator"` with `aria-orientation="vertical"`, its value is the percentage of the two neighbouring panes taken by the one before it, and the Left and Right arrow keys move it by 24px, and Home and End as far as it goes.

When `maxVisible` hides panes, the switcher is a group of buttons, and the active pane's button has `aria-current="true"`. On narrow screens, the switcher is a `role="tablist"` and each pane a `role="tabpanel"`. Left and Right arrow keys, Home, and End move between tabs, and Delete closes a closable pane. The close mark on each tab is for pointers only and hidden from screen readers; the close button in the pane header does the same.

Each pane body is focusable, so it can be scrolled with the keyboard. The close button is named with the pane title, such as "Close Release plan".

### API

<DocsApi name="UiPaneGroup" />

## UiPane

One working area in a UiPaneGroup. Set `closable` and `maximizable` for the built-in buttons, and add the pane's own actions in `header-actions`. To let people reorder panes, set `reorderable` for built-in left and right buttons, or draw your own with `moveBefore` and `moveAfter` from that slot.

### API

<DocsApi name="UiPane" />
