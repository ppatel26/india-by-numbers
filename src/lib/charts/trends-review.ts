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
        return svg`<text y="${y + 5}"${attr('font-weight', v === peak ? 600 : undefined)}>${p.label}${p.note?.includes('Nagaland') ? '*' : ''}</text>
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
    markers: [{ x: '2014-15', label: 'Wider coverage' }],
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

type Gap = { period: string; a: number; b: number; group?: string; decimals?: number; self?: number }

/** Differences are within a row, never across two survey designs or reporting periods. */
function gaps(chart: Chart, width: Width, headings: [string, string], rows: Gap[], unit: 'points' | 'GW' = 'points') {
  const w = WIDTH[width]
  const narrow = width === 'narrow'
  const employment = rows[0]?.self !== undefined
  const selfX = narrow ? 110 : 210
  const aX = employment ? (narrow ? 171 : 340) : narrow ? 116 : 220
  const bX = employment ? (narrow ? 226 : 470) : narrow ? 208 : 390
  const left = bX + (narrow ? 12 : 28)
  const right = w - (narrow ? unit === 'GW' ? 56 : 48 : 78)
  const values = rows.map(r => r.a - r.b)
  const x = scaleLinear([Math.min(0, ...values), Math.max(0, ...values)], [left, right])
  const header = narrow && (unit === 'GW' || employment) ? 36 : 18
  let top = header + 16
  const body = rows.map(({ period, a, b, group, decimals = 1, self }) => {
    const gap = a - b
    const y = top + (group ? 48 : 17)
    top = y + 17
    const number = (v: number) => v.toFixed(decimals) + (unit === 'GW' ? '' : '%')
    return svg`${group ? svg`<text y="${y - 25}" font-weight="600" fill="var(--slate)">${group}</text>` : null}
      <text y="${y + 5}">${period}</text>
      ${self !== undefined && svg`<text x="${selfX}" y="${y + 5}" text-anchor="end" font-weight="600">${number(self)}</text>`}
      <g text-anchor="end"><text x="${aX}" y="${y + 5}">${number(a)}</text><text x="${bX}" y="${y + 5}">${number(b)}</text>
      <text x="${w - 2}" y="${y + 5}" font-weight="600">${gap > 0 ? '+' : gap < 0 ? '−' : ''}${Math.abs(gap).toFixed(decimals)}</text></g>
      <path d="M${x(0)} ${y - 17}v34" stroke="var(--slate)"/>
      <rect x="${x(Math.min(0, gap))}" y="${y - 8}" width="${Math.abs(x(gap) - x(0))}" height="16" fill="${colorVar(changeColor(gap))}"/>`
  })
  return frame(width, top + 2, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
    <g text-anchor="end" font-weight="600"><text x="${aX}" y="${header}">${headings[0]}</text>
      ${employment && (narrow ? svg`<text x="${selfX}" y="18">Self-</text><text x="${selfX}" y="36">employed</text>` : svg`<text x="${selfX}" y="18">Self-employed</text>`)}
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
  const groups = drawn(chart).sort((a, b) => Number(b.key === 'st') - Number(a.key === 'st'))
  const panels = groups.map(({ key, label, points }, i) => {
    const focus = key === 'st'
    const stroke = colorVar(focus ? 'year3' : key === 'all' ? 'ink' : 'slate')
    return svg`
    <g transform="translate(${narrow ? 0 : i * (panel + 24)},${narrow ? i * 224 : 0})">
      <text y="16" font-weight="600" fill="${stroke}">${label}</text>
      <path d="M0 ${y(1)}H${panel}" stroke="var(--slate)" stroke-dasharray="2 3"/>
      <text x="${panel}" y="${y(1) + 17}" text-anchor="end" fill="var(--slate)">Parity = 1</text>
      <path d="${path(points)}" stroke="${stroke}" fill="none" stroke-width="${focus ? 3.5 : 2}"/>
      ${points.map(p => svg`<circle cx="${x(p.t)}" cy="${y(p.y!)}" r="${focus ? 5 : 4}" fill="${stroke}"/>
        <text x="${x(p.t)}" y="${y(p.y!) + (p.y! < 1 ? 19 : -15)}" text-anchor="middle" font-weight="${focus ? 600 : 400}">${p.raw}</text>
        <text x="${x(p.t)}" y="201" text-anchor="middle" fill="var(--slate)">${p.label}</text>`)}
    </g>`
  })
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
    question: 'When did services first account for more than half of India’s gross value added?',
    decision: 'Compare each sector to half the total on its own GDP base. The near match between the two majority shares is incidental.',
    lookup: 'Industry accounted for 25.87% of gross value added in 2025-26.',
    title: 'Services first accounted for more than half of India’s GVA in 2012–13',
    subtitle: 'Sector shares of gross value added (GVA) at current prices.',
    note: 'The primary sector includes farming, forestry, fishing and mining. Industry includes manufacturing, utilities and construction. Figures from 2022–23 use the 2022–23 base instead of 2011–12.',
    alternative: 'Composition',
    plot(chart, width) {
      if (chart.kind !== 'area') throw new Error(chart.slug)
      return renderLine({ ...chart, kind: 'line', format: { unit: '%', decimals: 2 }, y: { min: 0, max: 65, step: 10 },
        breaks: [{ x: '2022-23', label: 'New base' }],
        refs: [{ y: 50, label: '' }],
        callouts: [{ series: 'tertiary-2011-12', x: '2012-13', label: '2012–13: 50.03%' },
          { series: 'primary-2011-12', x: '1950-51', label: `Primary: ${drawn(chart)[0]!.points[0]!.raw}%` }],
      }, width)
    },
  },
  '042': {
    question: 'How much did factory value added grow relative to employment?',
    decision: 'Index each series to its own starting level. Separate scales hide relative growth, while the two endpoint totals preserve the units.',
    lookup: 'Registered factories engaged about 21 million people in 2024-25.',
    title: 'In India’s factories, nominal value added grew faster than employment',
    unit: 'multiples of 2008–09 · people · ₹',
    subtitle: 'Gross value added at current prices and people working in registered factories, 2008–09 to 2024–25.',
    note: 'Employment includes unpaid workers and working owners. Coverage expanded in 2014–15. Some states later raised registration thresholds.',
    plot: factories,
  },
  '068': {
    question: 'Which type of work gained share between the first and last July–June PLFS rounds?',
    decision: 'Print self-employment alongside regular and casual work. Its share rose 6.2 points while the others fell 1.1 and 5.1 points. The signed gap shows why the crossover is not evidence of growth in regular jobs.',
    lookup: 'In calendar 2024 the regular share was 22.4%, compared with 20.0% for casual labour.',
    title: 'Self-employment rose from 52.2% to 58.4% of India’s workers between 2017–18 and 2023–24',
    subtitle: 'Shares of workers of all ages by usual status, including unpaid family helpers in self-employment.',
    note: 'Gap: regular wage or salary share minus casual labour share, in percentage points. From 2004–05, secondary work required at least 30 days a year. The 2022–24 calendar estimates overlap July–June rounds.',
    alternative: 'Trends',
    plot(chart, width) {
      const data = drawn(chart)
      const rows = [['-nss-early', 'NSS · July to June'], ['-nss', 'NSS · 30-day rule'], ['-jul-jun', 'PLFS · July to June'], ['-calendar', 'PLFS · January to December'], ['', 'PLFS · January to December · new sample']].flatMap(([suffix, label]) => {
        const regular = data.find(s => s.key === `regular${suffix}`)!
        const casual = data.find(s => s.key === `casual${suffix}`)!
        const self = data.find(s => s.key === `self-employed${suffix}`)!
        return regular.points.map((p, i) => ({ period: p.label, a: p.y!, b: casual.points.find(q => q.x === p.x)!.y!, self: self.points.find(q => q.x === p.x)!.y!, group: i ? undefined : label }))
      })
      return gaps(chart, width, ['Regular', 'Casual'], rows)
    },
  },
  '103': {
    question: 'Did the number and average size of farm holdings move together?',
    decision: 'Separate bars isolate 2005–06. Compare 138.348 million with 146.454 million holdings and mark only the 2015–16 mean provisional. These are historical figures: the ministry announced 2021–22 results on 9 December 2026.',
    lookup: 'The average holding covered 1.15 hectares in 2010-11.',
    title: 'From 2010–11 to 2015–16, India’s farm holdings grew 5.9% in number but shrank in average size',
    subtitle: 'The Agriculture Census counts land farmed as one unit, regardless of ownership. The panels use different scales.',
    note: '* The 2005-06 census excluded Jharkhand. Source: Agricultural Statistics at a Glance 2024-25, Department of Agriculture and Farmers Welfare, Government of India (desagri.gov.in). Reproduced with its permission.',
    plot: holdings,
  },
  '111': {
    question: 'How did the share of births in hospitals or clinics change under the all-births definition?',
    decision: 'Separate groups on a common 0 to 100% scale give each 2005-06 estimate its own row. The original lines almost meet despite counting different births.',
    lookup: 'The earlier definition gave 40.8% in 2005-06, compared with 38.7% for all births.',
    title: 'The share of births in hospitals or clinics in India rose from 38.7% to 90.6%',
    subtitle: 'All births in the five years before each survey, from 2005–06 to 2023–24.',
    note: 'The earlier measure covers only ever-married women. The 2005–06 survey used both definitions.',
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
    title: 'Government and households each paid about 43% of India’s health bill in 2023–24',
    period: 'NHA: FY 2017–18 to 2023–24, WHO: 2023',
    unit: '% of total (NHA) or current (WHO) health spending',
    subtitle: 'India’s National Health Accounts (NHA) include capital spending, while WHO estimates exclude it.',
    note: 'Gap: government share minus household out-of-pocket share, in percentage points. WHO uses domestic government spending and calendar years. Insurers and others pay the balance.',
    alternative: 'Since 2000',
    plot(chart, width) {
      const data = drawn(chart)
      const headings: Record<string, string> = { '2017-18': 'NHA · total spending, new household survey', '2022-23': 'NHA · total spending, new sources', '2023': 'WHO · current spending, domestic government' }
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
  '138': {
    question: 'When did women’s higher education enrolment ratio first exceed men’s, and how large was the lead?',
    decision: 'Keep all three paths. Label the crossover (24.6 versus 24.5) and the later near-tie (28.5 versus 28.3): the lines almost coincide in both years. Gap bars alone would lose the levels.',
    lookup: 'Women still led by 0.2 percentage points in 2021–22.',
    title: 'Women’s higher education enrolment ratio exceeded men’s by 2.3 percentage points in 2023–24',
    subtitle: 'India’s gross enrolment ratios count students of any age per 100 people aged 18 to 23 of the same sex.',
    plot(chart, width) {
      if (chart.kind !== 'line') throw new Error(chart.slug)
      return renderLine({ ...chart, y: { min: 18, max: 33 }, markers: [], callouts: [
        { series: 'women', x: '2017-18', label: '2017–18: women ahead by 0.1 point' },
        { series: 'women', x: '2021-22', label: '2021–22: women ahead by 0.2 points' },
      ] }, width)
    },
  },
  '140': {
    question: 'Which group fell below parity in 2021–22 and then crossed back above it?',
    decision: 'Put Scheduled Tribes first with a heavier line. Identical scales and a parity guide in each panel show the reversal from 1.02 to 0.98 to 1.03 without hiding the other groups’ tie at 1.01.',
    lookup: 'Scheduled Castes had an index of 1.01 in 2021–22 and 1.11 in 2023–24.',
    title: 'Among Scheduled Tribes, women’s enrolment ratio overtook men’s again in 2022–23',
    subtitle: 'India’s gender parity index divides women’s gross enrolment ratio in higher education by men’s.',
    note: 'Each ratio divides students of all ages by the population of the same sex aged 18 to 23.',
    plot: parity,
  },
  '210': {
    question: 'When did installed solar capacity pass wind and large hydro combined?',
    decision: 'Add the CEA monthly report checks around the switch (−0.76 to +2.73 GW). Keep signed gaps and both levels instead of asking readers to add two bands on moving baselines.',
    lookup: 'Solar led by 7.88 GW in March 2025 and 68.45 GW in November 2026.',
    title: 'India’s solar capacity overtook wind and large hydro combined in December 2024',
    unit: 'GW',
    period: 'Mar 2022 to Nov 2026',
    subtitle: 'Installed capacity in gigawatts, including off-grid power. The gap is solar minus wind and large hydro.',
    note: 'Gaps use unrounded figures. CEA’s November and December reports supplement the March readings for 2024. The method breaks apply to the full history. CEA excluded plants on long outages only for other fuels.',
    alternative: 'All sources',
    plot(chart, width) {
      const data = drawn(chart)
      const solar = data.find(s => s.key === 'solar')!
      const rows = solar.points.filter(p => p.t >= 2022).flatMap(p => {
        const mw = (key: string) => data.find(s => s.key === key)!.points.find(q => q.x === p.x)!.y!
        const row = { period: p.label.slice(3), decimals: 2, a: p.y! / 1000, b: (mw('wind') + mw('large-hydro')) / 1000 }
        // Page 1, All India and RES breakdown, CEA Installed Capacity reports.
        // Monthly crossover checks supplement the March snapshots in the table.
        if (p.x !== '2024-03-31') return [row]
        return [row,
          { period: 'Nov 2024', decimals: 2, a: 94167.83 / 1000, b: (47959.13 + 46968.17) / 1000 },
          { period: 'Dec 2024', decimals: 2, a: 97864.72 / 1000, b: (48163.16 + 46968.17) / 1000 },
        ]
      })
      return gaps(chart, width, ['Solar', 'Wind +\nlarge hydro'], rows, 'GW')
    },
  },
}
