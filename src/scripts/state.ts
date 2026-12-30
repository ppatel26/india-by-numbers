/**
 * The selected state. Charts mark it with .is-sel on every [data-geo] that
 * matches; the state picker (src/scripts/picker.ts) sets it through choose().
 * A state page selects its own state (data-page-state on <main>) without
 * changing the saved choice; the home page shows data-default-state until the
 * reader picks one. Inside [data-peek], pointing at a state's tile shows that
 * state until the pointer leaves.
 */
import { load, save } from './store'

const KEY = 'ibn:state'
let chosen = ''

const nameOf = (slug: string): string =>
  (slug && document.querySelector(`[data-pick] [data-value="${CSS.escape(slug)}"] .n`)?.textContent) || ''

/** Show the choice on a picker's button and in its list. */
function mark(pick: HTMLElement, slug: string): void {
  const option = slug ? pick.querySelector<HTMLElement>(`[data-value="${CSS.escape(slug)}"]`) : null
  pick.querySelectorAll('[role="option"]').forEach((o) => o.setAttribute('aria-selected', String(o === option)))
  pick.querySelector('[data-pick-name]')!.textContent = option?.querySelector('.n')?.textContent ?? pick.dataset.placeholder ?? ''
  pick.querySelector<HTMLElement>('[data-pick-label]')!.hidden = !option
  const code = pick.querySelector<HTMLElement>('[data-pick-code]')!
  code.textContent = option?.dataset.code ?? ''
  code.hidden = !option
  const clear = pick.querySelector<HTMLElement>('[data-pick-clear]')
  if (clear) clear.hidden = !option
}

/** Mark a state across the page. A peek leaves the pickers and the saved choice alone. */
function apply(slug: string, peek = false): void {
  document.querySelectorAll('.is-sel').forEach((el) => el.classList.remove('is-sel'))
  if (slug) highlight(document, slug)
  if (!peek) {
    chosen = slug
    document.querySelectorAll<HTMLElement>('[data-pick="select"]').forEach((p) => mark(p, slug))
  }
  const name = nameOf(slug)
  document.querySelectorAll<HTMLElement>('[data-state-name]').forEach((el) => (el.textContent = name))
  document.querySelectorAll<HTMLElement>('[data-state-only]').forEach((el) => (el.hidden = !slug))
  document.querySelectorAll<HTMLAnchorElement>('[data-state-link]').forEach((a) => (a.href = `/states/${slug}/`))
  if (!peek) document.querySelectorAll<HTMLElement>('[data-state-on]').forEach((el) => onCharts(el, slug))
}

/** Say which charts on the page mark the state, each number a link to its chart. */
function onCharts(el: HTMLElement, slug: string): void {
  el.hidden = !slug
  if (!slug) return
  // A matching period can still be inside a lazy template. Link to the first matching period.
  const hits = document.querySelectorAll<HTMLElement>(`figure[data-states~="${CSS.escape(slug)}"]`)
  const links = new Map<string, string>()
  for (const f of hits) {
    const number = f.querySelector('.number')?.textContent?.trim()
    if (number && (!links.has(number) || !f.hidden)) links.set(number, f.id)
  }
  const numbers = [...links]
  el.replaceChildren(`Marked on ${numbers.length === 1 ? 'chart' : `${numbers.length} charts:`} `)
  numbers.forEach(([n, id], i) => {
    const a = document.createElement('a')
    a.href = `#${id}`
    a.textContent = n
    el.append(...(i ? [', ', a] : [a]))
  })
}

/** Mark a state on this page and remember it for the next one. An empty slug clears it. */
export function choose(slug: string): void {
  apply(slug)
  save(KEY, slug)
}

function highlight(root: ParentNode, slug: string): void {
  root.querySelectorAll(`[data-geo="${CSS.escape(slug)}"]`).forEach((el) => {
    const states = el.closest<HTMLElement>('figure[data-states]')?.dataset.states
    if (!states || states.split(' ').includes(slug)) el.classList.add('is-sel')
  })
}

/** Mark the active state inside a newly materialized subtree. */
export function syncState(root: ParentNode): void {
  if (chosen) highlight(root, chosen)
}

for (const area of document.querySelectorAll<HTMLElement>('[data-peek]')) {
  const tile = (e: Event) => (e.target as Element).closest<HTMLElement>('a[data-geo]')?.dataset.geo
  const peek = (slug: string | undefined) => slug && apply(slug, true)
  area.addEventListener('pointerover', (e) => e.pointerType === 'mouse' && peek(tile(e)))
  area.addEventListener('focusin', (e) => peek(tile(e)))
  area.addEventListener('pointerleave', () => apply(chosen, true))
  area.addEventListener('focusout', (e) => area.contains(e.relatedTarget as Node) || apply(chosen, true))
}

const main = document.querySelector<HTMLElement>('main')?.dataset
const initial = main?.pageState ?? load(KEY) ?? main?.defaultState ?? ''
// Keep the saved choice for the next topic even if this one has no estimate for it.
apply(document.querySelector('[data-pick="select"]') && !nameOf(initial) ? '' : initial)
