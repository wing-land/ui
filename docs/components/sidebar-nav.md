---
api:
  UiSidebarNav:
    props:
      groups: 'Groups. `{ label, items: { href, label, icon? }[] }`. `icon` is a [UiIcon](./icon.md) name shown before the label.'
      currentHref: 'URL of the current page.'
      navigationLabel: 'Accessible name of the `<nav>`. Defaults to the locale text.'
      linkComponent: 'Component used for internal links. Defaults to `linkComponent` in the [config](../config.md).'
      match: 'With `prefix`, an item is also treated as current while a page under it is shown.'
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

### Accessibility

Renders a `<nav>` landmark with an `<h2>` for each group heading. The current page's item gets `aria-current="page"`, and with `match="prefix"`, an item gets `aria-current="true"` while a page under it is shown. Item icons are decorative and hidden from screen readers; the label names the link.

### API

<DocsApi name="UiSidebarNav" />
