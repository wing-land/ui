import type { ComputedRef, InjectionKey, Ref } from 'vue'
import type { UiIconName } from './icons'

export interface UiPaneEntry {
  id: string
  title: string
  icon?: UiIconName
  closable: boolean
  el: HTMLElement | null
}

export interface UiPaneGroupContext {
  baseId: string
  panes: Readonly<Ref<readonly UiPaneEntry[]>>
  active: ComputedRef<string | undefined>
  collapsed: Readonly<Ref<boolean>>
  maximized: ComputedRef<string | null>
  minPaneWidth: ComputedRef<number>
  register: (entry: UiPaneEntry) => () => void
  sort: () => void
  activate: (id: string) => void
  close: (id: string) => void
  move: (id: string, step: -1 | 1) => void
  toggleMaximize: (id: string) => void
  isVisible: (id: string) => boolean
  previousVisible: (id: string) => string | undefined
  hasSeparatorBefore: (id: string) => boolean
  separatorValue: (id: string) => number
  paneStyle: (id: string) => Record<string, string> | undefined
  startResize: (id: string, event: PointerEvent) => void
  resizeByKey: (id: string, event: KeyboardEvent) => void
}

export const paneGroupKey: InjectionKey<UiPaneGroupContext> = Symbol('UiPaneGroup')

export const paneElementId = (baseId: string, id: string) => `${baseId}-pane-${id}`
export const paneTabId = (baseId: string, id: string) => `${baseId}-tab-${id}`

/** Turns weights into fractions that sum to 1. All zero or negative means equal shares. */
export function normalizeSizes(sizes: readonly number[]): number[] {
  const sum = sizes.reduce((total, size) => total + Math.max(size, 0), 0)
  if (sum <= 0) return sizes.map(() => 1 / sizes.length)
  return sizes.map((size) => Math.max(size, 0) / sum)
}

/** Moves the edge between two neighbouring widths by `delta`, keeping both at least `min`. */
export function moveEdge(before: number, after: number, delta: number, min: number) {
  const total = before + after
  const lower = Math.min(min, total / 2)
  const next = Math.min(Math.max(before + delta, lower), total - lower)
  return [next, total - next] as const
}
