import { scaleLinear } from 'd3-scale'
import type { Chart } from '~/content/types'
import { points, type Point } from '~/lib/data'
import { attr, embed, svg, type Markup } from '~/lib/markup'
import { fillVar } from '~/lib/tokens'
import { WIDTH, frame } from './axes'
import { renderLine, wrapLines } from './line'
import { drawn, seriesOf } from './model'

type Width = 'wide' | 'narrow'
type Change = { name: string; a: number; b: number; delta: number }

function check(chart: Chart, valid: unknown, reason: string): asserts valid {
  if (!valid) throw new Error(`${chart.slug}: review ${reason}`)
}

function level(chart: Chart, p: Point | undefined, name: string, period: string, unit: string): number {
  check(chart, p && p.row.geography === 'india' && p.row.period === period && p.row.unit === unit && p.y !== null && Number.isFinite(p.y) && p.y >= 0,
    `${name}: expected an India value in ${unit} for ${period}`)
  return p.y
}

/** Direction, not a judgement about whether a rise or fall is desirable. */
export function changeColor(delta: number, focus = false) {
  if (delta < 0) return focus ? 'div-7' : 'div-6'
  if (delta > 0) return focus ? 'div-1' : 'div-2'
  return 'other'
}

/** One signed scale, with both levels for lookup. On phones the change sits below its bar. */
function differences(width: Width, rows: Change[], labels: [string, string, string, string], focus: string[], people = false) {
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const first = narrow ? (people ? 114 : 174) : 334
  const second = narrow ? (people ? 186 : 236) : 440
  const left = second + (narrow ? 14 : 32)
  const right = w - (narrow ? 2 : 78)
  const values = rows.map(r => r.delta)
  const diverging = Math.min(...values) < 0 && Math.max(...values) > 0
  const x = scaleLinear([Math.min(0, ...values), Math.max(0, ...values)], [left, right])
  const unit = people ? svg`<text y="16" fill="var(--slate)" data-alt="People in crore">People in millions</text>` : null
  const top = people ? 50 : 26
  const header = svg`<g font-weight="600" transform="translate(0,${top - 9})">
    <text>${labels[0]}</text>
    <text x="${first}" text-anchor="end">${labels[1]}</text>
    <text x="${second}" text-anchor="end">${labels[2]}</text>
    <text x="${left}">${labels[3]}</text>
    <path d="M0 9H${w}" stroke="var(--rule)"/></g>`
  // The same 1,000-person precision takes three decimals in millions and four in crore.
  function cell(at: number, y: number, value: number, signed = false): Markup {
    const sign = value < 0 ? '−' : signed && value > 0 ? '+' : ''
    const n = Math.abs(value)
    const text = sign + (people ? (n / 1e6).toFixed(3) : n.toFixed(1))
    const alt = people ? sign + (n / 1e7).toFixed(4) : undefined
    return svg`<text x="${at}" y="${y}" text-anchor="end"${attr('data-alt', alt)}>${text}</text>`
  }
  let height = top
  const body = rows.map(({ name, a, b, delta }) => {
    const lines = wrapLines(name, narrow ? 15 : 34, Infinity)
    const h = Math.max(narrow ? 48 : 40, lines.length * 17 + 12)
    const mid = height + h / 2
    height += h
    const highlight = focus.includes(name)
    const color = people ? (delta > 0 ? 's3' : 's2')
      : diverging ? changeColor(delta, highlight) : highlight ? 'year3' : 'other'
    const bar = narrow ? mid - 9 : mid
    const barH = narrow ? 9 : 16
    return svg`<g font-weight="${highlight ? 600 : 400}">
      ${lines.map((line, i) => svg`<text y="${mid + 5 + (i - (lines.length - 1) / 2) * 17}">${line}</text>`)}
      ${cell(first, mid + 5, a)}${cell(second, mid + 5, b)}
      <path d="M${x(0)} ${bar - barH / 2 - 4}v${barH + 8}" stroke="var(--slate)"/>
      <rect x="${x(Math.min(0, delta))}" y="${bar - barH / 2}" width="${Math.abs(x(delta) - x(0))}" height="${barH}" fill="${fillVar(color)}"/>
      ${cell(w - 2, mid + (narrow ? 15 : 5), delta, true)}</g>`
  })
  return { height, el: svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">${unit}${header}${body}</g>` }
}

export function exportsGain(chart: Chart) {
  check(chart, chart.kind === 'dots', 'the two export series')
  const series = seriesOf(chart)
  const start = series.find(s => s.key === '2020-21')
  const end = series.find(s => s.key === '2025-26')
  const latest = chart.series.find(s => s.key === '2025-26')
  check(chart, series.length === 2 && start?.points.length === 10 && end?.points.length === 10 && latest, 'the ten export groups for both years')
  // The chart pick lists the leading groups by name. A revision can move another group into the top ten.
  const top = points({ ...latest, where: { flow: 'exports', period: end.key } }, 'category')
    .filter(p => p.x !== 'Total' && p.x !== 'Other Commodities')
    .sort((a, b) => b.y! - a.y!).slice(0, 10)
  const rows = end.points.map(p => {
    check(chart, top.some(q => q.x === p.x), `the ten largest export groups: ${p.x} is no longer among them`)
    const name = chart.labels?.[p.x] ?? p.x
    const a = level(chart, start.points.find(q => q.x === p.x), name, start.key, 'US$ million')
    const b = level(chart, p, name, end.key, 'US$ million')
    return { name, a: a / 1000, b: b / 1000, delta: (b - a) / 1000 }
  }).sort((a, b) => b.delta - a.delta)
  const [first, second, third] = rows
  check(chart, first?.name === 'Engineering goods' && second?.name === 'Electronic goods' && third &&
    Math.round(first.delta) > Math.round(second.delta) && Math.round(second.delta) > 0 && second.delta > third.delta,
    'the leading export gains: expected engineering ahead of electronics')
  const title = `Engineering exports added US$${Math.round(first.delta)} billion, ahead of electronics at US$${Math.round(second.delta)} billion`
  return {
    title,
    subtitle: 'Change since 2020–21 for India’s ten largest goods export groups in 2025–26, US$ billion.',
    note: 'The ranking excludes “Other Commodities”. Gains use unrounded customs values.',
    plot(width: Width) {
      const summary = differences(width, rows, ['Goods', '2020–21', '2025–26', 'Gain'], [first.name, second.name])
      return frame(width, summary.height, title, summary.el)
    },
  }
}

export function jobs(chart: Chart) {
  check(chart, chart.kind === 'line' && chart.panels?.length === 8 && chart.note && chart.breaks?.length === 3,
    'the eight industry histories and survey methods')
  const series = drawn(chart)
  const rows = chart.panels.map(panel => {
    const name = panel.label
    const rounds = series.filter(s => panel.series.includes(s.key)).flatMap(s => s.points)
    const byPeriod = new Map(rounds.map(p => [p.row.period, p]))
    check(chart, rounds.length === 16 && byPeriod.size === 16 && rounds.every(p => p.y !== null && p.y >= 0 && p.y <= 100),
      `${name}: expected shares for all 16 survey rounds`)
    const a = level(chart, byPeriod.get('1993-94'), name, '1993-94', 'per cent of workers')
    const b = level(chart, byPeriod.get('2025'), name, '2025', 'per cent of workers')
    return { name, a, b, delta: b - a }
  }).sort((a, b) => b.delta - a.delta)
  const farm = rows.find(r => r.name === 'Agriculture')
  check(chart, farm && Math.round(farm.a) > Math.round(farm.b), 'the fall in agriculture’s employment share')
  check(chart, rows[0]?.name === 'Construction' && rows[0].delta > 0 && rows[0].delta.toFixed(1) !== rows[1]!.delta.toFixed(1),
    'whether construction alone gained the most employment share')
  const title = `Agriculture’s share of workers fell from ${Math.round(farm.a)}% to ${Math.round(farm.b)}%`
  const guide = chart.note
  return {
    title,
    subtitle: 'Workers of all ages in India by industry and usual status, July 1993–June 1994 to calendar 2025.',
    note: 'Subsidiary work rules changed in 2004–05. PLFS began in 2017–18 and changed in 2025.',
    plot(width: Width) {
      const summary = differences(width, rows, ['Industry', '1993–94', '2025', 'Change (points)'], ['Agriculture', 'Construction'])
      const lines = wrapLines(guide, width === 'narrow' ? 44 : 112, Infinity)
      const heading = summary.height + 32
      const top = heading + lines.length * 20 + 22
      const history = embed(renderLine(chart, width).html, 0, top, WIDTH[width])
      return frame(width, top + history.height, `${title} All survey rounds. ${guide}`, svg`${summary.el}
        <text y="${heading}" font-size="18" font-weight="600" fill="var(--ink)">All survey rounds</text>
        ${lines.map((line, i) => svg`<text y="${heading + 23 + i * 20}" font-size="15" fill="var(--slate)">${line}</text>`)}
        ${history.el}`)
    },
  }
}

export function ageGap(chart: Chart) {
  check(chart, chart.kind === 'pyramid' && chart.note, 'the 1961 census coverage')
  const [men, women] = seriesOf(chart)
  check(chart, men?.key === 'men' && women?.key === 'women' && men.points.length === 10 && women.points.length === 10,
    'the ten age groups for men and women')
  const rows = men.points.map(p => {
    const name = p.x
    const other = women.points.find(q => q.x === name)
    check(chart, p.row.sex === 'male' && other?.row.sex === 'female', `the counts by sex at ages ${name}`)
    const a = level(chart, p, name, '1961', 'persons')
    const b = level(chart, other, name, '1961', 'persons')
    return { name, a, b, delta: b - a }
  }).sort((a, b) => parseInt(a.name) - parseInt(b.name))
  const positive = rows.filter(r => r.delta > 0)
  check(chart, positive.length === 1 && positive[0]?.name === '20-24', 'whether women outnumber men only at ages 20–24')
  check(chart, rows.every(r => !r.delta || Math.abs(r.delta) >= 500), 'age gap precision: a difference would round to zero')
  const title = 'Only at ages 20–24 did women outnumber men in the 1961 census'
  return {
    title,
    unit: 'people',
    subtitle: 'India’s population by age. Differences use unrounded counts of women minus men.',
    note: `Age groups widen at 35. ${chart.note}`,
    plot(width: Width) {
      const summary = differences(width, rows, ['Age', 'Men', 'Women', 'Difference'], ['20-24'], true)
      return frame(width, summary.height, title, summary.el)
    },
  }
}
