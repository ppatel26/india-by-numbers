import type { Chart, Status } from '~/content/types'
import { svg, type Markup } from './markup'
import { parsePeriod } from './period'

// The same six marks accompany the status words on the ledger, charts and exports.
const marks: Record<Status, Markup> = {
  Provisional: svg`<circle cx="7" cy="7" r="4.5"/>`,
  Projection: svg`<path d="M0 7h14" stroke-dasharray="3.5 1.75"/>`,
  'Survey estimate': svg`<rect x="2.5" y="2.5" width="9" height="9" stroke-dasharray="0 3" stroke-linecap="round"/>`,
  'Modelled estimate': svg`<path d="M7 1L13 7 7 13 1 7Z" stroke-dasharray="2.2 2"/>`,
  Snapshot: svg`<path d="M2 2h10v10H2zM4.5 4.5h5v5h-5z" stroke-width="1"/>`,
  'Method break': svg`<path d="M7 1v12" stroke-width="2" stroke-dasharray="0 3" stroke-linecap="round"/>`,
}

export function statusMark(status: Status) {
  return svg`<svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.5">${marks[status]}</svg>`
}

export function statusLabel(chart: Chart, status: Status) {
  if (status === 'Projection' && chart.slug === 'patents-per-person-and-income-by-state') return 'Projection: population only'
  if (status !== 'Provisional' || !chart.provisionalPeriod) return status
  return `${status}: ${parsePeriod(chart.provisionalPeriod).label.replace('-', '–')}`
}
