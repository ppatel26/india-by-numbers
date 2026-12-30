import { budgetGroups } from '~/content/topics/defence'
import type { Chart } from '~/content/types'
import { formatNumber } from '~/lib/format'
import { attr, svg, type Markup } from '~/lib/markup'
import { colorVar, textOn } from '~/lib/tokens'
import { FONT, WIDTH, frame, tipAttr } from './axes'
import type { Decision } from './decision'
import { wrapLines } from './line'
import { drawn } from './model'
import { treemapData } from './treemap'

type Width = 'wide' | 'narrow'
type Part = { label: string; value: number }
const sum = (parts: Part[]) => parts.reduce((n, p) => n + p.value, 0)
const descending = (a: Part, b: Part) => b.value - a.value
const percent = (value: number, decimals = 2) => formatNumber(value, { unit: '%', decimals }).text
const count = (value: number) => formatNumber(value, { scale: 'none', decimals: 0 }).text

function plot(chart: Chart, width: Width, height: number, body: Markup) {
  return frame(width, height, chart.title, svg`<g font-size="${width === 'wide' ? 16 : 14}" fill="var(--ink)">${body}</g>`)
}

/** A common 100% scale. A notch marks half when the question is about a majority. */
function split(w: number, first: number, total: number, half = false, remainder = 'var(--other)') {
  const end = w * first / total
  return svg`<rect width="${end}" height="18" fill="var(--year3)"/>
    <rect x="${end}" width="${w - end}" height="18" fill="${remainder}"/>
    ${half && svg`<path d="M${w / 2} -3v24" stroke="var(--paper)" stroke-width="4"/>
      <path d="M${w / 2} -3v24" stroke="var(--ink)" stroke-width="2"/>`}`
}

function overview(w: number, first: Part, rest: Part, weights = false, remainder?: string) {
  const total = first.value + rest.value
  return svg`${[first, rest].map(({ label, value }, i) => svg`
    <g text-anchor="${i ? 'end' : 'start'}" font-weight="${i ? 400 : 600}">
      <text x="${i * w}" y="17">${label}</text>
      <text x="${i * w}" y="39" font-family="${FONT.mono}">${weights ? percent(value) : `${count(value)} (${percent(100 * value / total, 1)})`}</text>
    </g>`)}
    <g transform="translate(0 50)">${split(w, first.value, total, false, remainder)}</g>`
}

/** Keep the same scale when two groups move from side by side to one above the other. */
function ranking(chart: Chart, w: number, parts: Part[], max: number, focus: Part[], groupColor?: string) {
  const compact = w < WIDTH.wide
  const left = w === WIDTH.half ? 174 : compact ? 156 : 306
  const span = w - left - (w === WIDTH.narrow ? 62 : 76)
  let height = 0
  const rows = parts.map(part => {
    const lines = wrapLines(part.label, compact ? 20 : 36, Infinity)
    const step = w === WIDTH.half ? 42 : Math.max(compact ? 28 : 32, 17 * lines.length + 8)
    const y = height + step / 2
    height += step
    const active = focus.includes(part)
    const fill = groupColor ?? (active ? 'var(--year3)' : 'var(--other)')
    const length = span * part.value / max
    const shown = formatNumber(part.value, chart.format)
    const tip = () => `${part.label}: ${formatNumber(part.value, chart.format).text}`
    const band = groupColor && active && svg`<rect y="${height - step}" width="${w}" height="${step}" fill="var(--band)"/>`
    return svg`<g class="row" font-weight="${active ? 600 : 400}"${tipAttr(tip)}>${band}
      ${lines.map((line, i) => svg`<text y="${y + 5 + 17 * i - (lines.length - 1) * 8.5}">${line}</text>`)}
      <rect x="${left}" y="${y - 6}" width="${length}" height="12" fill="${fill}"/>
      <text x="${left + length + 8}" y="${y + 5}" font-family="${FONT.mono}"${attr('data-alt', shown.alt)}>${shown.text}</text>
    </g>`
  })
  return { rows, height }
}

/** Compare the leading pair with the remainder, then show each leaf once. */
function largestTwo(chart: Chart, width: Width, social = false) {
  if (chart.kind !== 'treemap') throw new Error(chart.slug)
  const { parts, tops, published } = treemapData(chart)
  const w = WIDTH[width]
  const weights = chart.format?.unit === '%'
  const total = published!.y!
  // Show the full distribution on a short card by keeping “Other fields” together.
  const ranked = social && chart.parent ? tops.map(p => ({ ...p, group: false })).sort(descending) : parts.sort(descending)
  const pair = ranked.slice(0, 2)
  const leading = sum(pair)
  const summary = overview(w, { label: weights ? 'Two largest divisions' : 'Two largest fields', value: leading },
    { label: weights ? 'Other ten divisions' : 'Remaining fields', value: total - leading }, weights)
  const max = ranked[0]!.value
  const main = ranking(chart, w, ranked.filter(p => !p.group), max, pair)
  const other = ranked.filter(p => p.group)
  const breakdown = ranking(chart, w, other.filter(p => p.value > 0), max, [])
  const zeros = other.filter(p => p.value === 0).map(p => p.label)
  const lines = wrapLines(`No applications: ${zeros.join(', ')}.`, width === 'wide' ? 116 : 48, Infinity)
  const all = formatNumber(total, chart.format)
  const end = 108 + main.height
  return plot(chart, width, other.length ? end + 54 + breakdown.height + lines.length * 19 : end, svg`
    ${summary}
    <g font-weight="600">
      <text y="96">${weights ? 'Basket weight' : 'Applications across all fields'}</text>
      <text x="${w - 1}" y="96" text-anchor="end" font-family="${FONT.mono}"${attr('data-alt', all.alt)}>${all.text}</text>
    </g>
    <path d="M0 104H${w}" stroke="var(--rule)"/>
    <g transform="translate(0 108)">${main.rows}</g>
    ${other.length > 0 && svg`<g transform="translate(0 ${end})">
      <g font-weight="600">
        <text y="26">Breakdown of “Other fields”</text>
        <text x="${w - 1}" y="26" text-anchor="end" font-family="${FONT.mono}">${count(sum(other))}</text>
      </g>
      <path d="M0 34H${w}" stroke="var(--rule)"/>
      <g transform="translate(0 38)">${breakdown.rows}</g>
      ${lines.map((line, i) => svg`<text y="${66 + breakdown.height + 19 * i}" fill="var(--slate)">${line}</text>`)}
    </g>`}`)
}

function ruralSpending(chart: Chart, width: Width) {
  if (chart.kind !== 'treemap') throw new Error(chart.slug)
  const { parts, tops } = treemapData(chart)
  const max = Math.max(...parts.map(p => p.value))
  const milk = parts.find(p => p.key === 'milk and milk products')!
  milk.label = 'Milk and milk products'
  parts.find(p => p.key === 'conveyance')!.label = 'Transport'
  parts.find(p => p.key === 'pan, tobacco and intoxicants')!.label = 'Paan, tobacco and intoxicants'
  const focus = [milk, parts.find(p => p.key === 'cereal')!]
  const narrow = width === 'narrow'
  const w = narrow ? WIDTH.narrow : WIDTH.half
  let height = 0
  const panels = tops.map((group, i) => {
    const color = colorVar(chart.colors![group.key]!)
    const { rows, height: h } = ranking(chart, w, group.parts.sort(descending), max, focus, color)
    const y = narrow && i ? height + 20 : 0
    height = Math.max(height, y + 30 + h)
    return svg`<g transform="translate(${narrow ? 0 : i * (w + 24)} ${y})">
      <g font-weight="600"><text y="18">${group.label}</text>
        <text x="${w - 1}" y="18" text-anchor="end" font-family="${FONT.mono}">${percent(group.value)}</text></g>
      <path d="M0 26H${w}" stroke="var(--rule)"/>
      <g transform="translate(0 30)">${rows}</g>
    </g>`
  })
  return plot(chart, width, height, svg`${panels}`)
}

function applicants(chart: Chart, width: Width) {
  const series = drawn(chart)
  const education = series.find(s => s.key === 'educational institution')!
  const others = series.filter(s => s !== education)
  const w = WIDTH[width]
  const rows = education.points.filter(p => p.x !== '2020-21').map((p, i) => {
    const rest = others.reduce((n, s) => n + s.points.find(q => q.x === p.x)!.y!, 0)
    const total = p.y! + rest
    const label = (n: number) => `${count(n)} (${percent(100 * n / total, 1)})`
    const tip = () => `${p.label}\n${education.label}: ${count(p.y!)}\nOther applicants: ${count(rest)}\nTotal: ${count(total)}`
    return svg`<g transform="translate(0 ${30 + i * 64})" font-weight="${p.y! > rest ? 600 : 400}"${tipAttr(tip)}>
      <text y="18" font-family="${FONT.mono}">${label(p.y!)}</text>
      <text x="${w / 2}" y="18" text-anchor="middle">${p.label}</text>
      <text x="${w - 1}" y="18" text-anchor="end" font-family="${FONT.mono}">${label(rest)}</text>
      <g transform="translate(0 27)">${split(w, p.y!, total, true)}</g>
    </g>`
  })
  return plot(chart, width, 40 + rows.length * 64, svg`
    <g font-weight="600"><text y="18" fill="var(--year3)">${education.label}</text>
      <text x="${w}" y="18" text-anchor="end">All other applicants</text></g>
    ${rows}<text x="${w / 2}" y="${33 + rows.length * 64}" text-anchor="middle">50%</text>`)
}

function seats(chart: Chart, width: Width) {
  const series = drawn(chart)
  const women = series.find(s => s.key === 'women')!.points
  const states = series.find(s => s.key === 'seats')!.points.sort((a, b) => b.y! - a.y!)
  const narrow = width === 'narrow'
  const w = WIDTH[width]
  const left = narrow ? 0 : 332
  const figures = narrow ? w - 1 : left - 18
  const pitch = (w - left) / states[0]!.y!
  let height = 32
  const rows = states.map(p => {
    const geo = p.row.geography!
    const held = women.find(q => q.row.geography === geo)!.y!
    const focus = geo === 'west-bengal' || geo === 'uttar-pradesh'
    const lines = wrapLines(p.x, narrow ? 34 : 27, Infinity)
    const h = (narrow ? 40 : 27) + (lines.length - 1) * 17
    const y = height + (narrow ? 15 : h / 2 + 5)
    height += h
    const tip = () => `${p.x}\nWomen MPs: ${held} of ${p.y} seats`
    return svg`<g class="row" data-geo="${geo}" font-weight="${focus ? 600 : 400}"${tipAttr(tip)}>
      ${focus && svg`<rect y="${height - h}" width="${w}" height="${h}" fill="var(--band)"/>`}
      <a href="/states/${geo}/" aria-label="${p.x}: ${held} women MPs of ${p.y}">
        ${lines.map((line, i) => svg`<text class="name" y="${y + 17 * i - (narrow ? 0 : (lines.length - 1) * 8.5)}">${line}</text>`)}
      </a>
      <text x="${figures}" y="${y}" text-anchor="end" font-family="${FONT.mono}">${held} of ${p.y}</text>
      ${Array.from({ length: p.y! }, (_, i) => svg`<rect x="${left + pitch * i}" y="${narrow ? height - 19 : y - 11}"
        width="${pitch - 1}" height="${narrow ? 10 : 13}" fill="${i < held ? 'var(--s3)' : 'var(--other)'}"/>`)}
    </g>`
  })
  return plot(chart, width, height, svg`
    <g font-weight="600"><text y="17">State or union territory</text>
      <text x="${narrow ? figures : left}" y="17" text-anchor="${narrow ? 'end' : 'start'}"><tspan fill="var(--s3)">Women MPs</tspan> of total seats</text></g>
    <path d="M0 26H${w}" stroke="var(--rule)"/>${rows}`)
}

function prisonDeaths(chart: Chart, width: Width) {
  if (chart.kind !== 'bars') throw new Error(chart.slug)
  const causes = drawn(chart)[0]!.points.map(p => ({ key: p.x, label: chart.labels![p.x]!, value: p.y! }))
  const illness = causes.find(p => p.key === 'illness')!
  const rest = causes.filter(p => p !== illness).sort(descending)
  const w = WIDTH[width]
  const remainder = 'var(--s8)'
  const summary = overview(w, illness, { label: 'All other deaths', value: sum(rest) }, false, remainder)
  const { rows, height } = ranking(chart, w, rest, rest[0]!.value, [], remainder)
  return plot(chart, width, 108 + height, svg`${summary}
    <text y="96" font-weight="600">Breakdown of the other ${count(sum(rest))} deaths</text>
    <path d="M0 104H${w}" stroke="var(--rule)"/>
    <g transform="translate(0 108)">${rows}</g>`)
}

function budget(chart: Chart, width: Width) {
  if (chart.kind !== 'bars') throw new Error(chart.slug)
  const heads = drawn(chart)[0]!.points
  const w = WIDTH[width]
  const scale = (w - 82) / 50
  const rows = budgetGroups.map(({ color, keys }, i) => {
    const parts = keys.map(key => ({ label: chart.labels![key]!, value: heads.find(p => p.x === key)!.y! }))
    let start = 0
    return svg`<g transform="translate(0 ${i * 86})">
      ${parts.map(({ label, value }, j) => {
        const x = start * scale
        const length = value * scale
        start += value
        const lines = wrapLines(label, width === 'narrow' && keys.length > 1 ? 17 : 40, Infinity)
        return svg`<g${tipAttr(() => `${label}: ${percent(value)}`)}>
          ${lines.map((line, k) => svg`<text x="${x}" y="${34 - 17 * (lines.length - k - 1)}">${line}</text>`)}
          <rect x="${x}" y="42" width="${length}" height="28" fill="${colorVar(color)}" fill-opacity="${j ? 0.4 : 1}"/>
          ${keys.length > 1 && svg`<text x="${x + length / 2}" y="61" text-anchor="middle" font-family="${FONT.mono}"
            fill="${j ? 'var(--ink)' : textOn(color)}">${percent(value)}</text>`}
        </g>`
      })}
      <text x="${w - 1}" y="61" text-anchor="end" font-family="${FONT.mono}" font-weight="600">${percent(sum(parts))}</text>
    </g>`
  })
  return plot(chart, width, 86 * budgetGroups.length, svg`
    <text x="${w - 1}" y="34" font-weight="600" text-anchor="end">Total</text>${rows}`)
}

export const shares: Record<string, Decision> = {
  '030': {
    question: 'Do the two largest spending divisions outweigh the other ten in India’s CPI?',
    decision: 'The strip compares their combined weight with the rest. Ranked bars label even the smallest division, which has little room in the treemap.',
    lookup: 'Recreation and culture carries 1.52% of the basket.',
    title: 'Food, beverages, housing, water and fuels make up 54.41% of India’s CPI basket',
    subtitle: 'Spending weights in the rural and urban Consumer Price Index combined, base 2024=100.',
    alternative: 'Treemap', plot: largestTwo,
  },
  '078': {
    question: 'How much of total rural spending went to milk products and how much to cereals?',
    decision: 'Two lists preserve totals and compare milk (8.44%) with cereals (4.97%) on one scale. Restore intoxicants in the 3.84% label and explain which group includes purchased meals.',
    lookup: 'Conveyance accounted for 7.59% of total spending.',
    title: 'Rural households spent more on milk and milk products than on cereals',
    subtitle: 'Share of total monthly spending per person in rural India, 2023-24.',
    note: 'The 9.84% for beverages and processed food includes purchased meals. Spending excludes the imputed value of free welfare items.',
    alternative: 'Treemap', plot: ruralSpending,
  },
  '148': {
    question: 'When did educational institutions file more patent applications than all other Indian applicants combined?',
    decision: 'A halfway mark shows when the share crossed 50%. Five panels or pairs of counts would make readers calculate the share each year.',
    lookup: 'In FY 2022-23, educational institutions filed 19,155 applications, or 44.2%.',
    title: 'Educational institutions filed 55.2% of residents’ patent applications in 2024–25',
    period: '2021–22 to 2024–25',
    unit: 'applications and %',
    subtitle: 'Filings by Indian residents by fee category, FY 2021–22 to 2024–25.',
    note: 'Educational institutions gained a separate fee category in September 2021.',
    alternative: 'By applicant', plot: applicants,
  },
  '152': {
    question: 'What share of patent applications came from the two largest fields of invention?',
    decision: 'The strip compares the two leaders together with the rest. Unlike the treemap, the ranked bars name every small field and distinguish reported zeros.',
    lookup: 'Biotechnology accounted for 4,263 of the 12,114 applications in “Other fields”.',
    title: 'Patent filings in India by field, including the breakdown of “Other fields”',
    subtitle: 'Two fields accounted for 43.8% of filings in FY 2024–25: computer science and electronics, and mechanical engineering.',
    note: '',
    alternative: 'Treemap', plot: largestTwo,
  },
  '160': {
    question: 'How many Lok Sabha seats did women win in each state and union territory?',
    decision: 'Keep one block per seat to show delegation sizes. Use election returns, not December membership: the counts match ECI Table 41.1, including Kerala’s zero before the Wayanad by-election.',
    lookup: 'Women won 6 of Madhya Pradesh’s 29 seats.',
    title: 'West Bengal elected more women to the Lok Sabha than Uttar Pradesh despite having fewer seats',
    subtitle: 'Women won 74 of 543 seats (13.63%) in the 2024 general election.',
    note: 'The total includes Surat, won unopposed. It excludes later changes from by-elections.',
    plot: seats,
  },
  '179': {
    question: 'How many prison deaths did illness account for, and what did prisons report for the rest?',
    decision: 'The strip shows illness as a share of all deaths. A separate scale for the remaining causes keeps the smallest counts visible, unlike a single set of bars.',
    lookup: 'Prisons recorded 12 accidental deaths and 8 murders by other inmates.',
    title: 'Illness accounted for 84.6% of deaths in India’s prisons',
    subtitle: 'Prisons reported 1,953 deaths of inmates in 2024, including 57 with no known cause.',
    note: 'NCRB counts deaths in police custody separately.',
    alternative: 'All causes', plot: prisonDeaths,
  },
  '185': {
    question: 'How much of the defence budget goes to pay and pensions compared with capital spending, upkeep and operations?',
    decision: 'Keep the ministry’s budget estimate separate from the RBI series. Blue groups pay with pensions (48.24%). Magenta groups capital with upkeep and operations (48.12%). Economic Affairs spending under Demand 30 is outside this allocation.',
    lookup: 'Civil organisations account for 3.64% of the allocation.',
    title: 'Defence pay and pensions nearly match capital spending, upkeep and operations',
    subtitle: 'Shares of India’s Ministry of Defence budget estimate for 2026–27.',
    alternative: 'By head', plot: budget,
  },
}
