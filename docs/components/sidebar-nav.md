---
api:
  UiSidebarNav:
    props:
      groups: 'Groups. `{ label?, items: { href?, label, id?, icon?, meta? }[] }`. `icon` is a [UiIcon](./icon.md) name shown before the label, and `meta` is short text at the end of the row. An item without `href` is a button. A group without `label` has no heading.'
      currentHref: 'URL of the current page.'
      currentId: 'Marks the item with this `id` as current. Use it for button items.'
      collapsed: 'Icon rail: hides labels, headings, `meta`, and actions, and shows each label in a tooltip.'
      truncate: 'Keeps each label on one line and cuts it off with an ellipsis.'
      variant: '`default` suits secondary navigation in docs and settings pages. `app` is for the main sidebar of an app: items in the text color, the current row on an accent background, and tighter spacing.'
      navigationLabel: 'Accessible name of the `<nav>`. Defaults to the locale text.'
      linkComponent: 'Component used for internal links. Defaults to `linkComponent` in the [config](../config.md).'
      match: 'With `prefix`, an item is also treated as current while a page under it is shown.'
    events:
      select: 'Emitted with the item and the click event when an item is clicked, link or button.'
    slots:
      item-actions: 'Buttons at the end of a row, shown on hover and focus. Receives `item`.'
---

# Sidebar Nav

## UiSidebarNav

Navigation for a sidebar that lists pages in groups under headings. Use it to move between pages of documentation or settings.

<DocsDemo name="UiSidebarNav" />

### Code

<<< ../demos/UiSidebarNav.vue{vue}

### Usage

Pass the current page as `currentHref`. To also mark an item as current on the pages under it, set `match="prefix"`. On narrow screens, put it inside a [UiDrawer](./dialog.md#uidrawer).

Give items an `icon` when a long list is easier to scan with one, as in settings. Use icons on every item of a group or on none, so the labels stay aligned.

For an app sidebar that lists history, such as recent documents and conversations, leave out `href` to make items buttons, handle `select`, and mark the open one with `currentId`. `select` also fires for links, with the click event, so the app can open an item elsewhere on Shift-click or Command-click. Set `truncate` so long titles stay on one line, and put a secondary action, such as "open beside", in `item-actions`. The actions appear on hover and focus, and stay visible on touch screens.

For the main sidebar of an app, such as the one in a `headerless` [UiAppShell](./shell.md), set `variant="app"`. The sidebar is always on screen there, so items use the text color instead of the secondary color, the current item's row gets `--color-accent-surface`, and groups and rows are closer together. Keep the default for navigation beside a docs or settings page.

Set `collapsed` when the sidebar is folded into an icon rail, such as with `sidebarMode="rail"` in [UiAppShell](./shell.md). Every item then needs an `icon`.

<DocsDemo name="UiSidebarNavHistory" />

<<< ../demos/UiSidebarNavHistory.vue{vue}

### Accessibility

Renders a `<nav>` landmark with an `<h2>` for each group heading. The current page's item gets `aria-current="page"`, and with `match="prefix"`, an item gets `aria-current="true"` while a page under it is shown. Item icons are decorative and hidden from screen readers; the label names the link. Items without `href` are buttons, and the current one gets `aria-current="true"`. With `collapsed`, labels and headings are hidden visually but still name the items and groups, and a tooltip shows the label on hover and focus. Actions in `item-actions` follow their item in the tab order; give each an accessible name that includes the item, such as "Open Release plan beside".

### API

<DocsApi name="UiSidebarNav" />
