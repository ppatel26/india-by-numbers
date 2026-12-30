import { scaleLinear } from 'd3-scale'
import type { Chart } from '~/content/types'
import { points, type Point } from '~/lib/data'
import { attr, embed, svg, type Markup } from '~/lib/markup'
import { colorVar, fillVar } from '~/lib/tokens'
import { WIDTH, frame, hit, spread, xLabels, yGrid } from './axes'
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

/** Hold the latest top ten fixed over all six financial years, including the petroleum peak. */
export function commodityHistory(chart: Chart) {
  check(chart, chart.kind === 'dots', 'the commodity groups')
  const imports = chart.slug === 'top-imports'
  const flow = imports ? 'imports' : 'exports'
  const series = seriesOf(chart).reverse()
  const latest = chart.series[0]
  check(chart, latest && series.length === 6 && series.every((s, i) => s.key === `${2020 + i}-${21 + i}` && s.points.length === 10), 'six years of ten groups')
  const top = points({ ...latest, where: { flow, period: latest.key } }, 'category')
    .filter(p => p.x !== 'Total' && p.x !== 'Other Commodities')
    .sort((a, b) => b.y! - a.y!).slice(0, 10)
  const rows = top.map(({ x }) => {
    const name = chart.labels?.[x] ?? x
    const values = series.map(s => level(chart, s.points.find(p => p.x === x), name, s.key, 'US$ million') / 1000)
    const last = values[5]!
    return { name, values, last, gain: last - values[0]!, change: last - values[4]! }
  })
  const [first, second, third] = rows
  check(chart, first && second && third, 'the three leading groups')
  if (!imports) {
    check(chart, first.name === 'Engineering goods' && second.name === 'Petroleum products' && third.name === 'Electronic goods' &&
      first.gain > third.gain && rows.every(r => r === first || r === third || r.gain < third.gain) &&
      rows.every(r => r === third || r.last - r.values[1]! < third.last - third.values[1]!), 'the leading export gains')
    check(chart, third.change > 0 && third.change < -second.change && third.change > -second.change * .95,
      'the offsetting changes in electronics and petroleum exports')
  }
  const title = imports ? chart.title : 'In 2025–26, rising electronics exports nearly offset the annual fall in petroleum exports'
  const names: Record<string, string> = {
    'Crude oil and petroleum products': 'Petroleum', 'Petroleum products': 'Petroleum',
    'Electronic goods': 'Electronics', 'Engineering goods': 'Engineering',
  }
  return {
    title,
    subtitle: `India’s ten largest goods ${flow} in 2025–26, US$ billion.`,
    note: 'The ranking excludes “Other Commodities”. Changes use unrounded customs values.',
    plot(width: Width, social = false) {
      const narrow = width === 'narrow'
      const w = WIDTH[width], left = 36, right = w - (narrow ? 107 : 162), bottom = narrow ? 232 : 286
      const x = scaleLinear([0, 5], [left, right])
      const y = scaleLinear([0, 220], [bottom, 12])
      const years = series.map(s => s.key.replace('-', '–'))
      const leaders = rows.slice(0, 3).map(r => {
        const name = names[r.name] ?? r.name
        const oil = name === 'Petroleum'
        return { ...r, name, y: y(r.last), oil, stroke: colorVar(oil ? 's8' : name === 'Electronics' ? 's3' : 'ink') }
      })
      const paths = leaders.map(({ values, stroke, oil }) => svg`<polyline fill="none" stroke="${stroke}" stroke-width="2.7"
        ${attr('stroke-dasharray', oil ? '7 4' : undefined)} points="${values.map((v, i) => svg`${x(i)},${y(v)} `)}"/>
        ${values.map((v, i) => svg`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="${i === 5 ? 'var(--paper)' : stroke}" stroke="${stroke}" stroke-width="2"/>`)}`)
      const labels = spread(leaders, 42, 22, bottom - 18).map(r => svg`<g transform="translate(${right + 18} ${r.ly})">
        <path d="M-13 ${r.y - r.ly}L-4 0" stroke="${r.stroke}" stroke-width="1.5"/>
        <text font-weight="600" y="-2">${r.name}</text>
        <text y="15">${r.change < 0 ? '−' : '+'}${Math.abs(r.change).toFixed(2)} in 1 yr</text></g>`)
      const step = x(1) - left
      const hits = years.map((year, i) => hit(x(i) - (i ? step / 2 : 5), 0, i === 0 || i === 5 ? step / 2 + 5 : step, bottom, () =>
        [year + ' · US$ billion', ...leaders.map(r => `${r.name}: ${r.values[i]!.toFixed(2)}`)].join('\n'), year))
      const ticks = years.flatMap((label, i) => !narrow || [0, 2, 5].includes(i) ? [{ x: x(i), label }] : [])
      const trends = svg`${yGrid(y, [0, 50, 100, 150, 200], left, right)}${xLabels(ticks, bottom + 6)}
        <g fill="var(--ink)" font-size="${narrow ? 14 : 16}">${paths}${labels}</g>`
      if (social) return frame(width, bottom + 32, title, trends)
      // The same financial years run left to right below the lines. No second set of scales.
      const col = (i: number) => w - 2 - (6 - i) * (narrow ? 52 : 94)
      let h = bottom + 56
      const header = svg`<g transform="translate(0 ${h})" font-weight="600">${!narrow && svg`<text>Top ten in 2025–26</text>`}
        ${[...years, narrow ? '5 yrs' : '5-year gain'].map((label, i) => svg`<text x="${col(i)}" text-anchor="end">${narrow ? label.slice(-5) : label}</text>`)}</g>`
      h += 9
      const ledger = rows.map(({ name, values, gain }, i) => {
        const mid = h + (narrow ? 36 : 19)
        h += narrow ? 44 : 28
        return svg`<g transform="translate(0 ${mid})">
          <path d="M0 ${narrow ? -36 : -19}H${w}" stroke="var(--grid)"/>
          <text y="${narrow ? -18 : 0}" font-weight="${narrow || i < 3 ? 600 : 400}">${name}</text>
          ${values.map((v, j) => svg`<text x="${col(j)}" text-anchor="end" font-weight="${j === 5 ? 600 : 400}">${v.toFixed(1)}</text>`)}
          <text x="${col(6)}" text-anchor="end">${gain > 0 ? '+' : ''}${gain.toFixed(1)}</text></g>`
      })
      return frame(width, h, title, svg`${trends}
        <g fill="var(--ink)" font-size="${narrow ? 14 : 16}">${header}${ledger}</g><g class="hits">${hits}</g>`)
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
  const farmRounds = series.find(s => s.key === 'agriculture-jul-jun')?.points
  const low = level(chart, farmRounds?.find(p => p.row.period === '2018-19'), farm.name, '2018-19', 'per cent of workers')
  const high = level(chart, farmRounds?.find(p => p.row.period === '2020-21'), farm.name, '2020-21', 'per cent of workers')
  check(chart, high > low, 'the rebound in agriculture’s share between 2018–19 and 2020–21')
  check(chart, rows[0]?.name === 'Construction' && rows[0].delta > 0 && rows[0].delta.toFixed(1) !== rows[1]!.delta.toFixed(1),
    'whether construction alone gained the most employment share')
  const title = `Agriculture’s share of workers fell from ${Math.round(farm.a)}% to ${Math.round(farm.b)}%`
  const guide = chart.note
  return {
    title,
    subtitle: 'Workers of all ages in India by industry and usual status, July 1993–June 1994 to calendar 2025.',
    note: 'From 2004–05, secondary work required at least 30 days a year. PLFS replaced NSS in 2017–18 and changed its sample design in 2025. Earlier surveys used different industry codes.',
    plot(width: Width) {
      const summary = differences(width, rows, ['Industry', '1993–94', '2025', 'Change (points)'], ['Agriculture', 'Construction'])
      const rebound = `Agriculture rose from ${low.toFixed(1)}% in 2018–19 to ${high.toFixed(1)}% in 2020–21.`
      const lines = [rebound, guide].flatMap(line => wrapLines(line, width === 'narrow' ? 44 : 112, Infinity))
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
