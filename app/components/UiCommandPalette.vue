<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, shallowRef, useId, useTemplateRef, watch } from 'vue'
import { useUiConfig, type UiLinkComponent } from '../lib/config'
import { lockScroll, unlockScroll } from '../lib/scroll-lock'
import type { UiCommandItem } from '../lib/types'
import UiAvatar from './UiAvatar.vue'
import UiIcon from './UiIcon.vue'
import UiKbd from './UiKbd.vue'
import UiSpinner from './UiSpinner.vue'
import UiVisuallyHidden from './UiVisuallyHidden.vue'

const props = withDefaults(
  defineProps<{
    items: readonly UiCommandItem[]
    /** Accessible name of the dialog. */
    label: string
    placeholder?: string
    /** Accessible name of the input. Defaults to `label`. */
    inputLabel?: string
    /** Shows that results are being fetched. */
    loading?: boolean
    /** Shown when the query is not empty and there are no items. */
    emptyText?: string
    linkComponent?: UiLinkComponent
  }>(),
  {
    placeholder: undefined,
    inputLabel: undefined,
    loading: false,
    emptyText: undefined,
    linkComponent: undefined,
  },
)
const emit = defineEmits<{ select: [value: string, event: KeyboardEvent | MouseEvent] }>()
defineSlots<{
  footer?: () => unknown
  empty?: () => unknown
  /** Secondary actions at the end of an option, such as "open beside". */
  'item-actions'?: (props: { item: Option }) => unknown
}>()
const open = defineModel<boolean>('open', { default: false })
const query = defineModel<string>('query', { default: '' })

const ui = useUiConfig()
const listId = useId()
const dialog = useTemplateRef<HTMLDialogElement>('dialog')
const input = useTemplateRef<HTMLInputElement>('input')
const active = shallowRef<string | null>(null)
let returnFocusTo: HTMLElement | null = null
let locked = false

type Option = Extract<UiCommandItem, { value: string }>
interface Entry {
  index: number
  item: Option
}
interface Section {
  key: number
  label?: { id: string; text: string }
  options: Entry[]
}

const optionId = (index: number) => `${listId}-option-${index}`
// A listbox may hold only options and groups, so each label starts a labelled group, as in UiSuggestMenu.
const sections = computed(() => {
  const result: Section[] = []
  let current: Section = { key: 0, options: [] }
  props.items.forEach((item, index) => {
    if (item.type === 'separator' || item.type === 'label') {
      if (current.label || current.options.length > 0) result.push(current)
      current = { key: index, options: [] }
      if (item.type === 'label')
        current.label = { id: `${listId}-label-${index}`, text: item.label }
      return
    }
    current.options.push({ index, item })
  })
  if (current.label || current.options.length > 0) result.push(current)
  return result
})
const options = computed(() => sections.value.flatMap((section) => section.options))
const activeIndex = computed(
  () => options.value.find((option) => option.item.value === active.value)?.index,
)
const showEmpty = computed(
  () => !props.loading && options.value.length === 0 && query.value.trim() !== '',
)

// Until the person moves the highlight, it stays on the first option, even when results arrive after typing.
let movedByPerson = false
watch(
  options,
  (current) => {
    const kept = current.some((option) => option.item.value === active.value)
    if (!movedByPerson || !kept) active.value = current[0]?.item.value ?? null
  },
  { immediate: true },
)
watch(query, () => {
  movedByPerson = false
  active.value = options.value[0]?.item.value ?? null
})

function highlight(value: string) {
  movedByPerson = true
  active.value = value
}

function show() {
  if (!dialog.value || dialog.value.open) return
  returnFocusTo = document.activeElement instanceof HTMLElement ? document.activeElement : null
  dialog.value.showModal()
  lockScroll()
  locked = true
  void nextTick(() => input.value?.focus())
}

function onClose() {
  if (locked) unlockScroll()
  locked = false
  open.value = false
  returnFocusTo?.focus()
  returnFocusTo = null
}

watch(open, (value) => (value ? show() : dialog.value?.close()))
watch(dialog, (element) => {
  if (element && open.value) show()
})
onBeforeUnmount(() => {
  if (locked) unlockScroll()
})

function move(step: number) {
  const list = options.value
  if (list.length === 0) return
  const position = list.findIndex((option) => option.item.value === active.value)
  highlight(list[(position + step + list.length) % list.length]!.item.value)
  void nextTick(() => {
    if (activeIndex.value !== undefined)
      document.getElementById(optionId(activeIndex.value))?.scrollIntoView({ block: 'nearest' })
  })
}

function choose(option: Entry, event: KeyboardEvent | MouseEvent) {
  emit('select', option.item.value, event)
  dialog.value?.close()
}

// Enter on a link option clicks it, so the app's link component navigates as it would for a mouse click.
// Shift+Enter on a link is left to the app through `select`, as a link click cannot carry it.
function chooseActive(event: KeyboardEvent) {
  const option = options.value.find((candidate) => candidate.item.value === active.value)
  if (!option) return
  if (option.item.href && !event.shiftKey) document.getElementById(optionId(option.index))?.click()
  else choose(option, event)
}

function onKeydown(event: KeyboardEvent) {
  if (event.isComposing) return
  if (event.key === 'ArrowDown') move(1)
  else if (event.key === 'ArrowUp') move(-1)
  else if (event.key === 'Enter') chooseActive(event)
  else return
  event.preventDefault()
}

function onOptionClick(option: Entry, event: MouseEvent) {
  // Modified clicks on links open a new tab, so the palette stays open for more.
  if (option.item.href && (event.metaKey || event.ctrlKey || event.shiftKey)) return
  choose(option, event)
}
</script>

<template>
  <Teleport to="body">
    <dialog
      ref="dialog"
      class="ui-command-palette"
      :aria-label="label"
      @close="onClose"
      @click.self="dialog?.close()"
    >
      <div class="ui-command-palette__panel">
        <div class="ui-command-palette__search">
          <UiIcon name="search" class="ui-command-palette__search-icon" />
          <input
            ref="input"
            v-model="query"
            class="ui-command-palette__input"
            type="text"
            role="combobox"
            autocomplete="off"
            spellcheck="false"
            aria-autocomplete="list"
            aria-expanded="true"
            :aria-controls="listId"
            :aria-activedescendant="activeIndex === undefined ? undefined : optionId(activeIndex)"
            :aria-label="inputLabel ?? label"
            :placeholder="placeholder"
            @keydown="onKeydown"
          />
          <UiSpinner v-if="loading" :size="16" />
          <span class="ui-command-palette__escape"><UiKbd>Esc</UiKbd></span>
          <button type="button" class="ui-command-palette__cancel" @click="dialog?.close()">
            {{ ui.messages.common.cancel }}
          </button>
        </div>
        <div
          :id="listId"
          class="ui-command-palette__list"
          role="listbox"
          :aria-label="label"
          :aria-busy="loading"
        >
          <div
            v-for="(section, sectionIndex) in sections"
            :key="section.key"
            :role="section.label ? 'group' : 'presentation'"
            :aria-labelledby="section.label?.id"
            :class="{ 'ui-command-palette__section': sectionIndex > 0 }"
          >
            <div
              v-if="section.label"
              :id="section.label.id"
              class="ui-command-palette__label"
              role="presentation"
            >
              {{ section.label.text }}
            </div>
            <div
              v-for="option in section.options"
              :key="option.index"
              class="ui-command-palette__row"
              role="presentation"
            >
              <component
                :is="option.item.href ? (linkComponent ?? ui.linkComponent) : 'div'"
                :id="optionId(option.index)"
                :href="option.item.href"
                class="ui-command-palette__item"
                :class="{ 'is-muted': option.item.tone === 'muted' }"
                role="option"
                tabindex="-1"
                :aria-selected="option.item.value === active"
                :data-highlighted="option.item.value === active ? '' : undefined"
                @mousemove="highlight(option.item.value)"
                @mousedown.prevent
                @click="onOptionClick(option, $event)"
              >
                <UiAvatar
                  v-if="option.item.avatar"
                  :name="option.item.avatar.name"
                  :src="option.item.avatar.src"
                  alt=""
                  :size="24"
                />
                <UiIcon v-else-if="option.item.icon" :name="option.item.icon" />
                <span class="ui-command-palette__text">{{ option.item.label }}</span>
                <span v-if="option.item.meta" class="ui-command-palette__meta">{{
                  option.item.meta
                }}</span>
                <UiKbd v-if="option.item.shortcut" class="ui-command-palette__shortcut">{{
                  option.item.shortcut
                }}</UiKbd>
              </component>
              <span
                v-if="$slots['item-actions']"
                class="ui-command-palette__actions"
                aria-hidden="true"
                @mousedown.prevent
              >
                <slot name="item-actions" :item="option.item" />
              </span>
            </div>
          </div>
          <div v-if="showEmpty" class="ui-command-palette__empty" role="presentation">
            <slot name="empty">{{ emptyText ?? ui.messages.combobox.empty }}</slot>
          </div>
        </div>
        <UiVisuallyHidden role="status">{{
          loading ? ui.messages.common.loading : ''
        }}</UiVisuallyHidden>
        <div v-if="$slots.footer" class="ui-command-palette__footer" aria-hidden="true">
          <slot name="footer" />
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<!-- Not scoped, like the other panels that are teleported to the body. -->
<style lang="scss">
@use '../assets/scss/component-base';
@use '../assets/scss/floating';

@include component-base.base("[class*='ui-command-palette']");

.ui-command-palette {
  width: min(640px, calc(100vw - 32px));
  max-width: none;
  max-height: none;
  margin: 12vh auto auto;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-line);
  border-radius: 8px;
  background: var(--color-canvas);
  box-shadow: var(--shadow-popover);
  color: var(--color-text);

  &::backdrop {
    background: rgb(0 0 0 / 35%);
  }

  @media (max-width: 600px) {
    width: 100vw;
    height: 100dvh;
    margin: 0;
    border: 0;
    border-radius: 0;
  }
}
.ui-command-palette__panel {
  display: flex;
  flex-direction: column;

  @media (max-width: 600px) {
    height: 100%;
  }
}
.ui-command-palette__search {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 56px;
  padding: 0 16px;
  border-bottom: 1px solid var(--color-line);

  @media (max-width: 600px) {
    padding: 0 8px 0 14px;
  }
}
.ui-command-palette__search-icon {
  flex: none;
  color: var(--color-muted);
}
.ui-command-palette__input {
  min-width: 0;
  flex: 1;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 17px;
  outline: none;
}
.ui-command-palette__cancel {
  display: none;
  min-height: 44px;
  padding: 8px 10px;
  border: 0;
  border-radius: var(--radius-control);
  background: transparent;
  color: inherit;
  font: inherit;
  font-size: 15px;
  cursor: pointer;

  @media (max-width: 600px) {
    display: block;
  }
}
.ui-command-palette__escape {
  display: inline-flex;

  @media (max-width: 600px) {
    display: none;
  }
}
.ui-command-palette__list {
  max-height: 440px;
  overflow-y: auto;
  padding: 4px;

  @media (max-width: 600px) {
    max-height: none;
    flex: 1;
  }
}
.ui-command-palette__item {
  @include floating.item;

  min-height: 40px;
  padding: 6px 10px;
  font-size: 15px;

  &.is-muted {
    color: var(--color-muted);
  }

  @media (max-width: 600px) {
    min-height: 44px;
  }
}
.ui-command-palette__text {
  min-width: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ui-command-palette__meta {
  flex: none;
  color: var(--color-muted);
  font-size: 12px;
  white-space: nowrap;
}
.ui-command-palette__shortcut {
  flex: none;
}
.ui-command-palette__row {
  position: relative;
}
// Actions sit beside the option, which may not hold interactive content, and cover its end while shown.
// Focus stays in the input, so they are for pointers only and hidden from screen readers.
.ui-command-palette__actions {
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  display: flex;
  align-items: center;
  gap: 2px;
  padding-inline: 4px;
  border-radius: var(--radius-control);
  background: var(--color-surface);
  visibility: hidden;

  .ui-command-palette__row:hover &,
  .ui-command-palette__row:has([data-highlighted]) & {
    visibility: visible;
  }

  @media (hover: none) {
    visibility: visible;
  }
}
.ui-command-palette__label {
  padding: 6px 10px 2px;
  color: var(--color-muted);
  font-size: 12px;
  font-weight: 600;
}
.ui-command-palette__section {
  margin: 4px -4px 0;
  padding: 4px 4px 0;
  border-top: 1px solid var(--color-line);
}
.ui-command-palette__empty {
  padding: 6px 10px;
  color: var(--color-muted);
  font-size: 14px;
}
.ui-command-palette__footer {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 12px;
  padding: 8px 16px;
  border-top: 1px solid var(--color-line);
  color: var(--color-muted);
  font-size: 12px;

  @media (max-width: 600px) {
    display: none;
  }
}
</style>
