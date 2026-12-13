---
api:
  UiCommandPalette:
    props:
      items: "Options. `UiCommandItem` is `{ value, label, href?, meta?, icon?, avatar?, shortcut?, tone? }`, `{ type: 'label', label }`, or `{ type: 'separator' }`."
      label: 'Accessible name of the dialog and its list.'
      placeholder: 'Placeholder of the input.'
      inputLabel: 'Accessible name of the input. Defaults to `label`.'
      loading: 'Shows a spinner and marks the list as busy while results are fetched.'
      emptyText: 'Text shown when the query is not empty and there are no options. Defaults to the locale text.'
      linkComponent: 'Component used for options with `href`. Defaults to `linkComponent` in the [config](../config.md).'
      open: 'Whether the palette is open. Use `v-model:open`.'
      query: 'Text typed in the input. Use `v-model:query`.'
    events:
      select: 'Emitted with the `value` of the chosen option and the keyboard or mouse event that chose it. The palette then closes.'
    slots:
      item-actions: 'Secondary actions at the end of each option, such as opening it beside the current pane. Receives `item`.'
      footer: 'Hints below the list, such as keyboard shortcuts. Hidden on narrow screens.'
      empty: 'Content shown instead of `emptyText`.'
---

# Command Palette

## UiCommandPalette

A dialog with a search input and a list of options, for jumping to pages and running actions by typing.

<DocsDemo name="UiCommandPalette" />

### Code

<<< ../demos/UiCommandPalette.vue{vue}

### Usage

Bind `v-model:open` and `v-model:query`, and pass the options for the current query in `items`. The palette does not filter or fetch: the app decides what to show, for example recent pages when the query is empty and search results otherwise. Group options with `label` items, and set `loading` while results are on their way.

An option with `href` is a link, so it can also be opened in a new tab. Enter follows the highlighted link as a click would, which lets the app's link component handle navigation. For an option without `href`, handle `select`. Either way, the palette closes after a choice.

The palette does not bind a keyboard shortcut to open itself. Open it from a button and from the app's own shortcut, such as `/` outside text fields. `shortcut` on an option only shows a key.

The second argument of `select` is the event that chose the option, so the app can treat Shift+Enter or a modified click as another way of opening, such as in a new pane. Shift+Enter on a link option emits `select` instead of following the link.

Put secondary actions in the `item-actions` slot. Clicking one does not choose the option or close the palette, so close it yourself when the action is done. Focus stays in the input, so give each action `tabindex="-1"` and offer the same through a key, such as Shift+Enter.

On screens 600px wide or narrower, the palette fills the screen and shows a cancel button instead of the Esc hint.

### Accessibility

Renders a modal `<dialog>` named by `label`. Focus moves to the input when it opens and returns to where it was when it closes. The input is a combobox that controls the list: the up and down arrow keys move the highlight, Enter chooses, and Escape closes, while focus stays in the input. The highlighted option is announced through `aria-activedescendant`. Actions in `item-actions` are hidden from screen readers, because the option already has focus; offer them through a key as well. Groups are labelled by their `label` items, and while `loading` is set, the list is marked busy and a status message is announced.

### API

<DocsApi name="UiCommandPalette" />
