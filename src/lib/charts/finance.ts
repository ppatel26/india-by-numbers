import { scaleLinear } from 'd3-scale'
import { line } from 'd3-shape'
import type { Chart } from '~/content/types'
import { toNumber, type Point } from '~/lib/data'
import { formatNumber, type Shown } from '~/lib/format'
import { attr, svg, type Markup } from '~/lib/markup'
import { longPeriod } from '~/lib/period'
import { frame, hit, spread, WIDTH } from './axes'
import { changeColor } from './changes'
import { seriesOf } from './model'

type Width = 'wide' | 'narrow'

/** Both comparisons convert the published units themselves, before any display rounding. */
function published(chart: Chart, p: Point, item: string, unit: string): number {
  const { row, x, y } = p
  if (row.geography !== 'india' || row.item !== item || row.period !== x || row.unit !== unit ||
      y === null || !Number.isFinite(y) || y !== toNumber(row.value)) {
    throw new Error(`${chart.slug}: expected India’s published ${item} in ${unit} for ${x}`)
  }
  return y
}

export function payments(chart: Chart) {
  const series = seriesOf(chart)
  const counts = series.find(s => s.key === 'volume')?.points
  const values = series.find(s => s.key === 'value')?.points
  if (chart.kind !== 'line' || series.length !== 2 || !counts || !values || counts.length !== values.length) {
    throw new Error(`${chart.slug}: expected matching UPI volume and value series`)
  }
  const months = counts.map((p, i) => {
    const v = values[i]!
    if (p.x !== v.x || p.row.measure !== 'volume' || v.row.measure !== 'value') {
      throw new Error(`${chart.slug}: expected paired UPI volume and value for ${p.x}`)
    }
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(p.x) || (i && Math.round((p.t - counts[i - 1]!.t) * 12) !== 1)) {
      throw new Error(`${chart.slug}: expected consecutive months, check ${p.x}`)
    }
    const count = published(chart, p, 'upi', 'lakh') * 1e5
    const value = published(chart, v, 'upi', '₹ crore') * 1e7
    if (count <= 0 || value <= 0) throw new Error(`${chart.slug}: expected positive UPI totals for ${p.x}`)
    return { period: p.x, label: p.label, count, value, average: formatNumber(value / count, { unit: '₹', decimals: 0 }) }
  })
  const last = months.at(-1)
  const start = months.findIndex(m => m.period === `2020-${last?.period.slice(-2)}`)
  const base = months[start]
  if (!base || !last || last === base || last.label.toUpperCase() !== chart.punches.period) {
    throw new Error(`${chart.slug}: expected matching calendar months in 2020 and ${chart.punches.period}`)
  }
  if (last.value <= base.value || last.count / base.count <= last.value / base.value) {
    throw new Error(`${chart.slug}: cannot say UPI count grew faster than value through ${last.label}`)
  }

  const since = longPeriod(base.period)
  const indexed = months.map(m => ({ count: m.count / base.count, value: m.value / base.value }))
  const top = Math.ceil(Math.max(...indexed.flatMap(m => [m.count, m.value]))) + 1
  const y = scaleLinear([0, top], [299, 12])
  const totals = (m: typeof last) => ({
    count: formatNumber(m.count, { scale: 'crore', decimals: 2, intlDecimals: 2 }),
    value: formatNumber(m.value, { unit: '₹', scale: 'lakh crore', decimals: 2 }),
  })

  return {
    title: 'The number of UPI payments grew faster than their total value',
    unit: `multiples of ${base.label}`,
    subtitle: `Monthly domestic payments at current prices, relative to ${since} (1×).`,
    note: '',
    plot(width: Width): Markup {
      const w = WIDTH[width]
      const right = w - 97
      const x = scaleLinear([0, months.length - 1], [36, right])
      const body: Markup[] = []
      for (let n = 0; n <= top; n += Math.ceil(top / 5)) {
        body.push(svg`<path d="M36 ${y(n)}H${right}" stroke="var(--grid)"/><text x="28" y="${y(n) + 5}" text-anchor="end">${n}×</text>`)
      }
      const stride = 12 * Math.ceil((months.length - 1) * 66 / (12 * (right - 36)))
      // The first observation predates the matched November used for the index.
      body.push(svg`<text x="${x(0)}" y="324" text-anchor="middle">${months[0]!.label}</text>`)
      for (let i = months.length - 1; x(i) - x(0) >= 66; i -= stride) {
        body.push(svg`<text x="${x(i)}" y="324" text-anchor="middle">${months[i]!.label}</text>`)
      }
      const ends = (['value', 'count'] as const).map(key => {
        const multiple = indexed.at(-1)![key]
        const ink = key === 'count' ? 'var(--s5)' : 'var(--ink)'
        const path = line<typeof indexed[number]>().x((_, i) => x(i)).y(m => y(m[key]))(indexed)
        body.push(svg`<path d="${path}" stroke="${ink}" stroke-width="2.5" fill="none"${attr('stroke-dasharray', key === 'count' ? '6 3' : undefined)}/><circle cx="${right}" cy="${y(multiple)}" r="4" fill="${ink}"/>`)
        return { y: y(multiple), ink, label: `${key === 'count' ? 'Count' : 'Value'} ${multiple.toFixed(1)}×` }
      })
      for (const end of spread(ends, 18, 12, 299)) {
        body.push(svg`<text x="${right + 9}" y="${end.ly + 5}" fill="${end.ink}" font-weight="600">${end.label}</text>`)
      }
      const hits = months.map((m, i) => hit(x(i - 0.5), 12, x(1) - x(0), 287, () => {
        const { count, value } = totals(m)
        const index = indexed[i]!
        return `${m.label}\nPayments: ${count.text} (${index.count.toFixed(1)}×)\nTotal value: ${value.text} (${index.value.toFixed(1)}×)\nAverage: ${m.average.text}`
      }))

      // Keep the two-row summary inside the SVG so it survives the image export.
      const columns = width === 'wide' ? [0, 448, 676, 911] : [0, 161, 287, 357]
      const row = (at: number, cells: Shown[]) => cells.map(({ text, alt }, i) => svg`<text x="${columns[i]}" y="${at}" text-anchor="${i ? 'end' : 'start'}"${attr('data-alt', alt)}>${text.replace(' billion', ' bn').replace(' trillion', ' tn')}</text>`)
      const header = row(362, ['Month', 'Payments', 'Total value', 'Average'].map(text => ({ text })))
      const summary = [base, last].map((m, i) => {
        const { count, value } = totals(m)
        return row(396 + 34 * i, [{ text: m.label }, count, value, m.average])
      })
      return frame(width, 442, `UPI growth since ${since}`, svg`<g font-size="14" fill="var(--ink)">${body}${hits}
        <g font-weight="600">${header}</g><path d="M0 372H${w}" stroke="var(--rule)"/>${summary}</g>`)
    },
  }
}

const flows = ['goods', 'services', 'private-transfers', 'income', 'official-transfers', 'current-account']
const signed = (millions: number, digits = 1) => (millions < 0 ? '−' : millions > 0 ? '+' : '') + (Math.abs(millions) / 1000).toFixed(digits)

export function currentAccount(chart: Chart) {
  const series = seriesOf(chart)
  const period = series.find(s => s.key === 'current-account')?.points.at(-1)?.x
  if (chart.kind !== 'columns' || series.length !== flows.length || !period) {
    throw new Error(`${chart.slug}: expected five net flows and the published current-account balance`)
  }
  if (!/^\d{4}-\d{2}$/.test(period) || +period.slice(-2) !== (+period.slice(0, 4) + 1) % 100 || period !== chart.punches.period) {
    throw new Error(`${chart.slug}: expected a current-account financial year matching ${chart.punches.period}, got ${period}`)
  }
  let running = 0
  const steps = flows.map(key => {
    const s = series.find(s => s.key === key)
    const p = s?.points.at(-1)
    if (!s || !p || p.x !== period || p.row.flow !== 'net') throw new Error(`${chart.slug}: expected net ${key} for ${period}`)
    const amount = published(chart, p, key === 'goods' ? 'trade-balance' : key, 'US$ million')
    const net = key === 'current-account'
    if (net && running !== amount) {
      throw new Error(`${chart.slug}: ${period} current account does not reconcile (${running} vs published ${amount} US$ million)`)
    }
    const start = net ? 0 : running
    running = start + amount
    return { key, label: net ? 'Net balance' : s.label, net, amount, start, end: running }
  })
  if (steps[0]!.amount >= 0 || steps[1]!.amount <= 0 || steps[1]!.end >= 0 || steps[2]!.end <= 0 || running >= 0) {
    throw new Error(`${chart.slug}: ${period} must show services and private transfers covering the goods deficit, then a net deficit`)
  }

  const year = period.replace('-', '–')
  return {
    title: 'In 2025–26, services and net private transfers more than covered India’s goods deficit',
    period: year,
    subtitle: `Preliminary current account estimates show receipts minus payments in US$ billion.`,
    note: 'Positive values are inflows. Totals use unrounded figures.',
    plot(width: Width): Markup {
      const right = WIDTH[width] - 52
      const balances = steps.map(s => s.end)
      const x = scaleLinear([Math.min(...balances), Math.max(...balances)], [111, right]).nice(8)
      const bars = steps.map(({ key, label, net, amount, start, end }, i) => {
        const y = 12 + i * 52
        const fill = net ? 'ink' : changeColor(amount)
        return svg`<text x="0" y="${y + 17}">${label}</text>
          <rect x="${x(Math.min(start, end))}" y="${y}" width="${Math.abs(x(end) - x(start))}" height="24" fill="var(--${fill})"/>
          <text x="${right + 51}" y="${y + 17}" text-anchor="end">${signed(amount)}</text>
          ${i < steps.length - 2 && svg`<path d="M${x(end)} ${y + 24}v28" stroke="var(--slate)" stroke-dasharray="3 2"/>`}
          ${key === 'private-transfers' && svg`<text text-anchor="end" x="${x(0) - 6}" y="${y + 43}">${signed(end)} after private transfers</text>`}
          ${hit(0, y - 8, WIDTH[width], 40, () => `${label}, ${year}\n${signed(amount, 3)} US$ billion${net ? '' : `\nRunning total: ${signed(end, 3)} US$ billion`}`)}`
      })
      return frame(width, 318, `Current account, ${year}, US$ billion`, svg`<g font-size="14" fill="var(--ink)">
        <path d="M${x(0)} 4V300" stroke="var(--other-line)"/><text x="${x(0)}" y="314" text-anchor="middle">0</text>${bars}</g>`)
    },
  }
}
