/** Chart tabs (Chart, Table, Map) and the hover tooltip for anything with data-tip. */
import { syncNumbers } from './numbers'
import { syncState } from './state'

/** Materialize deferred <template data-lazy> panels on first reveal, syncing active state and number mode. */
function hydrate(el: Element): void {
  const tpls = el.querySelectorAll<HTMLTemplateElement>('template[data-lazy]')
  if (!tpls.length) return
  for (const tpl of tpls) tpl.replaceWith(tpl.content)
  syncNumbers(el)
  syncState(el)
}

function select(frame: Element, view: string, focus = false): void {
  const tabs = frame.querySelectorAll<HTMLButtonElement>('[role="tab"]')
  if (![...tabs].some((t) => t.dataset.view === view)) return
  for (const tab of tabs) {
    const on = tab.dataset.view === view
    tab.setAttribute('aria-selected', String(on))
    tab.tabIndex = on ? 0 : -1
    const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '')
    if (panel) {
      // The slider materializes each earlier map only when its period is selected.
      if (on && !panel.querySelector('[data-timeline]')) hydrate(panel)
      panel.hidden = !on
    }
    if (on && focus) tab.focus()
  }
  syncPeriod(frame)
}

document.addEventListener('click', (e) => {
  const tab = (e.target as Element).closest<HTMLButtonElement>('[role="tab"][data-view]')
  const frame = tab?.closest('[data-chart]')
  if (!tab || !frame) return
  select(frame, tab.dataset.view!)
})

document.addEventListener('keydown', (e) => {
  const tab = (e.target as Element).closest?.<HTMLButtonElement>('[role="tab"][data-view]')
  if (!tab || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
  const tabs = [...tab.parentElement!.querySelectorAll<HTMLButtonElement>('[role="tab"]')]
  const i = tabs.indexOf(tab)
  const next = e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : (i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
  e.preventDefault()
  select(tab.closest('[data-chart]')!, tabs[next]!.dataset.view!, true)
})

/** Show another period of the same card, in the view the reader had open. */
function swap(from: HTMLElement, to: HTMLElement, focus: boolean): void {
  const view = from.querySelector<HTMLButtonElement>('[role="tab"][aria-selected="true"]')?.dataset.view
  from.hidden = true
  to.hidden = false
  if (view && to.querySelector(`[data-view="${view}"]`)) select(to, view)
  else {
    const openPanel = to.querySelector<HTMLElement>('.view:not([hidden])')
    if (openPanel) hydrate(openPanel)
  }
  if (focus) to.querySelector<HTMLAnchorElement>(`[data-period="${to.dataset.chart}"]`)?.focus()
}

// A period link swaps the card in place on a topic page; on a chart page it is a plain link.
document.addEventListener('click', (e) => {
  const link = (e.target as Element).closest<HTMLAnchorElement>('[data-period]')
  if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const from = link.closest<HTMLElement>('[data-chart]')
  const to = document.querySelector<HTMLElement>(`[data-chart="${link.dataset.period}"]`)
  if (!from || !to) return
  e.preventDefault()
  if (to !== from) swap(from, to, true)
})

// /economy/#usd-inr-monthly opens that period.
function openHashed(): void {
  const hashed = location.hash && document.querySelector<HTMLElement>(`[data-chart="${CSS.escape(location.hash.slice(1))}"][hidden]`)
  if (!hashed) return
  const shown = [...hashed.parentElement!.querySelectorAll<HTMLElement>('[data-chart]')].find(
    (f) => !f.hidden && f.querySelector(`[data-period="${hashed.dataset.chart}"]`),
  )
  if (!shown) return
  swap(shown, hashed, false)
  hashed.scrollIntoView()
}
openHashed()
addEventListener('hashchange', openHashed)

// ?tab=table opens that view on a chart page.
const tab = new URLSearchParams(location.search).get('tab')
if (tab) document.querySelectorAll('[data-chart]').forEach((f) => select(f, tab))

const tip = document.querySelector<HTMLElement>('.tip')
let activeTipEl: Element | null = null
let activeTipText = ''
let tipW = 0
let tipH = 0
let highlighted: SVGRectElement[] = []

function clearPanels(): void {
  // A touch browser can keep :hover on the last tap, even after dismissal.
  for (const mark of highlighted) mark.style.fill = 'transparent'
  highlighted = []
}

function hideTip(): void {
  if (!tip) return
  clearPanels()
  tip.hidden = true
  activeTipEl = null
  activeTipText = ''
}

function show(el: Element, x: number, y: number): void {
  if (!tip) return
  const text = el.getAttribute('data-tip') ?? ''
  if (el !== activeTipEl || text !== activeTipText || tip.hidden) {
    clearPanels()
    const period = el.getAttribute('data-panel-x')
    const plot = period && el.closest('svg.plot')
    const [head, ...rest] = text.split('\n')
    let lines = rest
    if (plot) {
      highlighted = [...plot.querySelectorAll<SVGRectElement>(`[data-panel-x="${CSS.escape(period)}"]`)]
      for (const mark of highlighted) mark.style.fill = 'rgb(22 24 29 / 0.14)'
      // Read the current number mode in panel order, counting shared benchmarks once.
      lines = [...new Set(highlighted.flatMap((mark) => mark.dataset.tip!.split('\n').slice(1)))]
    }
    tip.replaceChildren()
    const strong = document.createElement('strong')
    strong.textContent = head ?? ''
    tip.append(strong, lines.join('\n'))
    tip.hidden = false
    tipW = tip.offsetWidth
    tipH = tip.offsetHeight
    activeTipEl = el
    activeTipText = text
  }
  tip.style.left = `${Math.max(8, Math.min(x + 14, innerWidth - tipW - 8))}px`
  let top = y + tipH + 20 > innerHeight ? y - tipH - 14 : y + 14
  if (highlighted.length) {
    const box = el.getBoundingClientRect()
    if (box.bottom + tipH + 22 <= innerHeight) top = box.bottom + 14
    else if (box.top >= tipH + 22) top = box.top - tipH - 14
  }
  tip.style.top = `${Math.max(8, top)}px`
}

document.addEventListener('pointermove', (e) => {
  // A finger landing on a mark to scroll is not a request for its readout: taps show it (below).
  if (e.pointerType === 'touch') return
  const el = (e.target as Element).closest?.('[data-tip]')
  if (el) show(el, e.clientX, e.clientY)
  else if (activeTipEl) hideTip()
})

document.addEventListener('focusin', (e) => {
  const el = (e.target as Element).closest?.('[data-tip]')
  if (!el) return
  const r = el.getBoundingClientRect()
  show(el, r.right, r.top)
})

document.addEventListener('focusout', () => {
  hideTip()
})

// On touch screens a tap on any mark shows its readout. On a linked mark (a tile, a state name,
// a scatter dot, whose link sits inside the mark) a second tap on the same mark follows the link;
// on any other mark a second tap hides the readout.
let touch = false
let pinned: Element | null = null
document.addEventListener('pointerdown', (e) => (touch = e.pointerType === 'touch'))
document.addEventListener(
  'click',
  (e) => {
    if (!touch) return
    const target = e.target as Element
    const el = target.closest('[data-tip]')
    const link = target.closest('a')
    if (el && pinned !== el) {
      if (link) e.preventDefault()
      pinned = el
      show(el, e.clientX, e.clientY)
    } else if (el && !link) {
      pinned = null
      hideTip()
    } else if (!el) {
      pinned = null
      hideTip()
    }
  },
  true,
)

// A pinned readout follows nothing on touch: scrolling the page hides it.
addEventListener(
  'scroll',
  () => {
    if (touch && tip && !tip.hidden) {
      pinned = null
      hideTip()
    }
  },
  { passive: true },
)

// Only the map follows the slider. The chart, table and downloads keep their own coverage.
function syncPeriod(frame: Element): void {
  const timeline = frame.querySelector('[data-timeline]')
  if (!timeline) return
  const steps = timeline.querySelectorAll<HTMLElement>('[data-step]')
  const latest = steps[steps.length - 1]!
  const step = timeline.closest('[hidden]') ? latest : timeline.querySelector<HTMLElement>('[data-step]:not([hidden])')!
  const title = frame.querySelector('.chart-title')!
  const source = title.querySelector('.source-copy') ?? title
  source.textContent = step.dataset.title!
  frame.querySelector('[data-hallmark-period]')!.textContent = step.dataset.periodLabel!.replaceAll('-', '–')
  const provisional = frame.querySelector<HTMLElement>('.provisional')
  if (provisional) provisional.hidden = step !== latest
}

for (const tl of document.querySelectorAll<HTMLElement>('[data-timeline]')) {
  const input = tl.querySelector<HTMLInputElement>('input[type="range"]')!
  const out = tl.querySelector('output')!
  const steps = tl.querySelectorAll<HTMLElement>('[data-step]')
  input.addEventListener('input', () => {
    const i = Number(input.value)
    const step = steps[i]!
    hydrate(step)
    steps.forEach(s => { s.hidden = s !== step })
    out.textContent = step.dataset.periodLabel!
    input.setAttribute('aria-valuetext', step.dataset.periodLabel!)
    syncPeriod(tl.closest('[data-chart]')!)
  })
}
