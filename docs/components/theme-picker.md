---
api:
  UiThemePicker:
    props:
      modelValue: 'Selected theme. `system`, `light`, or `dark`.'
      labels: 'Text. Overrides part of `{ theme, current, system, light, dark }`. Defaults to the locale text.'
      size: '`sm` is 32px, for dense places such as a sidebar footer or a pane header.'
      side: 'Side of the button the menu opens on. It moves to the other side when there is no room.'
      align: 'Alignment of the menu against the button.'
---

# Theme Picker

## UiThemePicker

Lets the user choose the color theme. Pressing the icon button opens the system, light, and dark options.

<DocsDemo name="UiThemePicker" />

### Code

<<< ../demos/UiThemePicker.vue{vue}

### Usage

The chosen value comes back through `v-model`. In Nuxt with `wingUi.colorMode` enabled, bind it to `useColorMode().preference`; the layer then applies and saves the theme. Otherwise applying and saving the theme is up to your app. For example, add a `dark` class to `<html>` and save the value in `localStorage`.

The options open in a [UiDropdownMenu](./dropdown-menu.md), so the menu stays on screen wherever the button is. In a sidebar footer, set `size="sm"`, `side="top"`, and `align="start"`.

### Accessibility

The button's accessible name includes the current theme. The options are a menu of `menuitemradio` items with `aria-checked` on the current theme, built on [UiDropdownMenu](./dropdown-menu.md). Enter, Space, or the Down arrow key opens it, the arrow keys move through the options, and choosing one or pressing Escape closes it and returns focus to the button.

### API

<DocsApi name="UiThemePicker" />
