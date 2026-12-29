import { scaleLinear } from 'd3-scale'
import type { Chart } from '~/content/types'
import { points as dataPoints } from '~/lib/data'
import { fmt } from '~/lib/format'
import { INDIA, isPlace } from '~/lib/geography'
import { attr, svg } from '~/lib/markup'
import { fillVar } from '~/lib/tokens'
import { WIDTH, frame, tipAttr } from './axes'
import { changeColor, commodityHistory } from './changes'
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
export function changes({ columns, focus, fallsFirst, gap, bySex }: Comparison): Decision['plot'] {
  return (chart, width, social) => {
    const { keys, name, get, value } = observations(chart)
    const narrow = width === 'narrow'
    const w = WIDTH[width]
    const places = keys.has(INDIA)
    const national = places ? INDIA : 'all'
    const groups = bySex ? ['Women', 'Men'] : ['']
    const labels = columns.map(key => get(bySex ? `women-${key}` : key).label.replace('Women, ', '').replace('-', '–'))
    // Table 4.4 prints rounded shares alongside the underlying death counts.
    // Keep the published shares for lookup, but subtract before rounding.
    const shares = new Map<string, Map<string, number>>()
    if (chart.slug === 'road-deaths-by-road-user' && chart.kind === 'dots') {
      for (const s of chart.series) {
        const counts = dataPoints({ ...s, where: { ...s.where, indicator: 'deaths' } }, 'category')
        const total = counts.find(p => p.x === 'all')?.y
        const groups = counts.filter(p => p.x !== 'all')
        if (!total || groups.length !== keys.size || groups.reduce((n, p) => n + p.y!, 0) !== total) throw new Error(`${chart.slug}: check ${s.key} counts`)
        const exact = new Map(groups.map(p => [p.x, 100 * p.y! / total]))
        for (const key of keys) {
          if (exact.get(key)?.toFixed(1) !== value(key, s.key)?.toFixed(1)) throw new Error(`${chart.slug}: check ${s.key} share for ${key}`)
        }
        shares.set(s.key, exact)
      }
    }
    const digits = shares.size ? 2 : chart.format?.decimals
    const points = chart.format?.unit === '%'
    const measure = gap ? 'Gap' : 'Change'
    const rows = [...keys].map(key => {
      const pairs = groups.map(group => {
        const levels = columns.map(c => value(key, group ? `${group.toLowerCase()}-${c}` : c))
        const a = shares.get(columns.at(-2)!)?.get(key) ?? levels.at(-2)
        const b = shares.get(columns.at(-1)!)?.get(key) ?? levels.at(-1)
        const delta = a == null || b == null ? null : +(b - a).toFixed(digits)
        return { group, levels, delta }
      })
      const delta = pairs[0]!.delta
      const rank = delta == null ? -Infinity : fallsFirst ? -delta : delta
      return { key, pairs, rank }
    }).sort((a, b) => Number(b.key === national) - Number(a.key === national) || b.rank - a.rank || name(a.key).localeCompare(name(b.key)))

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
      <text text-anchor="start" y="${top - 9}">${!places && chart.kind === 'dots' ? chart.rowHead : 'State or UT'}</text>
      ${labels.map((label, i) => svg`<text x="${at(i)}" y="${top - 9}">${label}</text>`)}
      <text x="${w - 2}" y="17">${measure}${points && !narrow ? ' (percentage points)' : ''}</text>${stacked && svg`
      <text x="${w - 2}" y="33">in points</text>`}
      <path d="M0 ${top}H${w}" stroke="var(--rule)"/></g>`
    const visible = social && (chart.slug === 'rural-urban-accounts-by-state' || chart.slug === 'emergency-money')
      ? rows.filter(r => r.key === national || focus.includes(r.key)) : rows
    const marks = visible.map(({ key, pairs }) => {
      const lines = wrapLines(name(key), narrow ? 14 : 31, Infinity)
      const step = bySex ? (narrow ? 36 : 28) : (narrow ? 40 : 32)
      const h = Math.max(step * pairs.length, lines.length * 17 + 10)
      const mid = top + h / 2
      top += h
      const india = key === national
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
  '029': {
    question: 'Which prices rose fastest in November, and how much weight did they carry?',
    decision: 'Rank by the November rate. Pair the two readings with the fixed weight so that the fastest rise cannot be mistaken for the largest contribution.',
    lookup: 'Transport rose 5.98% in November and carried 8.80% of the basket.',
    title: 'Prices rose fastest for restaurants and accommodation in November',
    subtitle: 'Year-on-year inflation by spending division. The dashed line marks November’s overall rate.',
    unit: '% change · % of basket',
    plot(chart, width) {
      const { get, name, value } = observations(chart)
      const narrow = width === 'narrow', w = WIDTH[width]
      const rows = get('2026-11').points.toSorted((a, b) => b.y! - a.y!)
      const x = scaleLinear([0, 11], narrow ? [2, 170] : [322, 617])
      const col = (j: number) => w - 2 - (2 - j) * (narrow ? 58 : 94)
      const step = narrow ? 51 : 37, end = 42 + rows.length * step
      const headers = ['Oct', 'Nov', 'Weight'].map((label, j) => svg`<text x="${col(j)}" y="23" text-anchor="end">${label}</text>`)
      return frame(width, end, chart.title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">
        <g font-weight="600">${!narrow && svg`<text y="23">Spending division</text>`}
          <text x="${x(0)}" y="23">0%</text><text x="${x(6.17)}" y="23" text-anchor="middle">6.17%</text>
          <text x="${x(11)}" y="23" text-anchor="end">11%</text>${headers}
          <rect x="${col(0) - 39}" y="14" width="8" height="8" fill="var(--slate)"/>
          <circle cx="${col(1) - 36}" cy="18" r="5" fill="var(--paper)" stroke="var(--s1)" stroke-width="2"/></g>
        ${rows.map((p, i) => {
          const oct = value(p.x, '2026-10')!, nov = p.y!, y = 39 + i * step
          return svg`<g transform="translate(0 ${y})"><path d="M0 -4H${w}" stroke="var(--grid)"/>
            <text y="${narrow ? 12 : 19}">${name(p.x)}</text>
            <g transform="translate(0 ${narrow ? 31 : 14})">
              <path d="M${x(0)} 0H${x(11)}" stroke="var(--grid)"/>
              <path d="M${x(6.17)} -10v20" stroke="var(--slate)" stroke-dasharray="3 2"/>
              <path d="M${x(oct)} 0H${x(nov)}" stroke="var(--slate)" stroke-width="2"/>
              <rect x="${x(oct) - 4}" y="-4" width="8" height="8" fill="var(--slate)"/>
              <circle cx="${x(nov)}" r="5" fill="none" stroke="var(--s1)" stroke-width="2"/>
              ${[oct, nov, Number(p.row.weight_combined)].map((v, j) => svg`<text x="${col(j)}" y="5" text-anchor="end" font-weight="${j === 1 ? 600 : 400}">${v.toFixed(2)}</text>`)}
            </g></g>`
        })}</g>`)
    },
  },
  '051': {
    question: 'Which system handled the most payments and which moved the most money?',
    decision: 'Rank each measure separately. Six annual columns keep the IMPS reversal visible even though UPI dwarfs the other counts on a common axis.',
    lookup: 'IMPS payments peaked at 6.01 billion in 2023–24 and fell to 4.94 billion in 2025–26.',
    title: 'UPI handled the most payments, but RTGS moved seven times as much money',
    subtitle: 'Six domestic payment systems, ranked by their 2025–26 totals. Values at current prices.',
    note: '',
    plot(chart, width) {
      const { keys, name, value } = observations(chart)
      const narrow = width === 'narrow', w = WIDTH[width]
      const step = narrow ? 48 : 34, h = 70 + keys.size * step
      const panels = ['volume', 'value'].map((measure, i) => {
        const years = chart.kind === 'bars' ? chart.series.filter(s => s.key.startsWith(measure)) : []
        const rows = [...keys].map(key => ({ key, values: years.map(s => value(key, s.key)! / (i ? 1e5 : 1e4)) }))
          .sort((a, b) => b.values.at(-1)! - a.values.at(-1)!)
        const cell = narrow ? w / 6 : 118
        const col = (j: number) => w - 3 - (5 - j) * cell
        const max = Math.max(...rows.flatMap(r => r.values))
        const ink = i ? 'var(--s5)' : 'var(--s1)'
        return svg`<g transform="translate(0 ${i * h})">
          <g font-weight="600"><text y="18"${attr('data-alt', i ? 'Value (₹ lakh crore)' : 'Payments (crore)')}>${i ? 'Value (₹ trillion)' : 'Payments (billion)'}</text>
          ${years.map((s, j) => svg`<text x="${col(j)}" y="45" text-anchor="end">${s.label.slice(narrow ? 2 : 0).replace('-', '–')}</text>`)}</g>
          ${rows.map((r, k) => svg`<g transform="translate(0 ${56 + k * step})">
            <path d="M0 0H${w}" stroke="var(--grid)"/><text y="${narrow ? 16 : 22}" font-weight="${k === 0 ? 700 : 500}">${name(r.key)}</text>
            ${r.values.map((v, j) => svg`<g transform="translate(${col(j)} ${narrow ? 35 : 22})">
              <rect x="${5 - cell}" y="-15" width="${(cell - 5) * v / max}" height="20" fill="${ink}" opacity="0.22"/>
              <text text-anchor="end" font-weight="${j === 5 ? 700 : 400}"${attr('data-alt', i ? undefined : (v * 100).toFixed(1))}>${v.toFixed(v >= 100 ? 1 : 2)}</text></g>`)}</g>`)}</g>`
      })
      return frame(width, 2 * h, chart.title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">${panels}</g>`)
    },
  },
  '008': {
    question: 'How widespread was the decline in estimated fertility between 2019 and 2024?',
    decision: 'All 22 changes are negative. Keep the two rates and signed bars but name the final-year reversals. The rounded estimates cannot establish which decline was significantly larger.',
    lookup: 'Assam fell from 2.2 to 1.9 children per woman, a drop of 0.3.',
    title: 'Fertility estimates were lower in 2024 than in 2019 in all 22 states and UTs shown',
    subtitle: 'Children per woman at each year’s birth rates, rounded to one decimal place.',
    note: 'Two estimates rose from 2023 to 2024: Bihar from 2.8 to 2.9 and Jharkhand from 2.1 to 2.2.',
    period: '2019 and 2024',
    alternative: 'Rates',
    plot: changes({ columns: ['2019', '2024'], focus: ['bihar', 'jharkhand'], fallsFirst: true }),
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
  '059': {
    question: 'Which import bill grew every year and which peaked in 2022–23?',
    decision: 'Compare the top three separately on the same scale as exports. Match the dashed petroleum and solid electronics lines across charts. Adding gold to electronics hides both paths. Keep all ten groups in the annual ranking.',
    title: 'India’s electronics imports rose every year as oil fell from its 2022–23 peak',
    subtitle: 'India’s ten largest goods imports in 2025–26, US$ billion.',
    note: 'Petroleum includes crude oil. The ranking excludes “Other Commodities”. Changes use unrounded customs values.',
    lookup: 'Coal and coke peaked at US$49.7 billion in 2022–23.',
    alternative: '2020–21 vs 2025–26',
    plot: (chart, width, social) => commodityHistory(chart).plot(width, social),
  },
  '080': {
    question: 'How much did rural food shares change between the two surveys?',
    decision: 'Count absolute changes under two points, excluding India. Emphasise the five larger increases and Tripura’s 2.30-point fall. Haryana at +1.96 is inside the cutoff.',
    lookup: 'India’s share rose from 46.38% to 47.04%, up 0.66 percentage points.',
    title: 'Rural food shares changed by less than 2 percentage points in 30 of 36 states and UTs',
    subtitle: 'Food’s estimated share of monthly spending per person in 2022–23 and 2023–24.',
    note: 'Bold state and UT rows changed by at least two points in either direction. This cutoff describes size, not statistical significance. Spending excludes the imputed value of free welfare items.',
    alternative: 'Shares',
    plot: changes({ columns: ['2022-23', '2023-24'], focus: ['puducherry', 'jammu-kashmir', 'rajasthan', 'meghalaya', 'tamil-nadu', 'tripura'] }),
  },
  '086': {
    question: 'How did the gender gap in account ownership compare with India’s?',
    decision: 'Compare Gujarat and Maharashtra with India, not a maximum: Sikkim’s gap was 9.8 points. Both surveys include joint accounts, but MIS §2.28 specifies use of GSMA services in the prior year and CAMS §1.10 defines mobile payment services more broadly.',
    lookup: 'In Puducherry both estimates were 98.6%, a reported gap of zero.',
    title: 'The account ownership gap was about 8 points in Gujarat and Maharashtra, against 3.4 across India',
    subtitle: 'Estimated share of adults aged 18 and over with an account at a bank, another financial institution or a mobile money provider, 2022–23.',
    note: 'The gap is men’s share minus women’s in percentage points. Ownership includes joint accounts and does not measure use. Small state and UT samples limit precision.',
    alternative: 'Ownership',
    plot: changes({ columns: ['person', 'female', 'male'], focus: ['gujarat', 'maharashtra'], gap: true }),
  },
  '107': {
    question: 'How large was the estimated gap in life expectancy at birth in each place?',
    decision: 'The differences run from 70.0 − 69.1 = 0.9 years in Bihar to 78.4 − 71.3 = 7.1 in Himachal Pradesh. Sort by that gap, print both levels and the published total, and keep the dots for comparing levels.',
    lookup: 'Kerala’s estimates for women (78.7) and men (72.5) both exceeded Himachal Pradesh’s, despite the smaller gap.',
    title: 'Women’s estimated life expectancy was higher in all 22 states and UTs with life tables',
    subtitle: 'Life expectancy at birth in years, 2020–24. The gap is the estimate for women minus that for men.',
    note: 'The other 14 states and UTs lack separate estimates. Small gaps may reflect sampling error. State margins are not shown.',
    alternative: 'Paired dots',
    plot: changes({ columns: ['total', 'male', 'female'], focus: ['himachal-pradesh', 'bihar'], gap: true }),
  },
  '108': {
    question: 'What share of deaths did non-communicable diseases account for overall and for each sex?',
    decision: 'Keep the common scale and the published total: 91,025 of 151,472 coded deaths, or 60.1%. A trend line would obscure that the two pools share two years.',
    lookup: 'Injuries made up 12.6% of men’s deaths and 7.5% of women’s in 2022–24.',
    title: 'Non-communicable diseases accounted for 60% of coded deaths in India’s 2022–24 sample',
    subtitle: 'Share of deaths by cause among women, men and both sexes combined.',
    unit: '% of coded deaths',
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
    decision: 'Subtract 77,539/172,890 from 81,780/177,175 for a 1.31-point increase. Rounded shares alone obscure the small decline for cars and light vehicles.',
    lookup: 'Pedestrians’ share rose from 20.4% to 20.6%, up 0.24 percentage points from counts.',
    title: 'Two-wheeler users’ share of road deaths rose from 44.8% to 46.2%',
    subtitle: 'Police-recorded deaths within 30 days of a crash in India, by road user killed, 2023 and 2024.',
    note: 'Changes use death counts, not the rounded shares shown. MoRTH used West Bengal’s 2023 breakdown to divide its 2024 total among road users.',
    alternative: 'Shares',
    plot: changes({ columns: ['2023', '2024'], focus: ['two-wheelers'] }),
  },
}
