---
api:
  UiInput:
    props:
      id: '`id` of the input. Inside UiField, the UiField value is used.'
      type: 'Input type. The value is a string even for `number`.'
      size: '`sm` is 32px tall. Use it only where controls are packed together, such as toolbars. `title` matches the size of a page heading. `lg` is a large rounded box for the main search of a page.'
      variant: '`plain` shows the box only while the input is hovered or focused, so the text reads as part of the page.'
      icon: 'Icon placed at the start.'
      required: 'Makes the input required. Inside UiField, the UiField value is used.'
      disabled: 'Disables the input. Inside UiField, the UiField value is used.'
      readonly: 'Makes the input read-only. The value can still be selected and copied.'
      invalid: 'Puts the input in the error state. Inside UiField, it is set automatically when there is an error.'
      maxlength: 'Maximum number of characters.'
      showCount: 'Shows the character count as "12 / 100". Requires `maxlength`.'
      modelValue: 'Input value.'
    slots:
      trailing: 'Actions placed at the end of the input.'
    exposed:
      focus: 'Focuses the input.'
      select: 'Selects the input value.'
  UiTextarea:
    props:
      id: '`id` of the input. Inside UiField, the UiField value is used.'
      rows: 'Number of visible rows.'
      required: 'Makes the input required. Inside UiField, the UiField value is used.'
      disabled: 'Disables the input. Inside UiField, the UiField value is used.'
      readonly: 'Makes the input read-only. The value can still be selected and copied.'
      invalid: 'Puts the input in the error state. Inside UiField, it is set automatically when there is an error.'
      maxlength: 'Maximum number of characters.'
      showCount: 'Shows the character count as "12 / 100". Requires `maxlength`.'
      variant: '`plain` drops the box, for a textarea inside a box that the app draws, such as a chat composer.'
      autoGrow: 'Grows with the text from `rows` lines up to `maxRows` lines, then scrolls.'
      maxRows: 'Most lines shown with `autoGrow` before the textarea scrolls.'
      size: '`md` or `title`. `title` matches a page heading and shows its box only on hover and focus.'
      modelValue: 'Input value.'
    exposed:
      focus: 'Focuses the input.'
  UiSearchInput:
    props:
      label: 'Accessible name when used outside UiField. Defaults to the locale text.'
      clearLabel: 'Accessible name of the clear button. Defaults to the locale text.'
      size: '`sm` is 32px tall. Use it only where controls are packed together, such as toolbars.'
      id: '`id` of the input. Inside UiField, the UiField value is used.'
      disabled: 'Disables the input. Inside UiField, the UiField value is used.'
      modelValue: 'Search text.'
    events:
      clear: 'Emitted when the clear button clears the value.'
    exposed:
      focus: 'Focuses the input.'
  UiCopyField:
    props:
      value: 'Value to show and copy.'
      label: 'Label.'
      description: 'Description below the label.'
      id: '`id` of the input.'
      copyLabel: 'Text of the copy button. Defaults to the locale text.'
      copiedLabel: 'Text shown when copying succeeds. Defaults to the locale text.'
      copyFailedLabel: 'Text shown when copying fails. Defaults to the locale text.'
    events:
      copy: 'Emitted after copying, with whether it succeeded.'
---

# Input

Text input fields. Covers single-line and multi-line input, search, and values meant to be copied.

## UiInput

A single-line text input. Inside UiField, it is tied to the label and errors automatically.

<DocsDemo name="UiInput" />

### Code

<<< ../demos/UiInput.vue{vue}

### Usage

Attributes such as `placeholder`, `autocomplete`, and `name` go to the `<input>` element, while `class` and `style` go to the outer element. For dates and times, use the native input types (`date`, `datetime-local`, `time`). Do not use a placeholder in place of a label.

To edit a page title in place, use `variant="plain"` with `size="title"`. The title reads as a heading until it is hovered or focused, and then shows the usual box and focus ring. Give it an accessible name with `aria-label` or a visually hidden label, because no visible label sits next to it.

For the one search box that leads a page, such as a home screen, use `size="lg"`. It is 56px tall and fully rounded, and a UiButton in the `trailing` slot is rounded to match. Use it at most once per page. When the box is 560px wide or narrower, such as on a phone or in a narrow pane, it becomes 48px tall.

### Accessibility

Renders a native `<input>` element. Inside UiField, the label, description, and errors are tied to it with `<label>` and `aria-describedby`, and `aria-invalid` is added on error. With `showCount`, the character count and limit are also announced to screen readers.

### API

<DocsApi name="UiInput" />

## UiTextarea

A multi-line text input. It shows 4 rows by default and can be resized vertically only.

<DocsDemo name="UiTextarea" />

### Code

<<< ../demos/UiTextarea.vue{vue}

### Usage

Change the number of rows with `rows`. For fields with a character limit, use `maxlength` and `showCount` to show a count such as "12 / 100".

For a message box that starts small and grows, such as a chat composer, set `autoGrow` with `rows="1"` and a `maxRows`. To place the textarea inside a box of your own, with buttons under the text, set `variant="plain"`. A plain textarea has no border, background, or focus ring, so show focus on your box with `:focus-within`, and show errors there too. For a page title that can be edited and may wrap, use `size="title"` with `autoGrow` and `rows="1"`.

### Accessibility

Renders a native `<textarea>` element. The label, description, and errors are tied to it in the same way as UiInput.

### API

<DocsApi name="UiTextarea" />

## UiSearchInput

A search field. When it has a value, it shows a clear button that clears the value and returns focus to the input.

<DocsDemo name="UiSearchInput" />

### Code

<<< ../demos/UiSearchInput.vue{vue}

### Usage

Inside UiField it uses the field's label; outside, `label` becomes its accessible name. To update results as the user types, without a search button, search when the `v-model` value changes.

### Accessibility

Renders an `<input type="search">` element. Give the clear button an accessible name with `clearLabel`.

### API

<DocsApi name="UiSearchInput" />

## UiCopyField

A field that shows a value meant to be copied, such as an API token or an invite link. The value is read-only, and the copy button copies it to the clipboard.

<DocsDemo name="UiCopyField" />

### Code

<<< ../demos/UiCopyField.vue{vue}

### Usage

Focusing the input selects the whole value. If copying fails, the value is also left selected so the user can copy it by hand.

### Accessibility

Renders UiField with a read-only UiInput. The result of copying is shown on screen and announced with `role="status"`.

### API

<DocsApi name="UiCopyField" />
