---
api:
  UiAppShell:
    props:
      sidebarLabel: 'Accessible name of the sidebar. Defaults to the locale text.'
      asideLabel: 'Accessible name of the side panel.'
      menuLabel: 'Accessible name of the menu button. Defaults to the locale text.'
      skipLabel: 'Text of the skip link. Defaults to the locale text.'
      mainId: '`id` of the `<main>` element. Used as the skip link target.'
      headerless: 'Leaves out the header. Show your own menu button when `sidebarCollapsed` from the default slot is true.'
      sidebarMode: 'How the sidebar shows on wide screens: `expanded`, `rail` (an icon rail, `--width-sidebar-rail` wide), or `hidden`. Use `v-model:sidebarMode`.'
      flush: 'Removes the padding of the main column, for content that fills it, such as [UiPaneGroup](./pane-group.md).'
      sidebarOpen: 'Whether the sidebar drawer is open on narrow screens.'
      asideOpen: 'Whether the side panel drawer is open on narrow screens.'
    slots:
      header: 'Header content. `toggleAside` opens and closes the side panel, and `asideCollapsed` tells whether the side panel has moved into a drawer.'
      sidebar: 'Sidebar content. It scrolls between `sidebar-header` and `sidebar-footer`. `rail` tells whether the sidebar is an icon rail.'
      sidebar-header: 'Fixed at the top of the sidebar, such as the brand and new item buttons. Receives `rail`.'
      sidebar-footer: 'Fixed at the bottom of the sidebar, such as the account and settings. Receives `rail`.'
      default: 'Main content. `sidebarCollapsed` tells whether the sidebar has moved into a drawer, and `openSidebar` opens it.'
      aside: 'Side panel content.'
---

# Shell

## UiAppShell

The frame of an app screen. It lays out a [UiAppHeader](./header.md#uiappheader) at the top, a sidebar on the left, the main content, and a side panel on the right, and each column scrolls on its own.

<DocsDemo name="UiAppShell" />

### Code

<<< ../demos/UiAppShell.vue{vue}

### Usage

At 960px wide or less, the sidebar moves into a drawer and a menu button appears at the start of the header. At 1200px wide or less, the side panel moves into a drawer on the right. Add the button that opens the side panel yourself, using `toggleAside` from the `header` slot. Until JavaScript runs, narrow screens show only the main column. The sidebar is `--width-sidebar` wide and has the `--color-sidebar` background.

For apps built around the sidebar, such as chat services and mail clients, set `headerless` and put the brand and main actions in `sidebar-header` and the account in `sidebar-footer`. Only the part between them scrolls. Without a header there is no menu button, so on narrow screens show your own, using `sidebarCollapsed` and `openSidebar` from the default slot.

Bind `v-model:sidebarMode` to fold the sidebar into an icon rail (`rail`) or hide it (`hidden`) on wide screens, and give the person a button to switch, such as one with the `panel-left` icon. The sidebar slots receive `rail`, so pass it on as `collapsed` to [UiSidebarNav](./sidebar-nav.md). On narrow screens the sidebar is always a drawer in full width, whatever the mode. Set `flush` when the main column holds content that fills it, such as [UiPaneGroup](./pane-group.md).

<DocsDemo name="UiAppShellHeaderless" />

<<< ../demos/UiAppShellHeaderless.vue{vue}

### Accessibility

Renders the sidebar with `role="region"`, the main content as `<main>`, and the side panel as `<aside>`, with a skip link to the main content first. The sidebar and side panel get accessible names from `sidebarLabel` and `asideLabel`. The main content and side panel are focusable, so they can be scrolled with the keyboard. In rail mode the sidebar keeps its name, and [UiSidebarNav](./sidebar-nav.md) with `collapsed` shows labels in tooltips. The drawers on narrow screens use [UiDrawer](./dialog.md#uidrawer).

### API

<DocsApi name="UiAppShell" />
