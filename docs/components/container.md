---
api:
  UiContainer:
    props:
      size: '`prose` is as wide as body text (`--width-prose`), for reading or a chat column. `wide` is `--width-wide`, for side-by-side areas.'
    slots:
      default: 'Content to align.'
---

# Container

## UiContainer

Sets the maximum width and side margins of its content. Use it to align the header, main content, and footer to the same width.

<DocsDemo name="UiContainer" />

### Code

<<< ../demos/UiContainer.vue{vue}

### Usage

The maximum width comes from `--width-site` (1120px by default) and the side margins from `--gutter`. Both are CSS variables, so your app can override them.

For a single column of reading or chat, such as a conversation shown alone, set `size="prose"`. For a page with side-by-side working areas, `size="wide"` does the same as setting `--width-site` to `--width-wide`.

A page that shows two working areas side by side, such as a document with a chat panel, can widen the layout by setting `--width-site: var(--width-wide)` (1600px) on an element that wraps both the header and the container. A `contained` [UiAppHeader](./header.md) inside it widens with the content.

### Accessibility

A layout-only `<div>` with no landmark or other role.

### API

<DocsApi name="UiContainer" />
