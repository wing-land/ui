---
api:
  UiTooltip:
    props:
      text: 'Hint text.'
      side: 'Side of the trigger to open on. Opens on the other side when there is no room.'
      delay: 'Time in milliseconds between hover and showing the tooltip. It shows right away on focus. Defaults to the delay of the surrounding UiTooltipProvider, or 400.'
      disabled: 'Prevents the tooltip from showing.'
    slots:
      default: 'The trigger. Place one focusable element, such as a button or link.'
  UiTooltipProvider:
    props:
      delay: 'Time in milliseconds between hover and showing a tooltip inside.'
      skipDelay: 'Within this many milliseconds of one tooltip closing, the next one opens without waiting.'
    slots:
      default: 'Content with tooltips.'
---

# Tooltip

## UiTooltip

Shows a short hint about its trigger on hover or keyboard focus.

<DocsDemo name="UiTooltip" />

### Code

<<< ../demos/UiTooltip.vue{vue}

### Usage

On hover it appears after a short wait; on keyboard focus it appears right away. It does not show on touch devices, so do not put information needed to use the UI in it. For icon-only buttons, pass the name to UiButton's `label` and use the tooltip for extra hints.

### Accessibility

The hint is linked to the trigger with `aria-describedby` and read as the trigger's description. Escape closes it. Built on the Reka UI Tooltip.

### API

<DocsApi name="UiTooltip" />

## UiTooltipProvider

Lets the tooltips inside share one wait. After one tooltip shows, moving to the next trigger opens its tooltip at once, so a row of icon buttons, such as an icon rail or a toolbar, can be scanned quickly.

### Usage

[UiConfigProvider](./config-provider.md) already includes one, so tooltips inside it share the wait. With `createUi()` and no UiConfigProvider, wrap the app, or just the rail or toolbar, in `UiTooltipProvider`. A UiTooltip outside any provider keeps working with its own wait.

### API

<DocsApi name="UiTooltipProvider" />
