import { scaleLinear } from 'd3-scale'
import { line } from 'd3-shape'
import type { Chart, Format } from '~/content/types'
import type { Point } from '~/lib/data'
import { formatNumber } from '~/lib/format'
import { attr, embed, svg } from '~/lib/markup'
import { colorVar } from '~/lib/tokens'
import { WIDTH, frame, hit, xLabels, yGrid } from './axes'
import { changeColor } from './changes'
import type { Decision } from './decision'
import { renderLine, segments } from './line'
import { drawn, type SeriesData } from './model'

type Width = 'wide' | 'narrow'

/** Keep both estimates in an overlap year, each under its own definition. */
function rounds(chart: Chart, width: Width, groups: SeriesData[], ticks: number[]) {
  const w = WIDTH[width]
  const x = scaleLinear([ticks[0]!, ticks.at(-1)!], [width === 'wide' ? 134 : 94, w - 72])
  const dots = ticks[0]! > 0
  let top = 0
  const body = groups.map(({ key, label, points }) => {
    const projected = key === 'projection'
    const earlier = key === 'last-two' || key === 'ever-married'
    const peak = key === 'census' ? Math.max(...points.map(p => p.y!)) : undefined
    const start = top + 32
    const end = start + points.length * 32
    top = end + 12
    return svg`<text y="${start - 12}" font-weight="600">${label}</text>
      ${ticks.map(t => svg`<path d="M${x(t)} ${start}V${end}" stroke="${t ? 'var(--grid)' : 'var(--slate)'}"/>`)}
      ${points.map((p, i) => {
        const y = start + i * 32 + 16
        const v = p.y!
        const fill = key === 'census' ? (v === peak || v < 0 ? changeColor(v) : 'other')
          : projected ? 'paper' : earlier ? 'other' : 'year3'
        return svg`<text y="${y + 5}"${attr('font-weight', v === peak ? 600 : undefined)}>${p.label}${p.note?.includes('Nagaland') || p.note === 'Provisional' ? '*' : ''}</text>
          ${dots ? svg`<path d="M${x.range()[0]} ${y}H${x.range()[1]}" stroke="var(--grid)"/>
            <circle cx="${x(v)}" cy="${y}" r="5" fill="${earlier ? 'var(--paper)' : 'var(--s3)'}" stroke="${earlier ? 'var(--slate)' : 'none'}" stroke-width="2"/>`
          : svg`<rect x="${x(Math.min(v, 0))}" y="${y - 8}" width="${Math.abs(x(v) - x(0))}" height="16"
            fill="${colorVar(fill)}"${projected ? svg` stroke="var(--ink)" stroke-dasharray="5 3" stroke-width="2"` : null}/>`}
          <text x="${w - 2}" y="${y + 5}" text-anchor="end" font-weight="600">${p.raw.replace('-', '−')}%</text>`
      })}`
  })
  const labels = width === 'narrow' && ticks.length > 5 ? ticks.filter(Number.isInteger) : ticks
  return frame(width, top + 22, chart.title, svg`<g font-size="${width === 'wide' ? 16 : 14}" fill="var(--ink)">${body}</g>
    ${xLabels(labels.map(t => ({ x: x(t), label: `${t}%` })), top - 2)}`)
}

function inflation(chart: Chart, width: Width) {
  const w = WIDTH[width]
  const series = drawn(chart)
  const left = 44
  const right = w - 14
  const x = scaleLinear([2012, 2025 + 11 / 12], [left, right])
  const y = scaleLinear([-10, 20], [130, 34])
  const path = line<Point>().x(p => x(p.t)).y(p => y(p.y!))
  const rows = ['food', 'general', 'fuel', 'housing', 'clothing'].map((key, i) => {
    const parts = series.filter(s => s.key === key || s.key.startsWith(`${key}-`))
    const current = parts.find(s => s.key === key)!
    const last = current.points.at(-1)!
    const color = key === 'food' ? 'var(--s1)' : 'var(--ink)'
    return svg`<g transform="translate(0,${i * 148})">
      <text y="16" font-weight="600">${current.label}</text>
      <text x="${w - 2}" y="16" text-anchor="end" font-weight="600">${i ? '' : 'Dec 2025: '}${last.raw.replace('-', '−')}%</text>
      <rect x="${left}" y="${y(0)}" width="${right - left}" height="${y(-10) - y(0)}" fill="var(--band)"/>
      ${yGrid(y, [-10, 0, 10, 20], left, right, chart.format)}
      ${parts.map(s => segments(s.points).map(seg => svg`<path d="${path(seg)}" stroke="${color}" fill="none" stroke-width="2" stroke-linejoin="round"${attr('stroke-dasharray', s.key.endsWith('-2010') ? '3 2' : undefined)}/>`))}
      <circle cx="${right}" cy="${y(last.y!)}" r="3.5" fill="${color}"/>
      <g class="hits">${parts.map(s => s.points.map(p => p.y === null ? null : hit(x(p.t - 1 / 24), 34, x(2012 + 1 / 12) - left, 96,
        () => `${p.label}\n${s.label}: ${p.raw}%`, p.x)))}</g></g>`
  })
  const years = width === 'wide' ? [2012, 2014, 2016, 2018, 2020, 2022, 2024] : [2012, 2016, 2020, 2024]
  return frame(width, rows.length * 148 + 18, chart.title, svg`<g font-size="15" fill="var(--ink)">${rows}</g>
    ${xLabels(years.map(t => ({ x: x(t), label: String(t) })), rows.length * 148 - 8)}`)
}

function factories(chart: Chart, width: Width) {
  if (chart.kind !== 'line') throw new Error(chart.slug)
  const w = WIDTH[width]
  const data = drawn(chart)
  const series = chart.series.filter(s => !s.hidden).map(s => {
    const base = data.find(d => d.key === s.key)!.points[0]!
    const jobs = s.key === 'persons'
    return { ...s, label: jobs ? 'People' : 'Nominal GVA', color: jobs ? 'ink' : 's5', multiply: 1 / base.y!, format: undefined } as const
  })
  const plot = embed(renderLine({ ...chart, series, panels: undefined, format: { decimals: 2, suffix: '×' },
    y: { min: 0, max: 5, step: 1 }, refs: [{ y: 1, label: '2008-09 level', below: true }],
  }, width).html, 0, 0, w)
  // The survey reports GVA in ₹ lakh. Convert to rupees only for the levels, not for the ratios.
  const levels = series.map(({ label, key }, i) => {
    const points = data.find(s => s.key === key)!.points
    const format: Format = key === 'persons' ? { scale: 'crore', decimals: 2 } : { unit: '₹', scale: 'lakh crore', multiply: 1e5, decimals: 2 }
    return svg`<g transform="translate(0,${48 + i * 28})"><text>${label}</text>
      ${[points[0]!, points.at(-1)!].map((p, j) => {
        const v = formatNumber(p.y!, format)
        return svg`<text x="${j ? w - 2 : w * 0.58}" text-anchor="end"${attr('data-alt', v.alt)}>${v.text}</text>`
      })}</g>`
  })
  return frame(width, plot.height + 86, chart.title, svg`${plot.el}
    <g transform="translate(0,${plot.height})" font-size="${width === 'wide' ? 16 : 14}" fill="var(--ink)">
      <g text-anchor="end" font-weight="600"><text x="${w * 0.58}" y="18">2008-09</text><text x="${w - 2}" y="18">2024-25</text></g>
      <path d="M0 26H${w}" stroke="var(--rule)"/>${levels}</g>`)
}

type Gap = { period: string; a: number; b: number; group?: string; decimals?: number }

/** Differences are within a row, never across two survey designs or reporting periods. */
function gaps(chart: Chart, width: Width, headings: [string, string], rows: Gap[], unit: 'points' | 'GW' = 'points') {
  const w = WIDTH[width]
  const narrow = width === 'narrow'
  const aX = narrow ? 116 : 220
  const bX = narrow ? 208 : 390
  const left = bX + (narrow ? 12 : 28)
  const right = w - (narrow ? 48 : 78)
  const values = rows.map(r => r.a - r.b)
  const x = scaleLinear([Math.min(0, ...values), Math.max(0, ...values)], [left, right])
  const header = narrow && unit === 'GW' ? 36 : 18
  let top = header + 16
  const body = rows.map(({ period, a, b, group, decimals = 1 }) => {
    const gap = a - b
    const y = top + (group ? 48 : 17)
    top = y + 17
    const number = (v: number) => v.toFixed(decimals) + (unit === 'GW' ? '' : '%')
    return svg`${group ? svg`<text y="${y - 25}" font-weight="600" fill="var(--slate)">${group}</text>` : null}
      <text y="${y + 5}">${period}</text>
      <g text-anchor="end"><text x="${aX}" y="${y + 5}">${number(a)}</text><text x="${bX}" y="${y + 5}">${number(b)}</text>
      <text x="${w - 2}" y="${y + 5}" font-weight="600">${gap > 0 ? '+' : gap < 0 ? '−' : ''}${Math.abs(gap).toFixed(unit === 'GW' ? 1 : decimals)}</text></g>
      <path d="M${x(0)} ${y - 17}v34" stroke="var(--slate)"/>
      <rect x="${x(Math.min(0, gap))}" y="${y - 8}" width="${Math.abs(x(gap) - x(0))}" height="16" fill="${colorVar(changeColor(gap))}"/>`
  })
  return frame(width, top + 2, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    <g text-anchor="end" font-weight="600"><text x="${aX}" y="${header}">${headings[0]}</text>
      ${(narrow ? headings[1] : headings[1].replace('\n', ' ')).split('\n').reverse().map((label, i) => svg`<text x="${bX}" y="${header - i * 16}">${label}</text>`)}
      <text x="${w - 2}" y="${header}">Gap (${unit})</text></g><path d="M0 ${header + 9}H${w}" stroke="var(--rule)"/>${body}</g>`)
}

function holdings(chart: Chart, width: Width) {
  const w = WIDTH[width]
  const narrow = width === 'narrow'
  const left = narrow ? 76 : 130
  const panels = drawn(chart).map((s, i) => {
    const count = s.key === 'holdings'
    const x = scaleLinear([0, count ? 150e6 : 1.3], [left, w - (narrow ? 116 : 172)])
    return svg`<g transform="translate(0,${i * 176})">
      <text y="17" font-weight="600">${s.label}</text>
      ${s.points.map((p, j) => {
        const incomplete = p.x === '2005-06'
        const y = incomplete ? 44 : 60 + j * 40
        const v = formatNumber(p.y!, count ? { scale: 'crore', decimals: 4, intlDecimals: 3 } : { decimals: 2 })
        return svg`<text y="${y + 5}">${p.label}${incomplete ? '*' : ''}</text>
          <rect x="${left}" y="${y - 9}" width="${x(p.y!) - left}" height="18" fill="${incomplete ? 'var(--other)' : count ? 'var(--s5)' : 'var(--s8)'}"/>
          <text x="${w - 2}" y="${y + 5}" text-anchor="end"${attr('data-alt', v.alt)}>${v.text}${!count && p.note?.includes('provisional') ? ' provisional' : ''}</text>`
      })}<path d="M0 72H${w}" stroke="var(--rule)"/></g>`
  })
  return frame(width, 344, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">${panels}</g>`)
}

/** Five labelled observations per panel. Keep values below parity under the line. */
function parity(chart: Chart, width: Width) {
  const narrow = width === 'narrow'
  const panel = narrow ? WIDTH.narrow : (WIDTH.wide - 48) / 3
  const x = scaleLinear([2019, 2023], [28, panel - 28])
  const y = scaleLinear([0.95, 1.15], [174, 32])
  const path = line<Point>().x(p => x(p.t)).y(p => y(p.y!))
  const panels = drawn(chart).map(({ label, color, points }, i) => svg`
    <g transform="translate(${narrow ? 0 : i * (panel + 24)},${narrow ? i * 224 : 0})">
      <text y="16" font-weight="600">${label}</text>
      <path d="M0 ${y(1)}H${panel}" stroke="var(--slate)" stroke-dasharray="2 3"/>
      <text x="${panel}" y="${y(1) + 17}" text-anchor="end" fill="var(--slate)">Parity = 1</text>
      <path d="${path(points)}" stroke="${colorVar(color)}" fill="none" stroke-width="2"/>
      ${points.map(p => svg`<circle cx="${x(p.t)}" cy="${y(p.y!)}" r="4" fill="${colorVar(color)}"/>
        <text x="${x(p.t)}" y="${y(p.y!) + (p.y! < 1 ? 19 : -15)}" text-anchor="middle">${p.raw}</text>
        <text x="${x(p.t)}" y="201" text-anchor="middle" fill="var(--slate)">${p.label}</text>`)}
    </g>`)
  return frame(width, narrow ? 658 : 210, chart.title, svg`<g font-size="14" fill="var(--ink)">${panels}</g>`)
}

export const trends: Record<string, Decision> = {
  '016': {
    question: 'How does projected population growth compare with the fastest census decade?',
    decision: 'Bars label whole intervals. A line at the end dates can suggest single-year rates and repeats the last census point to start the projection.',
    lookup: 'Between 1911 and 1921 the population fell by 0.031% a year.',
    title: 'India’s projected annual population growth rate is about half its 1961–71 peak',
    subtitle: 'Compound annual growth between censuses and from the 2011 census to the 2026 projection.',
    plot(chart, width) {
      const [census, projection] = drawn(chart)
      return rounds(chart, width, [
        { ...census!, label: 'Census decades' },
        { ...projection!, label: 'Projection over 15 years', points: [projection!.points.at(-1)!] },
      ], [0, 0.5, 1, 1.5, 2, 2.5])
    },
  },
  '032': {
    question: 'Which prices fell even as the overall consumer price index rose?',
    decision: 'Full-width rows give the monthly series room for gaps. A shared zero line in each row and aligned December figures replace four copies of the overall trend.',
    lookup: 'Urban housing prices rose 2.86% year on year in December 2025.',
    title: 'In the year to December 2025, food and beverage prices fell 1.85% as overall prices rose 1.33%',
    subtitle: 'Change in India’s consumer prices from the same month a year earlier, 2012 to 2025.',
    note: 'Dashed lines in 2013 use the 2010 base, which includes bedding with clothing. Other months use the 2012 base. April and May 2020 are missing.',
    alternative: 'Against all items',
    plot: inflation,
  },
  '037': {
    question: 'Which sector accounted for more than half of India’s gross value added at each end of the series?',
    decision: 'Compare each sector to half the total on its own GDP base. The near match between the two majority shares is incidental.',
    lookup: 'Industry accounted for 25.87% of gross value added in 2025-26.',
    title: 'Services made up over half of India’s GVA in 2025–26, as the primary sector did in 1950–51',
    subtitle: 'Sector shares of gross value added (GVA) at current prices.',
    note: 'The primary sector includes farming, forestry, fishing and mining. The base year changed from 2011–12 to 2022–23.',
    alternative: 'Composition',
    plot(chart, width) {
      if (chart.kind !== 'area') throw new Error(chart.slug)
      return renderLine({ ...chart, kind: 'line', format: { unit: '%', decimals: 2 }, y: { min: 0, max: 65, step: 10 },
        breaks: [{ x: '2022-23', label: 'New base' }],
        callouts: [{ series: 'primary-2011-12', x: '1950-51', label: `Primary: ${drawn(chart)[0]!.points[0]!.raw}% in 1950-51` }],
      }, width)
    },
  },
  '042': {
    question: 'How much did factory value added grow relative to employment?',
    decision: 'Index each series to its own starting level. Separate scales hide relative growth, while the two endpoint totals preserve the units.',
    lookup: 'Registered factories engaged about 21 million people in 2024-25.',
    title: 'In India’s factories, nominal value added more than quadrupled and employment nearly doubled',
    subtitle: 'Gross value added at current prices and people working in registered factories, 2008–09 to 2024–25.',
    note: 'Employment includes unpaid workers and working owners. Coverage expanded in 2014–15. Some states later raised registration thresholds.',
    plot: factories,
  },
  '068': {
    question: 'How common was casual work at the start and end of the July to June surveys?',
    decision: 'Compare the first and last July to June PLFS rounds. The casual share fell 5.1 points while the regular share fell 1.1 points, so the crossover does not imply growth in regular work.',
    lookup: 'In calendar 2024 the regular share was 22.4%, compared with 20.0% for casual labour.',
    title: 'The share of India’s workers in casual labour fell from 25% in 2017–18 to 20% in 2023–24',
    period: '2017–18 to 2025',
    subtitle: 'Shares of workers of all ages in regular wage or salary jobs and casual labour, by usual status.',
    note: 'Gap = regular minus casual, in percentage points. The rest were self-employed. Calendar years overlap the July–June rounds. The sample design changed in 2025.',
    alternative: 'All work types',
    plot(chart, width) {
      const data = drawn(chart)
      const rows = [['-jul-jun', 'July to June'], ['-calendar', 'January to December'], ['', 'January to December · new sample']].flatMap(([suffix, label]) => {
        const regular = data.find(s => s.key === `regular${suffix}`)!
        const casual = data.find(s => s.key === `casual${suffix}`)!
        return regular.points.map((p, i) => ({ period: p.label, a: p.y!, b: casual.points.find(q => q.x === p.x)!.y!, group: i ? undefined : label }))
      })
      return gaps(chart, width, ['Regular', 'Casual'], rows)
    },
  },
  '103': {
    question: 'Did the number and average size of farm holdings move together?',
    decision: 'Separate bars avoid connecting an incomplete census to the later counts. The rule sets apart 2005-06 and the status attaches only to the latest average.',
    lookup: 'The average holding covered 1.15 hectares in 2010-11.',
    title: 'India’s farm holdings grew 5.9% in number but shrank in average size',
    subtitle: 'Land farmed as one unit, regardless of ownership, in the 2010–11 and 2015–16 Agriculture Censuses.',
    note: '* The 2005-06 census excluded Jharkhand. Source: Agricultural Statistics at a Glance 2024-25, Department of Agriculture and Farmers Welfare, Government of India (desagri.gov.in). Reproduced with its permission.',
    plot: holdings,
  },
  '111': {
    question: 'How did the share of births in hospitals or clinics change under the all-births definition?',
    decision: 'Separate groups on a common 0 to 100% scale give each 2005-06 estimate its own row. The original lines almost meet despite counting different births.',
    lookup: 'The earlier definition gave 40.8% in 2005-06, compared with 38.7% for all births.',
    title: 'The share of births in hospitals or clinics in India rose from 38.7% to 90.6%',
    subtitle: 'All births in the five years before each survey, from 2005–06 to 2023–24.',
    note: '* The 2023–24 estimate is provisional. The earlier measure covers only ever-married women. The 2005–06 survey used both definitions.',
    plot(chart, width) {
      const [early, all] = drawn(chart)
      return rounds(chart, width, [
        { ...early!, label: 'Last two births in the previous three years' },
        { ...all!, label: 'All births' },
      ], [0, 25, 50, 75, 100])
    },
  },
  '114': {
    question: 'Did anaemia become more common among all women aged 15 to 49?',
    decision: 'Dot rows show small differences without truncating bars. Grouping by population prevents two 2005-06 estimates from looking like a drop over time.',
    lookup: 'In 2005-06 the estimate was 56.2% for ever-married women and 55.3% for all women.',
    title: 'Anaemia among women in India rose from 53.1% in 2015–16 to 57.0% in 2019–21',
    subtitle: 'Share of women aged 15 to 49 with anaemia, measured by a finger-prick blood test.',
    note: '* Both 2005–06 estimates exclude Nagaland. The 2023–24 survey did not report anaemia.',
    plot: (chart, width) => rounds(chart, width, drawn(chart), [45, 50, 55, 60]),
  },
  '122': {
    question: 'How much of India’s health spending did government and households each cover?',
    decision: 'Government and out-of-pocket shares were within one point in both years using the new sources. Do not rank them or pool them with WHO figures that exclude capital spending.',
    lookup: 'In 2021-22 the government share exceeded the out-of-pocket share by 8.6 percentage points.',
    title: 'Government and households each paid about 43% of India’s health bill',
    period: '2017–18 to 2023–24',
    subtitle: 'Shares of total spending in 2023–24, with the gap in percentage points (government minus household out-of-pocket payments).',
    note: 'India’s financial-year accounts include capital spending. WHO uses calendar years and excludes it. Insurers and others pay the balance.',
    alternative: 'Since 2000',
    plot(chart, width) {
      const data = drawn(chart)
      const headings: Record<string, string> = { '2017-18': 'India · total spending, new household survey', '2022-23': 'New data sources', '2023': 'WHO · current spending only' }
      const rows = ['', '-who'].flatMap(suffix => {
        const govt = data.find(s => s.key === `ghe${suffix}`)!
        const household = data.find(s => s.key === `oope${suffix}`)!
        return govt.points.filter(p => !suffix || p.label === '2023').map(p => ({
          period: p.label, group: headings[p.label], decimals: suffix ? 2 : 1,
          a: p.y!, b: household.points.find(q => q.x === p.x)!.y!,
        }))
      })
      return gaps(chart, width, ['Govt', 'Households'], rows)
    },
  },
  '140': {
    question: 'How far above parity were women’s college enrolment ratios in the latest year?',
    decision: 'Read the latest indices relative to 1, not as student counts or percentage-point gaps. All three are at least 1.08, unlike the narrow crossings in earlier years.',
    lookup: 'The Scheduled Castes index reached 1.11 in 2023-24.',
    title: 'Women’s college enrolment ratio was 8% higher than men’s in India in 2023–24',
    subtitle: 'India’s gender parity index divides women’s gross enrolment ratio by men’s.',
    note: 'Each ratio divides students of all ages by the population of the same sex aged 18 to 23.',
    plot: parity,
  },
  '210': {
    question: 'When did installed solar capacity pass wind and large hydro combined?',
    decision: 'A gap at each observation shows the switch without interpolating a crossing date. A stacked area makes readers add two bands on moving baselines.',
    lookup: 'Solar led by 7.9 GW in March 2025.',
    title: 'India’s solar capacity exceeded wind and large hydro combined by 68.5 GW in November 2026',
    unit: 'GW',
    period: 'Mar 2022 to Nov 2026',
    subtitle: 'Installed capacity in gigawatts, including off-grid power, March 2022 to November 2026.',
    note: 'CEA removed plants on long outages in April 2025 and August 2026. Gaps use unrounded figures.',
    alternative: 'All sources',
    plot(chart, width) {
      const data = drawn(chart)
      const solar = data.find(s => s.key === 'solar')!
      const rows = solar.points.filter(p => p.t >= 2022).map(p => {
        const mw = (key: string) => data.find(s => s.key === key)!.points.find(q => q.x === p.x)!.y!
        return { period: p.label.slice(3), decimals: 2, a: p.y! / 1000, b: (mw('wind') + mw('large-hydro')) / 1000 }
      })
      return gaps(chart, width, ['Solar', 'Wind +\nlarge hydro'], rows, 'GW')
    },
  },
}
