import { scaleLinear } from 'd3-scale'
import type { Chart } from '~/content/types'
import { fmt } from '~/lib/format'
import { INDIA, isPlace } from '~/lib/geography'
import { attr, svg } from '~/lib/markup'
import { fillVar } from '~/lib/tokens'
import { WIDTH, frame, tipAttr } from './axes'
import { changeColor } from './changes'
import type { Decision } from './decision'
import { rowName } from './dots'
import { wrapLines } from './line'
import { seriesOf } from './model'

type Width = 'wide' | 'narrow'

// Join by category, not row number. Missing survey rounds can be absent or explicitly blank.
function observations(chart: Chart) {
  const series = seriesOf(chart)
  const keys = new Set(series.flatMap(s => s.points.map(p => p.x)))
  const name = (key: string) => (chart.kind === 'dots' || chart.kind === 'bars' ? chart.labels?.[key] : undefined) ?? rowName(key, false)
  const get = (column: string) => {
    const s = series.find(s => s.key === column)
    if (!s) throw new Error(`${chart.slug}: missing series ${column}`)
    return s
  }
  const value = (key: string, column: string) => get(column).points.find(p => p.x === key)?.y
  return { keys, name, get, value }
}

interface Comparison {
  columns: string[]
  focus: string[]
  fallsFirst?: boolean
  gap?: boolean
  bySex?: boolean
}

/** The last two columns define the difference. Earlier columns are context, not a longer baseline. */
function changes({ columns, focus, fallsFirst, gap, bySex }: Comparison): Decision['plot'] {
  return (chart, width) => {
    const { keys, name, get, value } = observations(chart)
    const narrow = width === 'narrow'
    const w = WIDTH[width]
    const places = keys.has(INDIA)
    const groups = bySex ? ['Women', 'Men'] : ['']
    const labels = columns.map(key => get(bySex ? `women-${key}` : key).label.replace('Women, ', '').replace('-', '–'))
    const digits = chart.format?.decimals
    const points = chart.format?.unit === '%'
    const measure = gap ? 'Gap' : 'Change'
    const rows = [...keys].map(key => {
      const pairs = groups.map(group => {
        const levels = columns.map(c => value(key, group ? `${group.toLowerCase()}-${c}` : c))
        const a = levels.at(-2)
        const b = levels.at(-1)
        const delta = a == null || b == null ? null : +(b - a).toFixed(digits)
        return { group, levels, delta }
      })
      const delta = pairs[0]!.delta
      const rank = delta == null ? -Infinity : fallsFirst ? -delta : delta
      return { key, pairs, rank }
    }).sort((a, b) => Number(b.key === INDIA) - Number(a.key === INDIA) || b.rank - a.rank || name(a.key).localeCompare(name(b.key)))

    const deltas = rows.flatMap(r => r.pairs.map(p => p.delta ?? 0))
    const diverging = Math.min(...deltas) < 0 && Math.max(...deltas) > 0
    const first = bySex ? (narrow ? 222 : 420) : columns.length === 3 ? (narrow ? 161 : 326) : (narrow ? 179 : 338)
    const at = (i: number) => first + i * (narrow ? 61 : 94)
    const left = narrow ? (bySex ? 168 : 112) : at(columns.length - 1) + 32
    const right = w - (narrow ? 2 : 76)
    const x = scaleLinear([Math.min(0, ...deltas), Math.max(0, ...deltas)], [left, right])
    const stacked = narrow && points
    let top = stacked ? 42 : 26
    const head = svg`<g font-weight="600" text-anchor="end">
      <text text-anchor="start" y="${top - 9}">${places ? 'State or UT' : 'Road user'}</text>
      ${labels.map((label, i) => svg`<text x="${at(i)}" y="${top - 9}">${label}</text>`)}
      <text x="${w - 2}" y="17">${measure}${points && !narrow ? ' (percentage points)' : ''}</text>${stacked && svg`
      <text x="${w - 2}" y="33">in points</text>`}
      <path d="M0 ${top}H${w}" stroke="var(--rule)"/></g>`
    const marks = rows.map(({ key, pairs }) => {
      const lines = wrapLines(name(key), narrow ? 14 : 31, Infinity)
      const step = bySex ? (narrow ? 36 : 28) : (narrow ? 40 : 32)
      const h = Math.max(step * pairs.length, lines.length * 17 + 10)
      const mid = top + h / 2
      top += h
      const india = key === INDIA
      const highlight = focus.includes(key)
      const label = lines.map((line, i) => svg`<text class="name" y="${mid + 5 + (i - (lines.length - 1) / 2) * 17}">${line}</text>`)
      return svg`<g class="row" font-weight="${india || highlight ? 600 : 400}"${attr('data-geo', places ? key : undefined)}>
        ${india && svg`<rect y="${top - h}" width="${w}" height="${h}" fill="var(--band)"/>`}
        ${isPlace(key) ? svg`<a href="/states/${key}/" aria-label="${name(key)}">${label}</a>` : label}
        ${pairs.map(({ group, levels, delta }, i) => {
          const y = mid + (i - (pairs.length - 1) / 2) * step
          const baseline = y + (narrow ? -2 : 5)
          const bar = narrow ? y + 9 : y
          const height = narrow ? 8 : 12
          // Sex recurs within each state; otherwise hue can distinguish gains from losses.
          const fill = india ? 'ink' : group ? get(`${group.toLowerCase()}-${columns.at(-1)}`).color
            : diverging ? changeColor(delta ?? 0, highlight) : highlight ? 'year3' : 'other'
          const opacity = group && !highlight && !india ? 0.85 : undefined
          const shown = levels.map(v => v == null ? '–' : fmt(v, chart.format))
          const signed = delta == null ? '–' : fmt(delta, { decimals: digits, signed: true }).replace('-', '−')
          const tip = () => [name(key), group, ...shown.map((v, j) => `${labels[j]}: ${v === '–' ? 'No data' : v}`),
            delta == null ? '' : `${measure}: ${signed}${points ? ' percentage points' : ''}`].filter(Boolean).join('\n')
          return svg`<g text-anchor="end"${tipAttr(tip)}>
            ${group && svg`<text x="${narrow ? 118 : 278}" y="${baseline}" text-anchor="start">${group}</text>`}
            ${shown.map((v, j) => svg`<text x="${at(j)}" y="${baseline}">${v}</text>`)}
            <text x="${w - 2}" y="${baseline}">${signed}</text>
            ${delta != null && svg`<path d="M${x(0)} ${bar - height / 2 - 3}v${height + 6}" stroke="var(--slate)"/>
              <rect class="bar" x="${x(Math.min(0, delta))}" y="${bar - height / 2}" width="${Math.abs(x(delta) - x(0))}" height="${height}" fill="${fillVar(fill)}"${attr('fill-opacity', opacity)}/>`}
          </g>`
        })}
        ${bySex && svg`<path d="M0 ${top}H${w}" stroke="var(--grid)"/>`}
      </g>`
    })
    return frame(width, top + 2, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">${head}${marks}</g>`)
  }
}

/** Both year-on-year rates need to be read against zero, not just subtracted. */
function industry(chart: Chart, width: Width) {
  if (chart.kind !== 'bars' || !chart.order) throw new Error(`${chart.slug}: expected sectors`)
  const { name, value } = observations(chart)
  // The chart lists the latest month first.
  const [latest, before] = chart.series
  if (!latest || !before) throw new Error(`${chart.slug}: expected two months`)
  const rows = chart.order.map(key => ({ key, a: value(key, before.key)!, b: value(key, latest.key)! }))
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const step = narrow ? 76 : 56
  const bottom = 36 + rows.length * step
  const levels = rows.flatMap(r => [r.a, r.b])
  const x = scaleLinear([Math.min(0, ...levels), Math.max(0, ...levels)], [narrow ? 58 : 296, w - (narrow ? 58 : 172)])
  return frame(width, bottom + 18, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    <circle cx="6" cy="12" r="5" fill="var(--ink)"/>
    <text x="18" y="17">${before.label}</text>
    <circle cx="${narrow ? 140 : 210}" cy="12" r="5" stroke="var(--slate)" stroke-width="2" fill="var(--paper)"/>
    <text x="${narrow ? 152 : 222}" y="17">${latest.label}</text>
    ${!narrow && svg`<text x="${w - 2}" text-anchor="end" y="17">Change (percentage points)</text>`}
    <text x="${x(0)}" text-anchor="middle" y="${bottom + 10}" fill="var(--slate)">0%</text>
    <path d="M0 30H${w}" stroke="var(--rule)"/>
    ${rows.map(({ key, a, b }, i) => {
      const y = 36 + step * i + (narrow ? 49 : 28)
      const label = narrow ? y - 31 : y + 5
      const focus = key === 'Mining & Quarrying'
      const change = fmt(b - a, { signed: true, decimals: 1 })
      return svg`<g font-weight="${focus ? 600 : 400}">
        <text y="${label}">${name(key)}</text>
        <text x="${w - 2}" y="${label}" text-anchor="end">${change}${narrow ? ' percentage points' : ''}</text>
        <path d="M${x(0)} ${y - 16}v32" stroke="var(--slate)"/>
        <path d="M${x(a)} ${y}H${x(b)}" stroke="${focus ? 'var(--year3)' : 'var(--other)'}" stroke-width="3"/>
        <circle cx="${x(a)}" cy="${y}" r="5" fill="var(--ink)"/>
        <circle cx="${x(b)}" cy="${y}" r="5" stroke="var(--slate)" stroke-width="2" fill="var(--paper)"/>
        ${[a, b].map(n => {
          const lower = n === Math.min(a, b)
          const offset = lower ? -10 : 10
          const text = fmt(n, chart.format).replace('-', '−')
          // A small rise labelled on its left would cross the zero line, so label it above the dot.
          const reach = text.length * (narrow ? 14 : 16) * 0.6
          if (lower && n > 0 && x(n) + offset - reach < x(0) + 4)
            return svg`<text x="${x(n)}" y="${y - 12}" text-anchor="middle">${text}</text>`
          // Keep the label for a small contraction clear of the zero line.
          const tx = !lower && n < 0 ? Math.max(x(n) + offset, x(0) + 6) : x(n) + offset
          return svg`<text x="${tx}" y="${y + 5}" text-anchor="${lower ? 'end' : 'start'}">${text}</text>`
        })}
      </g>`
    })}</g>`)
}

/** The national shares are published separately, not the mean of the two sex-specific shares. */
function causes(chart: Chart, width: Width) {
  if (chart.kind !== 'dots' || !chart.order) throw new Error(`${chart.slug}: expected cause groups`)
  const { name, value, get } = observations(chart)
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const left = narrow ? 66 : 125
  const step = (w - left) / 2
  const span = step - (narrow ? 58 : 80)
  const max = chart.axis?.max ?? 100
  const years = ['2021-23', '2022-24']
  const head = years.map((year, i) => svg`<text x="${left + i * step}" y="17" font-weight="600">${year.replace('-', '–')}</text>`)
  let top = 26
  const marks = chart.order.map(key => {
    const lines = wrapLines(name(key), narrow ? 42 : 90, Infinity)
    const start = top
    const first = start + lines.length * 19 + 24
    top = first + 82
    return svg`<path d="M0 ${start}H${w}" stroke="var(--rule)"/>
      ${lines.map((line, i) => svg`<text y="${start + 22 + i * 19}" font-weight="600">${line}</text>`)}
      ${['All', 'Women', 'Men'].map((sex, i) => {
        const y = first + 30 * i
        return svg`<text y="${y + 5}">${sex}</text>
          ${years.map((year, j) => {
            const column = `${sex.toLowerCase()}-${year}`
            const n = value(key, column)!
            const x = left + step * j
            const length = span * n / max
            const color = get(`${sex.toLowerCase()}-${years.at(-1)}`).color
            return svg`<rect x="${x}" y="${y - 6}" width="${length}" height="12" fill="${fillVar(color)}"/>
              <text x="${x + length + 6}" y="${y + 5}">${fmt(n, chart.format)}</text>`
          })}`
      })}`
  })
  return frame(width, top, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">${head}${marks}</g>`)
}

export const paired: Record<string, Decision> = {
  '008': {
    question: 'How did the fall in Gujarat’s fertility rate compare with India’s?',
    decision: 'Signed bars put the falls on one baseline. Sorting dots by the latest rate hides Gujarat in the middle, but the dots still show distance from replacement level.',
    lookup: 'Assam fell from 2.2 to 1.9 children per woman, a drop of 0.3.',
    title: 'Estimated fertility fell by 0.4 children per woman in Gujarat and 0.2 in India',
    subtitle: 'Children a woman would have at 2019 and 2024 birth rates in 22 larger states and UTs.',
    note: 'The SRS survey rounds estimates to one decimal place, so small changes may not show.',
    alternative: 'Rates',
    plot: changes({ columns: ['2019', '2024'], focus: ['gujarat'], fallsFirst: true }),
  },
  '014': {
    question: 'How much did the estimated sex ratio at birth rise in Gujarat and Uttarakhand?',
    decision: 'Place the two reported gains together without claiming a rank. Both estimates rose across the intervening survey periods.',
    lookup: 'Odisha fell from 925 to 921 girls per 1,000 boys.',
    title: 'Gujarat and Uttarakhand each saw an estimated rise of 28 girls per 1,000 boys',
    subtitle: 'Sex ratio at birth in 22 larger states and UTs, from three-year SRS survey averages for 2018–20 and 2022–24.',
    note: '',
    alternative: 'Ratios',
    plot: changes({ columns: ['2018-20', '2022-24'], focus: ['gujarat', 'uttarakhand'] }),
  },
  '041': {
    question: 'Did every sector slow in November, and did any shrink?',
    decision: 'Paired dots show both rates relative to zero. Manufacturing slowed most, by 12.7 points, but only mining fell below its level a year earlier.',
    lookup: 'Electricity and gas growth fell from 21.0% to 9.8%, down 11.2 percentage points.',
    title: 'Growth slowed in all three sectors in November, and only mining output fell',
    subtitle: 'Year-on-year growth in India’s Index of Industrial Production, October and November 2026, base 2022–23.',
    note: '',
    plot: industry,
  },
  '059': {
    question: 'How large were the leading import bills in each year?',
    decision: 'Keep the ranked dots and label both years for the top three groups. Growth rates alone hide the differences in spending.',
    lookup: 'Electronic goods rose from US$54.3 billion to US$116.2 billion.',
    focus: ['Petroleum, Crude & products', 'Electronic goods', 'Gold'],
  },
  '080': {
    question: 'How much did rural food shares change between the two surveys?',
    decision: 'Count absolute changes under two percentage points, excluding the India row. Bihar and Kerala illustrate small changes in opposite directions despite their large gap in levels.',
    lookup: 'India’s share rose from 46.38% to 47.04%, up 0.66 percentage points.',
    title: 'Rural food shares changed by less than 2 percentage points in 30 of 36 states and UTs',
    subtitle: 'Food’s estimated share of monthly spending per person in 2022–23 and 2023–24.',
    note: 'Spending excludes the value of free welfare items. Small differences may reflect sampling error. State margins are not shown.',
    alternative: 'Shares',
    plot: changes({ columns: ['2022-23', '2023-24'], focus: ['bihar', 'kerala'] }),
  },
  '086': {
    question: 'How did the gender gap in account ownership compare with India’s?',
    decision: 'Compare two large states with the national gap on one baseline. Equal rounded estimates need not mean equal ownership.',
    lookup: 'In Puducherry both estimates were 98.6%, a reported gap of zero.',
    title: 'Men led women in account ownership by about 8 percentage points in Gujarat and Maharashtra',
    subtitle: 'Estimated share of adults aged 18 and over with an account at a bank, another financial institution or a mobile money provider, 2022–23.',
    note: 'Includes joint accounts. The gap is men’s share minus women’s. Samples in small states and UTs are limited.',
    alternative: 'Ownership',
    plot: changes({ columns: ['person', 'female', 'male'], focus: ['gujarat', 'maharashtra'], gap: true }),
  },
  '108': {
    question: 'What share of deaths did non-communicable diseases account for overall and for each sex?',
    decision: 'Two columns on one scale show the published overall shares alongside women’s and men’s. The two dot panels omit the total, and a trend line would obscure the overlap.',
    lookup: 'Injuries made up 12.6% of men’s deaths and 7.5% of women’s in 2022–24.',
    title: 'Non-communicable diseases accounted for an estimated 60% of deaths in India in 2022–24',
    subtitle: 'Share of deaths by cause among women, men and both sexes combined.',
    note: 'Both survey periods include deaths in 2022 and 2023.',
    plot: causes,
  },
  '115': {
    question: 'How much did child stunting change between the two most recent surveys?',
    decision: 'Signed bars isolate the last interval while three columns preserve the earlier survey. Three dots ranked by the latest share make recent falls difficult to compare.',
    lookup: 'Lakshadweep’s estimate rose from 32.0% to 34.1%, up 2.1 percentage points.',
    title: 'Estimated child stunting fell 11 percentage points in West Bengal and 6 in India',
    subtitle: 'Share of children under five who are too short for their age. Change compares 2019–21 with 2023–24.',
    note: 'Boundaries changed for three UTs after 2015–16. Manipur was not surveyed in 2023–24. Andaman and Nicobar Islands and Lakshadweep have small samples.',
    alternative: 'All rounds',
    plot: changes({ columns: ['nfhs4', 'nfhs5', 'nfhs6'], focus: ['west-bengal'], fallsFirst: true }),
  },
  '117': {
    question: 'How much did overweight rates rise for women and men in Andhra Pradesh?',
    decision: 'Show both changes on one baseline. The large rises in Andhra Pradesh do not depend on the contrasting estimates for a small UT.',
    lookup: 'Nationally the share rose 6.7 percentage points for women and 4.4 for men.',
    title: 'In Andhra Pradesh, overweight rates rose over 10 percentage points for both sexes',
    subtitle: 'Estimated share aged 15–49 with a body mass index of 25 or more, including obesity, 2019–21 and 2023–24.',
    note: 'Excludes women pregnant or within two months of giving birth. Manipur lacks 2023–24 data.',
    alternative: 'Shares',
    plot: changes({ columns: ['nfhs5', 'nfhs6'], focus: ['andhra-pradesh'], bySex: true }),
  },
  '195': {
    question: 'Which road users accounted for a larger share of deaths in 2024 than in 2023?',
    decision: 'Change bars distinguish small declines from unchanged shares. The paired dots show how large each group is, but the two years often overlap.',
    lookup: 'Pedestrians’ share rose from 20.4% to 20.6%, up 0.2 percentage points.',
    title: 'Two-wheeler users’ share of road deaths rose from 44.8% to 46.2%',
    subtitle: 'Police-recorded deaths within 30 days of a crash in India, by road user killed, 2023 and 2024.',
    note: 'Changes are in percentage points. The ministry used West Bengal’s 2023 breakdown to divide its 2024 total among road users.',
    alternative: 'Shares',
    plot: changes({ columns: ['2023', '2024'], focus: ['two-wheelers'] }),
  },
}
