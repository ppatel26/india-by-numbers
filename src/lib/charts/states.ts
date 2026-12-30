/** One value per state and UT: ranked bars with an India line, and the tile map. */
import { scaleLinear } from 'd3-scale'
import { both, compactNumber, decimalsOf, fmt } from '~/lib/format'
import { GRID, type Place } from '~/lib/geography'
import { attr, svg, type Markup } from '~/lib/markup'
import { colorVar, div, seq, textOn, type Token } from '~/lib/tokens'
import { WIDTH, frame, tipAttr, type Width } from './axes'
import { nameColumn, rowName } from './dots'
import { gapDecimals, gapFormat, ranked, show, statesOf, type Of, type StateData } from './model'
import { flagged, rse, warningKey } from './survey'

const href = (p: Place) => `/states/${p.slug}/`

// These findings open on the map. Keep the same emphasis in the ranked view,
// without changing the colour scale or the selected-state outline.
const mapFocus: Record<string, readonly string[]> = {
  'population-growth-by-state': ['nagaland'],
  'claude-use-by-state': ['maharashtra', 'karnataka', 'tamil-nadu', 'delhi'],
  'clean-cooking-fuel-by-state': ['jharkhand'],
  'human-trafficking-by-state': ['telangana', 'maharashtra'],
  'missing-children-traced-by-state': ['odisha', 'punjab'],
  'overnight-trip-households-by-state': ['rajasthan', 'tamil-nadu'],
}

const census2011 = (chart: Of<'states'>) => ['population-growth-by-state', 'urban-share-by-state'].includes(chart.slug)

/** "1.20 points above India (6.09%)" */
function gapText(chart: Of<'states'>, data: StateData, y: number): string {
  const india = data.india
  if (!india || india.y === null || chart.total) return ''
  const d = gapDecimals(data)
  const gap = +(y - india.y).toFixed(d)
  if (gap === 0) return `Same as India (${show(chart, india).text})`
  const unit = chart.format?.unit === '%' ? 'points' : ''
  return `${fmt(Math.abs(gap), gapFormat(chart.format, d))}${unit ? ` ${unit}` : ''} ${gap > 0 ? 'above' : 'below'} India (${show(chart, india).text})`
}

export function stateTip(chart: Of<'states'>, data: StateData, p: Place): string {
  const pt = data.values.find((v) => v.place.slug === p.slug)?.pt
  if (!pt || pt.y === null) {
    if (census2011(chart) && chart.missing?.[p.slug]) return `${p.name}: ${chart.missing[p.slug]}`
    return `${p.name}: No data${chart.missing?.[p.slug] ? `. ${chart.missing[p.slug]}` : ''}`
  }
  const ci = pt.interval ? `95% interval ${fmt(pt.interval[0], chart.format)} to ${fmt(pt.interval[1], chart.format)}` : ''
  const precision = rse(pt) ? `Relative standard error: ${rse(pt)}%` : flagged(chart, pt) && !pt.row.estimate_basis ? warningKey(chart) : ''
  const value = fmt(pt.y, { ...chart.format, decimals: undefined, scale: 'none' }, pt.raw)
  const gap = pt.row.estimate_basis === data.india?.row.estimate_basis ? gapText(chart, data, pt.y) : ''
  return [`${p.name}: ${value}${pt.note ? ` (${pt.note})` : ''}`, ci, precision, gap].filter(Boolean).join('\n')
}

export function renderRanked(chart: Of<'states'>, width: Width): Markup {
  const data = statesOf(chart)
  const narrow = width === 'narrow'
  const W = WIDTH[width]
  // States with no value go in one line under the bars, not in a stack of empty rows.
  const rows = ranked(data).filter((r) => r.pt?.y != null)
  const missing = ranked(data).filter((r) => r.pt?.y == null).map((r) => rowName(r.place.slug))
  const shortName = (p: Place) => (narrow && p.name.length > 16 ? p.short.replace('-', '') : rowName(p.slug))
  const names = rows.map(r => shortName(r.place) + (flagged(chart, r.pt!) ? '*' : ''))
  const rowH = 20
  // Room at the right for the longest value label ("₹6.46 lakh"), past the longest bar.
  const longest = Math.max(...rows.map((r) => {
    const v = show(chart, r.pt!)
    return Math.max(v.text.length, v.alt?.length ?? 0)
  }))
  const key = warningKey(chart)
  const intervals = !!chart.data.interval
  const m = { top: key ? 52 : 30, right: intervals ? 108 : Math.max(56, longest * 7.4 + 10), bottom: 8, left: nameColumn(names, narrow) }
  // The no-data line wraps at the plot width.
  const perLine = Math.floor((W - 8) / 7)
  const missLines = census2011(chart) ? data.values.flatMap(({ place, pt }) =>
    pt?.y == null ? [`${place.name}: ${chart.missing?.[place.slug]}`] : []) : []
  for (const word of missing.length && !census2011(chart) ? `No data: ${missing.join(', ')}.`.split(' ') : []) {
    const last = missLines.at(-1)
    if (last !== undefined && last.length + word.length + 1 <= perLine) missLines[missLines.length - 1] = `${last} ${word}`
    else missLines.push(word)
  }
  const rowsH = m.top + rows.length * rowH
  const H = rowsH + (missLines.length ? 12 + missLines.length * 17 : 0) + m.bottom
  const vals = rows.flatMap((r) => (r.pt?.y != null ? [r.pt.y] : []))
  const india = chart.total ? null : (data.india?.y ?? null)
  const x = scaleLinear()
    .domain([Math.min(0, ...vals), Math.max(...vals, ...rows.flatMap((r) => r.pt?.interval ?? []), india ?? 0)])
    .nice()
    .range([m.left, W - m.right])
  const ix = india === null ? null : x(india)

  // Each value label's box, so the India line can stop short of it.
  const boxes: [number, number, number, number][] = []
  const body = rows.map((r, i) => {
    const y = m.top + i * rowH
    const focus = mapFocus[chart.slug]?.includes(r.place.slug)
    const label = svg`<a href="${href(r.place)}"><text class="name" x="${m.left - 8}" y="${y + 14}" text-anchor="end" font-size="14" fill="var(--ink)">${names[i]}</text></a>`
    const pt = r.pt!
    const v = show(chart, pt)
    const x0 = x(Math.min(0, pt.y!))
    const x1 = x(Math.max(0, pt.y!))
    const ci = pt.interval
    // Separate the estimate from the whisker tip, which represents the upper limit.
    const lx = intervals ? W - 74 : x1 + 5
    boxes.push([lx - 3, lx + Math.max(v.text.length, v.alt?.length ?? 0) * 7.5 + 3, y + 2, y + rowH - 2])
    const whisker = ci
      ? svg`<path d="M${x(ci[0])} ${y + rowH / 2}H${x(ci[1])}M${x(ci[0])} ${y + 7}V${y + rowH - 7}M${x(ci[1])} ${y + 7}V${y + rowH - 7}" stroke="var(--slate)" fill="none"/>`
      : null
    return svg`<g class="row" data-geo="${r.place.slug}"${attr('font-weight', focus ? 600 : null)} ${tipAttr(() => stateTip(chart, data, r.place))}>${label}
<rect class="bar" x="${x0}" y="${y + 3}" width="${x1 - x0}" height="${rowH - 6}" fill="${focus ? 'var(--year3)' : 'var(--other)'}"/>${whisker}
<text class="value" x="${lx}" y="${y + 14}"${attr('text-anchor', intervals ? 'end' : null)} paint-order="stroke" stroke="var(--paper)" stroke-width="4" font-size="14" fill="var(--ink)"${attr('data-alt', v.alt)}>${v.text}</text>
${ci && svg`<text x="${W - 1}" y="${y + 14}" text-anchor="end" font-size="14" fill="var(--slate)">${ci.join('–')}</text>`}</g>`
  })

  // The India line runs the full height but breaks around any value label it would cross.
  let indiaPath = ''
  if (ix !== null) {
    let y0 = m.top - 6
    for (const [l, r, t, b] of boxes) {
      if (ix < l || ix > r) continue
      if (t > y0) indiaPath += `M${ix} ${y0}V${t}`
      y0 = b
    }
    if (rowsH > y0) indiaPath += `M${ix} ${y0}V${rowsH}`
  }
  const benchmark = data.india && show(chart, data.india)
  const indiaLine =
    ix === null || !benchmark
      ? null
      : svg`<path d="${indiaPath}" stroke="var(--ink)" stroke-width="1.5" fill="none"/>
<text x="${ix}" y="${m.top - 12}" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink)"${attr('data-alt', benchmark.alt && `India ${benchmark.alt}`)}>India ${benchmark.text}</text>`

  const missNote = missLines.map((l, i) => svg`<text x="0" y="${rowsH + 22 + i * 17}" font-size="14" fill="var(--slate)">${l}</text>`)
  const guide = key ? svg`<text y="14" font-size="14" fill="var(--ink)">* ${key}</text>` : null
  const heads = intervals && svg`<g font-size="13" font-weight="600" fill="var(--ink)" text-anchor="end"><text x="${W - 74}" y="${m.top - 12}">Rate</text><text x="${W - 1}" y="${m.top - 12}">95% CI</text></g>`
  return frame(width, H, chart.title, svg`${guide}${indiaLine}${heads}<g class="rows">${body}</g>${missNote}`)
}

export interface Bin {
  token: Token
  label: string
  test: (y: number) => boolean
}

const niceStep = (v: number): number => {
  const p = 10 ** Math.floor(Math.log10(v))
  const f = v / p
  return (f >= 5 ? 5 : f >= 2.5 ? 2.5 : f >= 2 ? 2 : 1) * p
}

/** Map bins: equal steps of size (seq) or of the gap from India (div). */
export function bins(chart: Of<'states'>, data: StateData): Bin[] {
  const vals = data.values.flatMap((v) => (v.pt?.y != null ? [v.pt.y] : []))
  const f = chart.format
  const d = Math.max(...data.values.map((v) => (v.pt ? decimalsOf(v.pt.raw) : 0)), 0)
  const india = data.india?.y
  if (chart.scale === 'div' && india != null) {
    const a = niceStep(Math.max(...vals.map((v) => Math.abs(v - india))) / 4)
    const t = [a, 2 * a, 4 * a]
    const g = (n: number) => fmt(n, gapFormat(f, decimalsOf(String(a))))
    const v = (n: number) => fmt(n, { ...f, decimals: d })
    const up = chart.better === 'high' ? ([...div].reverse() as Token[]) : ([...div] as Token[])
    const step = 1 / 10 ** d
    return [
      { token: up[6]!, label: `More than ${g(t[2]!)} above (over ${v(india + t[2]!)})`, test: (y) => y - india > t[2]! },
      { token: up[5]!, label: `${g(t[1]!)} to ${g(t[2]!)} above (${v(india + t[1]! + step)} to ${v(india + t[2]!)})`, test: (y) => y - india > t[1]! },
      { token: up[4]!, label: `${g(t[0]!)} to ${g(t[1]!)} above (${v(india + t[0]! + step)} to ${v(india + t[1]!)})`, test: (y) => y - india > t[0]! },
      { token: up[3]!, label: `Within ${g(t[0]!)} of India (${v(india - t[0]!)} to ${v(india + t[0]!)})`, test: (y) => y - india >= -t[0]! },
      { token: up[2]!, label: `${g(t[0]!)} to ${g(t[1]!)} below (${v(india - t[1]!)} to ${v(india - t[0]! - step)})`, test: (y) => y - india >= -t[1]! },
      { token: up[1]!, label: `${g(t[1]!)} to ${g(t[2]!)} below (${v(india - t[2]!)} to ${v(india - t[1]! - step)})`, test: (y) => y - india >= -t[2]! },
      { token: up[0]!, label: `More than ${g(t[2]!)} below (under ${v(india - t[2]!)})`, test: () => true },
    ]
  }
  // At most six bins, one ramp colour each.
  const auto = (n: number): number[] => {
    const e = scaleLinear().domain([Math.min(...vals), Math.max(...vals)]).nice(n).ticks(n).slice(1, -1)
    return e.length + 1 > seq.length && n > 2 ? auto(n - 1) : e
  }
  const edges = chart.bins ? [...chart.bins] : auto(6)
  // Spread the bins over the whole ramp (lightest to darkest), so neighbouring bins read apart.
  const n = edges.length + 1
  const ramp: Token[] = Array.from({ length: Math.min(n, seq.length) }, (_, i) => seq[n === 1 ? seq.length - 1 : Math.round((i * (seq.length - 1)) / (Math.min(n, seq.length) - 1))]!)
  if (chart.slug === 'population-growth-by-state' && edges[0] === 0) ramp[0] = 'div-6'
  // Bin edges are round numbers: print them as such (30,000, not 30,000.00).
  const v = (n: number) => fmt(n, { ...f, decimals: decimalsOf(String(n)) })
  return [...edges, Infinity]
    .map((hi, i) => {
      const lo = i === 0 ? -Infinity : edges[i - 1]!
      const label = i === 0 ? `Under ${v(hi)}` : hi === Infinity ? `${v(lo)} and over` : `${v(lo)} to under ${v(hi)}`
      return { token: ramp[Math.min(i, ramp.length - 1)]!, label, test: (y: number) => y >= lo && y < hi }
    })
    .reverse()
}

export const binOf = (b: Bin[], y: number): Bin => b.find((x) => x.test(y)) ?? b.at(-1)!

/** The unit after the short label, unless the label already says it: "Years of schooling, 25+" needs no ", years, 25+". */
const unitAfter = (short: string, unit: string): string => {
  const words = (x: string) => x.toLowerCase().split(/[\s,]+/).filter(Boolean)
  const has = new Set(words(short))
  return words(unit).every((w) => has.has(w)) ? '' : `, ${unit}`
}

function legendHeading(chart: Of<'states'>, data: StateData) {
  const label = chart.total ? 'India total' : data.india?.row.estimate_basis ? `India (${chart.punches.period})` : 'India'
  const india = both(() => data.india ? `${label}: ${show(chart, data.india).text}` : '')
  const sub = chart.slug === 'missing-children-traced-by-state' ? 'Share of missing children traced (%)'
    : chart.scale === 'div' && !chart.total
      ? `${chart.short}${unitAfter(chart.short, chart.punches.unit)}: gap from India${chart.format?.unit === '%' ? ', percentage points' : ''}`
      : `${chart.short}${unitAfter(chart.short, chart.punches.unit)}`
  return { india, sub }
}

// Smallest first: the key lists them in this order.
const units: Record<string, string> = { k: 'thousand', L: 'lakh', M: 'million', Cr: 'crore' }

/** Keep units in the key. A map whose values stay under 10,000 shows them as published;
 * a map that reaches 10,000 shows every tile in short form (8.06k, 1.03M), so tiles never mix styles;
 * on a phone, round four-digit values to whole units instead of switching just some to thousands. */
function tileValue(value: number | null, narrow: boolean, compact: boolean) {
  if (value === null) return { text: '–' }
  if (!compact && narrow && value >= 1000) return { text: value.toFixed(0) }
  if (!compact && String(value).replace('.', '').length <= (narrow ? 4 : 7)) return { text: String(value) }
  const v = compactNumber(value)
  // A phone tile fits four characters: 1.53M reads 1.5M, 4.99Cr reads 5Cr.
  const fit = (t?: string) => (narrow && t && t.length > 4 ? t.replace(/^-?[\d.]+/, (n) => String(Number(Number(n).toPrecision(2)))) : t)
  return { text: fit(v.text)!, alt: fit(v.alt) }
}

/** The tile grid. Each tile links to its state page. */
export function renderTiles(chart: Of<'states'>, width: Width): Markup {
  const data = statesOf(chart)
  const narrow = width === 'narrow'
  const gap = narrow ? 2 : 4
  const tileW = narrow ? 42 : Math.floor((WIDTH[width] - 270 - 40) / GRID.cols) - gap
  // Totals get a separate row for the symbol between the name and number.
  // Scale area (not radius) to the largest state, excluding the national total.
  const size = (narrow ? 42 : 71) + (chart.total ? 26 : 0)
  const peak = Math.max(...data.values.map(v => v.pt?.y ?? 0))
  const radius = (value: number) => (narrow ? 14 : 20) * Math.sqrt(value / peak)
  const b = chart.total ? [] : bins(chart, data)
  const abbreviations = new Set<string>()
  const compact = data.values.some((v) => Math.abs((v.pt?.y ?? 0) * (chart.format?.multiply ?? 1)) >= 1e4)
  const focus = mapFocus[chart.slug]
  // Pattern ids must be unique on the page: a hidden view's pattern does not paint.
  const noData = `nodata-${chart.slug}-${width}`
  const tiles = data.values.map(({ place, pt }) => {
    const x = (place.col - 1) * (tileW + gap)
    const y = (place.row - 1) * (size + gap)
    const has = pt && pt.y !== null
    const bin = has && !chart.total ? binOf(b, pt.y!) : undefined
    const token = bin?.token
    const ink = token ? textOn(token) : 'var(--ink)'
    const fill = token ? colorVar(token) : has ? 'var(--grid)' : `url(#${noData})`
    const highlighted = has && focus?.includes(place.slug)
    const territory = place.type === 'ut' && !(census2011(chart) && ['JK', 'LA'].includes(place.code))
    const mark = has && flagged(chart, pt) ? '*' : ''
    const v = tileValue(has ? pt.y! * (chart.format?.multiply ?? 1) : null, narrow, compact)
    // A rounded tile must not appear to belong to the next colour band.
    if (bin && v.text.endsWith('k') && !bin.test(parseFloat(v.text) * 1000 / (chart.format?.multiply ?? 1))) {
      v.text = `<${v.text}`
    }
    for (const label of [v.text, v.alt]) {
      const suffix = label?.match(/[a-z]+$/i)?.[0]
      if (suffix) abbreviations.add(suffix)
    }
    // Long names wrap at a hyphen, else at the last space when the name and its mark would overrun the tile.
    const space = place.short.lastIndexOf(' ')
    const [l1, l2] = place.short.includes('-')
      ? place.short.split('-').map((s, i) => (i === 0 ? `${s}-` : s))
      : space > 0 && (place.short + mark).length > 8 ? [place.short.slice(0, space), place.short.slice(space + 1)] : [place.short]
    const name = narrow
      ? svg`<text x="${x + 4}" y="${y + 15}" font-size="14" font-weight="600" fill="${ink}">${place.code}${mark}</text>`
      : svg`<text x="${x + 5}" y="${y + 14}" font-size="14" font-weight="600" fill="${ink}">${l1}${l2 ? svg`<tspan x="${x + 5}" dy="14">${l2}</tspan>` : null}${mark}</text>`
    const symbol = chart.total && has && pt.y! > 0
      ? svg`<circle cx="${x + tileW / 2}" cy="${y + (narrow ? 34 : 51)}" r="${radius(pt.y!)}" fill="var(--s1)"/>` : null
    return svg`<a href="${href(place)}" class="tile" data-geo="${place.slug}" ${tipAttr(() => stateTip(chart, data, place))}>
<rect x="${x}" y="${y}" width="${tileW}" height="${size}" rx="2" fill="${fill}"/>
${territory ? svg`<path d="M${x + tileW - 10} ${y}h10v10z" fill="var(--paper)"/>` : null}${name}${symbol}${highlighted && svg`<path d="M${x + 3} ${y + size - 2}h${tileW - 6}" stroke="${ink}" stroke-width="2"/>`}
<text x="${x + tileW / 2}" y="${y + size - (narrow ? 5 : 8)}" text-anchor="middle" font-size="14" fill="${ink}"${attr('font-weight', highlighted ? 600 : null)}${attr('data-alt', v.alt)}>${v.text}</text></a>`
  })
  const mapW = GRID.cols * (tileW + gap)
  const mapH = GRID.rows * (size + gap)
  const head = legendHeading(chart, data)
  const lx = narrow ? 0 : mapW + 40
  const ly = narrow ? mapH + 16 : 8
  const anyMissing = data.values.some((v) => !v.pt || v.pt.y === null)
  const items = [...b.map((x) => ({ fill: colorVar(x.token), label: x.label })), ...(anyMissing ? [{ fill: `url(#${noData})`, label: census2011(chart) ? 'Included in another state' : 'No data' }] : [])]
  const key = warningKey(chart)
  const headings = [head.sub, chart.total ? 'Circle area shows the total' : '',
    // Non-breaking spaces keep each pair whole: a line breaks only after a "·", which it then drops.
    Object.keys(units).filter((a) => abbreviations.has(a)).map((a) => `${a}\u00a0=\u00a0${units[a]}`).join('\u00a0· '), key ? `* ${key}` : '']
  const lines: string[] = []
  for (const heading of headings.filter(Boolean)) {
    let line = ''
    for (const word of heading.split(' ')) {
      if (line.length + word.length > (narrow ? 48 : 37)) {
        lines.push(line.replace(/\u00a0·$/, ''))
        line = ''
      }
      line = line ? `${line} ${word}` : word
    }
    lines.push(line)
  }
  // Spell out the tile codes beside the figures so the pair is identifiable on a phone.
  const named = data.values.flatMap(({ place, pt }) => focus?.includes(place.slug) && pt?.y != null
    ? [`${place.name}${narrow ? ` (${place.code})` : ''}: ${show(chart, pt).text}`] : [])
  const offset = (lines.length + named.length) * 20
  const legend = svg`<g class="legend" transform="translate(${lx},${ly})">
<text y="12" font-size="14" font-weight="600" fill="var(--ink)"${attr('data-alt', head.india.alt)}>${head.india.text}</text>
${lines.map((line, i) => svg`<text y="${32 + i * 20}" font-size="14" fill="var(--slate)">${line}</text>`)}${named.map((label, i) => svg`<text y="${32 + (lines.length + i) * 20}" font-size="14" font-weight="600" fill="var(--ink)">${label}</text>`)}
<g transform="translate(0,${offset - 20})">
${items.map((it, i) => svg`<rect x="0" y="${46 + i * 24}" width="16" height="16" rx="2" fill="${it.fill}"/><text x="24" y="${58 + i * 24}" font-size="14" fill="var(--ink)">${it.label}</text>`)}
<path d="M0 ${54 + items.length * 24}h16v16h-16z" fill="var(--slate)"/><path d="M8 ${54 + items.length * 24}h8v8z" fill="var(--paper)"/>
<text x="24" y="${66 + items.length * 24}" font-size="14" fill="var(--ink)">Corner mark: union territory</text></g></g>`
  const H = Math.max(mapH, ly + 60 + offset + items.length * 24)
  const defs = svg`<defs><pattern id="${noData}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="var(--grid)"/><line x1="0" y1="0" x2="0" y2="6" stroke="var(--other)" stroke-width="2"/></pattern></defs>`
  return frame(width, H, `${chart.title}: map`, svg`${defs}<g class="tiles">${tiles}</g>${legend}`)
}
