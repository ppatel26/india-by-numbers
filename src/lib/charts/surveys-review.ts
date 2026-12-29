import type { Chart } from '~/content/types'
import { fmt } from '~/lib/format'
import { INDIA, geoName } from '~/lib/geography'
import { svg } from '~/lib/markup'
import { fillVar } from '~/lib/tokens'
import { WIDTH, frame, tipAttr } from './axes'
import type { Decision } from './decision'
import { legend } from './dots'
import { wrapLines } from './line'
import { seriesOf, type SeriesData } from './model'

type Width = 'wide' | 'narrow'

// Use the published totals, including series hidden in the original plots.
function survey(chart: Chart) {
  if (chart.kind !== 'bars') throw new Error(`${chart.slug}: expected a survey breakdown`)
  const series = seriesOf(chart)
  const keys = chart.order ?? series[0]!.points.map(p => p.x)
  const label = (x: string) => chart.labels?.[x] ?? x
  function get(x: string, key: string) {
    const value = series.find(s => s.key === key)?.points.find(p => p.x === x)?.y
    if (value == null) throw new Error(`${chart.slug}: missing ${key} for ${x}`)
    return value
  }
  return { series, keys, label, get }
}

function lines(parts: string[], y: number) {
  return svg`${parts.map((part, i) => svg`<text class="name" y="${y + 5 + (i - (parts.length - 1) / 2) * 16}">${part}</text>`)}`
}

// The two swatches can be nearly identical in print. Name the order within each pair.
function pairLegend(series: readonly SeriesData[], y = 14) {
  return legend(series.map((s, i) => ({ ...s, label: `${i ? 'Bottom' : 'Top'}: ${s.label}` })), [], y)
}

function pair(left: number, y: number, span: number, maximum: number, bars: { value: number; text: string; color: string }[]) {
  return svg`${bars.map(({ value, text, color }, i) => {
    const w = span * value / maximum
    const cy = y + (i ? 9 : -9)
    return svg`<rect x="${left}" y="${cy - 6}" width="${w}" height="12" fill="var(--${color})"/>
      <text x="${left + w + 6}" y="${cy + 5}">${text}</text>`
  })}`
}

function income(chart: Chart, width: Width) {
  const { keys, get, label, series } = survey(chart)
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const left = narrow ? 0 : 198
  const step = narrow ? 78 : 54
  const sources = [{ ...series.find(s => s.key === 'wages')!, color: 's5' },
    { ...series.find(s => s.key === 'crop production')!, color: 's4' }] as const
  const rows = keys.map((key, i) => {
    const total = get(key, 'total')
    const bars = sources.map(({ key: source, color, label }) => {
      const amount = get(key, source)
      const value = 100 * amount / total
      return { value, color, label, text: `${value.toFixed(1)}% (${fmt(amount, chart.format)})` }
    })
    const y = 53 + (i + 0.5) * step
    const focus = key === '0.41 to 1.00 ha' || key === '1.01 to 2.00 ha'
    const tip = () => [label(key), ...bars.map(b => `${b.label}: ${b.text}`), `All sources: ${fmt(total, chart.format)}`].join('\n')
    return svg`<g class="row" font-weight="${focus ? 600 : 400}"${tipAttr(tip)}>
      ${focus && svg`<rect y="${y - step / 2}" width="${w}" height="${step}" fill="var(--band)"/>`}
      <text y="${y + (narrow ? -18 : 5)}">${key === 'all sizes' ? 'All sizes' : label(key)}</text>
      <text x="${w - 2}" y="${y + (narrow ? -18 : 5)}" text-anchor="end">${fmt(total, chart.format)}</text>
      ${pair(left, y + (narrow ? 12 : 0), narrow ? 290 : 620, 100, bars)}
    </g>`
  })
  return frame(width, 53 + rows.length * step, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    ${pairLegend(sources.map(s => s.key === 'crop production' ? { ...s, label: 'Crops' } : s))}
    <g font-weight="600"><text y="44">Land possessed</text><text x="${w - 2}" y="44" text-anchor="end">All sources</text></g>
    <path d="M0 53H${w}" stroke="var(--rule)"/>${rows}</g>`)
}

function loans(chart: Chart, width: Width) {
  const { keys, get, series } = survey(chart)
  const nonInstitutional = series.find(s => s.key === 'non-institutional')!
  const institutional = series.find(s => s.key === 'institutional')!
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const left = narrow ? 114 : 202
  const zero = (left + w) / 2
  const span = (w - left) / 2 - (narrow ? 47 : 58)
  const step = narrow ? 38 : 28
  const header = 29
  const rows = keys.map(geo => ({ geo, a: get(geo, nonInstitutional.key), b: get(geo, institutional.key) }))
    .sort((a, b) => b.a - a.a)
  const marks = rows.map(({ geo, a, b }, i) => {
    const name = geoName(geo)
    const focus = geo === 'telangana'
    const y = header + (i + 0.5) * step
    const label = lines(wrapLines(name, narrow ? 14 : Infinity, Infinity), y)
    const tip = () => `${name}\nNon-institutional: ${fmt(a, chart.format)}\nInstitutional: ${fmt(b, chart.format)}`
    return svg`<g class="row" data-geo="${geo}" font-weight="${focus || geo === INDIA ? 600 : 400}"${tipAttr(tip)}>
      ${geo === INDIA ? label : svg`<a href="/states/${geo}/" aria-label="${name}">${label}</a>`}
      ${[a, b].map((value, side) => {
        const size = span * value / 100
        const fill = geo === INDIA ? 'ink' : side ? institutional.color : nonInstitutional.color
        return svg`<rect class="bar" x="${side ? zero + 1 : zero - 1 - size}" y="${y - 6}" width="${size}" height="12"
            fill="${fillVar(fill)}" fill-opacity="${focus || geo === INDIA ? 1 : 0.8}"/>
          <text x="${side ? w - 1 : left}" y="${y + 5}" text-anchor="${side ? 'end' : 'start'}">${fmt(value, chart.format)}</text>`
      })}
    </g>`
  })
  const h = header + rows.length * step
  return frame(width, h, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    <g font-weight="600"><text y="${header - 10}">State</text>
      <text x="${left}" y="${header - 10}">Non-institutional</text>
      <text x="${zero}" y="${header - 10}" text-anchor="middle">0</text>
      <text x="${w - 1}" y="${header - 10}" text-anchor="end">Institutional</text></g>
    <path d="M0 ${header}H${w}M${zero} ${header}V${h}" stroke="var(--rule)"/>${marks}</g>`)
}

function holdings(chart: Chart, width: Width) {
  const { keys, get, label, series } = survey(chart)
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const left = narrow ? 130 : 200
  const periods = series.filter(s => s.key.startsWith('holdings-'))
  if (narrow) periods.reverse()
  const column = (w - left) / (narrow ? 1 : periods.length)
  const step = 48
  const height = 42 + keys.length * step
  const measures = [{ key: 'holdings', label: 'Holdings (%)', color: 's5', points: [] },
    { key: 'area', label: 'Area operated (%)', color: 's2', points: [] }] satisfies SeriesData[]
  const panels = periods.map((period, i) => {
    const x = left + (narrow ? 0 : i * column)
    const top = 26 + (narrow ? i * height : 0)
    const rows = keys.map((key, j) => {
      const y = top + 34 + (j + 0.5) * step
      const focus = key === 'marginal' && period.label === chart.punches.period
      const bars = measures.map(({ key: measure, color }) => {
        const value = get(key, period.key.replace('holdings', measure))
        return { value, text: fmt(value, chart.format), color }
      })
      const tip = () => `${label(key)}, ${period.label}\nHoldings: ${bars[0]!.text}\nArea operated: ${bars[1]!.text}`
      return svg`<g class="row" font-weight="${focus ? 600 : 400}"${tipAttr(tip)}>
        ${(narrow || !i) && lines(narrow ? label(key).split(', ') : [label(key)], y)}
        ${pair(x, y, column - 58, 80, bars)}</g>`
    })
    return svg`<text x="${x}" y="${top + 22}" font-weight="${period.label === chart.punches.period ? 600 : 400}">${period.label.replace(' season', '')}</text>
      <path d="M${narrow || !i ? 0 : x} ${top + 34}H${x + column}" stroke="var(--rule)"/>${rows}`
  })
  return frame(width, 26 + height * (narrow ? panels.length : 1), chart.title,
    svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">${pairLegend(measures)}${panels}</g>`)
}

function trips(chart: Chart, width: Width) {
  const { keys, get, label, series } = survey(chart)
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const left = narrow ? 126 : 280
  const step = narrow ? 62 : 50
  const sectors = series.filter(s => !s.hidden)
  let top = 0
  const panels = [365, 30].map(days => {
    const total = `all-${days}-days`
    const purposes = keys.filter(k => k.endsWith(`-${days}-days`) && k !== total)
      .sort((a, b) => get(b, 'rural+urban') - get(a, 'rural+urban'))
    if (top) top += 16
    const head = top
    top += 60
    const rows = purposes.map(key => {
      const y = top + step / 2
      top += step
      const bars = sectors.map(s => {
        const value = get(key, s.key)
        return { value, color: s.color, text: fmt(value, chart.format) }
      })
      const tip = () => [label(key), ...series.map(s => `${s.label}: ${fmt(get(key, s.key), chart.format)}`)].join('\n')
      return svg`<g class="row" font-weight="${key === 'health-medical-365-days' ? 600 : 400}"${tipAttr(tip)}>
        ${lines(wrapLines(label(key).split(' (')[0]!, narrow ? 16 : Infinity, Infinity), y)}
        ${pair(left, y, w - left - 44, 18, bars)}
      </g>`
    })
    return svg`<text y="${head + 17}" font-weight="600">Last ${days} days</text>
      <text y="${head + 44}">${narrow ? 'Total' : 'All four purposes'}</text>
      <g transform="translate(${narrow ? 54 : left} 0)">${pairLegend(sectors.map(s => ({ ...s, label: `${s.label} ${fmt(get(total, s.key), chart.format)}` })), head + 44)}</g>
      <path d="M0 ${head + 56}H${w}" stroke="var(--rule)"/>${rows}`
  })
  return frame(width, top, chart.title, svg`<g fill="var(--ink)" font-size="${narrow ? 14 : 16}">${panels}</g>`)
}

function spending(chart: Chart, width: Width) {
  const { keys, get, label, series } = survey(chart)
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const step = narrow ? 31 : 40
  const short: Record<string, string> = {
    accommodation: 'Lodging', 'food-and-drink': 'Food, drink', package: 'Package',
    'recreation-religious-cultural-sporting': 'Recreation',
  }
  // Lead with the two items being compared, keeping the remaining source order.
  const items = series.sort((a, b) => Number(['transport', 'shopping'].includes(b.key)) - Number(['transport', 'shopping'].includes(a.key)))
  const names = items.map(s => short[s.key] ?? s.label)
  const purpose = (key: string) => label(key).split(/[ ,]/)[0]!
  let top = 0
  const panels = [365, 30].map(days => {
    const purposes = keys.filter(k => k.endsWith(`-${days}-days`))
    const maxima = purposes.map(k => Math.max(...items.filter(s => s.key !== 'total').map(s => get(k, s.key))))
    // Transpose each recall period on phones to fit four purposes side by side.
    const cols = narrow ? purposes.map(purpose) : names
    const rows = narrow ? names : purposes.map(purpose)
    // Give the longer headings (Pilgrimage, Education) more room than Health or Social.
    const widths = narrow ? (days === 365 ? [60, 76, 59, 71] : [67, 59, 75, 65]) : cols.map(() => 89)
    const edge = (i: number) => w - widths.slice(i).reduce((a, b) => a + b, 0)
    if (top) top += 12
    const head = top
    top += 60
    const marks = rows.map((name, r) => {
      const y = top + step / 2
      top += step
      return svg`<text y="${y + 5}" font-weight="${name === 'Social' || name === 'Total' ? 600 : 400}">${name}</text>
        ${cols.map((_, c) => {
          const p = narrow ? c : r
          const key = purposes[p]!
          const item = items[narrow ? r : c]!
          const amount = get(key, item.key)
          const high = item.key !== 'total' && amount === maxima[p]
          const tip = () => `${label(key)}\n${item.label}: ${fmt(amount, chart.format)}`
          return svg`<g${tipAttr(tip)}>
            ${high && svg`<rect x="${edge(c) + 1}" y="${y - step / 2 + 1}" width="${widths[c]! - 2}" height="${step - 2}" fill="var(--year3)"/>`}
            <text x="${edge(c + 1) - 5}" y="${y + 5}" text-anchor="end" fill="${high ? 'var(--paper)' : 'var(--ink)'}"
              font-weight="${high || item.key === 'total' ? 600 : 400}">${fmt(amount, chart.format)}</text>
          </g>`
        })}`
    })
    return svg`<g font-weight="600"><text y="${head + 17}">Trips completed in the last ${days} days</text>
      <text y="${head + 45}">${narrow ? 'Item' : 'Purpose'}</text>
      ${cols.map((name, i) => svg`<text x="${edge(i + 1) - 5}" y="${head + 45}" text-anchor="end">${name}</text>`)}</g>
      <path d="M0 ${head + 59}H${w}" stroke="var(--rule)"/>${marks}`
  })
  return frame(width, top, chart.title, svg`<g font-size="${narrow ? 14 : 15}" fill="var(--ink)">${panels}</g>`)
}

export const surveys: Record<string, Decision> = {
  '094': {
    question: 'In which land size groups did average crop income exceed wages?',
    decision: 'Paired shares give wages and crops the same starting point. A stack makes their lengths harder to compare, and a rupee scale compresses the smaller holdings. Keep the source panels for livestock and total income.',
    lookup: 'For households with 2.01 to 4.00 ha, crops brought in ₹9,432 of ₹16,435 a month.',
    title: 'Average crop income exceeded wages in every land size group above one hectare',
    subtitle: 'Shares of average monthly income per rural farm household in India at current prices, July 2018 to June 2019.',
    note: 'The survey deducts only expenses households paid. Totals include livestock, non-farm business and land rent, but not pensions or money sent home.',
    unit: '₹ a month · % of income',
    alternative: 'By source',
    plot: income,
  },
  '100': {
    question: 'How did Telangana’s share of farm debt owed to non-institutional lenders compare with India’s?',
    decision: 'Keep India in the ordered comparison. Mirrored bars show both estimates without forcing rounded totals to equal 100%. Andhra Pradesh’s 50.1% and 49.6% do not establish a majority.',
    lookup: 'In Kerala, non-institutional lenders accounted for about 9% of the amount owed.',
    title: 'Non-institutional lenders held 58% of farm debt in Telangana and 31% across India',
    subtitle: 'Share of the amount rural farm households owed, including interest, at their first interview in January–August 2019.',
    note: 'Non-institutional lenders include moneylenders, relatives and friends. The shares were rounded before adding, so Andhra Pradesh’s 50.1% is about half. Some state samples are small. Jammu and Kashmir includes Ladakh.',
    plot: loans,
  },
  '102': {
    question: 'What share of the land did the most common size of holding cover?',
    decision: 'Pair the two shares within each survey period. The separate panels by measure require matching four shades across the page. A pair of dots would overlap for some sizes.',
    lookup: 'In 2012-13, small holdings made up 15.3% of holdings and covered 23.4% of the area.',
    title: 'In 2018-19, 72.6% of holdings were a hectare or less but covered 31.7% of farmland',
    subtitle: 'Shares of holdings and area farmed by size in rural India, from household surveys rather than the Agriculture Census.',
    note: 'A holding covers land a household farms, whether owned or not. Landless holdings are excluded. The 2002–03 survey reports each season separately.',
    unit: '% of holdings · % of area',
    plot: holdings,
  },
  '134': {
    question: 'How does annual spending per pupil compare across school types in India?',
    decision: 'Show all levels first. Keep all four series on one scale so ₹28,693 and ₹2,863 can be compared with the ₹12,616 overall average.',
    lookup: 'In classes 11 and 12 the estimates were ₹40,601 at recognised unaided private schools and ₹7,293 at government schools.',
    title: 'Estimated spending per pupil was about ten times as high at recognised unaided private schools as at government schools',
    focus: ['all levels'],
  },
  '202': {
    question: 'How often did rural and urban households make overnight trips for health care?',
    decision: 'Separate the recall periods and put each total beside its heading. Unlike one long list or a dot plot, paired bars show the two-to-one ratio without letting totals set the scale.',
    lookup: 'Over 365 days there were 4.0 holiday trips per 100 rural households and 13.5 per 100 urban households.',
    title: 'The rural rate of overnight trips for health care was about twice the urban rate',
    subtitle: 'Overnight trips per 100 households by main purpose, India, 2025-26.',
    note: 'Rates include households that took no trips. The 365-day and 30-day counts are not comparable.',
    plot: trips,
  },
  '204': {
    question: 'Which item cost the most on a social trip?',
    decision: 'The matrix puts shopping beside transport and keeps the published total with each purpose. Separate bar panels show the scale of medical costs better but scatter the costs of a single trip.',
    lookup: 'On a holiday trip, transport cost ₹3,685 out of ₹11,723 on average.',
    title: 'Shopping accounted for nearly half of spending on overnight social trips',
    subtitle: 'Average spending per overnight trip in rupees, rural and urban India combined, 2025-26.',
    note: 'Package tours count as one item. Recreation includes religious, cultural and sporting activities. Rounded amounts may not add up to the total.',
    alternative: 'By item',
    plot: spending,
  },
}
