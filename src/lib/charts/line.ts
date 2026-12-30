import { scaleLinear } from 'd3-scale'
import { curveStepAfter, line as d3line } from 'd3-shape'
import type { Point } from '~/lib/data'
import { svg, attr, type Markup } from '~/lib/markup'
import { colorVar } from '~/lib/tokens'
import { parsePeriod } from '~/lib/period'
import { WIDTH, frame, note, noteWidth, panelHeading, yRoom, hit, spread, tickRoom, timeTicks, xLabels, yGrid, yScale, yTicks, type Width } from './axes'
import { legend, legendItemWidth } from './dots'
import { drawn, show, tipLine, when, type Of, type SeriesData } from './model'
import { timeNotes } from './notes'

/**
 * Split a series where values are missing, and (for regular series) where the
 * period step jumps, so gaps stay gaps. Step series, such as policy rates, change
 * at irregular dates and are never split by spacing.
 */
export function segments(pts: readonly Point[], regular = true): Point[][] {
  const steps = pts.slice(1).map((p, i) => p.t - pts[i]!.t).sort((a, b) => a - b)
  const typical = steps[Math.floor(steps.length / 2)] ?? 1
  // A daily series skips weekends and holidays: only a gap of a week or more is a real gap.
  const limit = typical < 2 / 365 ? 7 / 365 : typical * 1.8
  const out: Point[][] = [[]]
  pts.forEach((p, i) => {
    const prev = pts[i - 1]
    if (p.y === null || (regular && prev && p.t - prev.t > limit)) out.push([])
    if (p.y !== null) out.at(-1)!.push(p)
  })
  return out.filter((s) => s.length > 0)
}

/** Words in lines of at most `chars` characters; the last of `max` lines ends in "…" when cut. */
export function wrapLines(text: string, chars: number, max: number): string[] {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const last = lines.at(-1)
    if (last !== undefined && last.length + word.length + 1 <= chars) lines[lines.length - 1] = `${last} ${word}`
    else lines.push(word)
  }
  if (lines.length <= max) return lines
  const kept = lines.slice(0, max)
  kept[max - 1] = `${kept[max - 1]!.slice(0, chars - 1).trimEnd()}…`
  return kept
}

/** Ranges with no data inside a series: [last value before, first value after]. */
const holes = (segs: readonly Point[][]): [Point, Point][] => segs.slice(1).map((s, i) => [segs[i]!.at(-1)!, s[0]!])

interface Panel {
  label?: string
  note?: string
  series: SeriesData[]
}

// Use the same stroke across bases and panels. Only add patterns when a key
// is needed or lines trade places. Existing dashes mean survey design or
// projection, so never borrow them to distinguish groups on those charts.
function linePatterns(series: SeriesData[], small: boolean) {
  const patterns = new Map<SeriesData['color'], string>()
  if (series.some((s) => s.dash)) return patterns
  const colors = [...new Set(series.map((s) => s.color))].sort()
  if (colors.length < 2) return patterns
  if (!small && !series.some((s, i) => {
    const values = new Map(s.points.map((p) => [p.t, p.y]))
    return series.slice(i + 1).some((other) => {
      if (s.color === other.color) return false
      let above = false
      let below = false
      for (const p of other.points) {
        const v = values.get(p.t)
        if (v == null || p.y === null) continue
        if (p.y > v) above = true
        if (p.y < v) below = true
      }
      return above && below
    })
  })) return patterns
  // The ink reference sorts first and stays solid. Sort by token, not by
  // legend order, so moving a series never changes its stroke.
  const styles = ['6 3', '2 2', '7 3 2 3']
  colors.slice(1).forEach((color, i) => patterns.set(color, styles[i % styles.length]!))
  return patterns
}

const sample = (s: SeriesData, x: number, y: number, pattern?: string) =>
  svg`<path d="M${x} ${y}h21" stroke="${colorVar(s.color)}" stroke-width="2.5"${attr('stroke-dasharray', pattern)}/>`

export function renderLine(chart: Of<'line'>, width: Width): Markup {
  const all = drawn(chart).map((s) => (chart.extendTo ? extend(s, chart.extendTo) : s))
  const panels: Panel[] = chart.panels
    ? chart.panels.map((p) => ({ label: panelHeading(p.label), note: p.note, series: all.filter((s) => p.series.includes(s.key)) }))
    : [{ series: all }]
  const narrow = width === 'narrow' || width === 'half'
  const times = all.flatMap((s) => s.points.map((p) => p.t))
  const domain: [number, number] = [Math.min(...times), Math.max(...times)]
  // At most four panels to a row; more wrap to the next row.
  const perRow = narrow ? 1 : Math.min(4, panels.length)
  const W = WIDTH[width]
  const panelW = (W - (perRow - 1) * 24) / perRow
  const panelH = panels.length > 1 ? (narrow && chart.slug !== 'religion-change' ? 200 : 240) : narrow ? 280 : 380
  const rows = Math.ceil(panels.length / perRow)
  // The shared scale covers every series except those in panels with their own scale.
  const ownKeys = new Set((chart.panels ?? []).filter((p) => p.own).flatMap((p) => p.series))
  const values = all.filter((s) => !ownKeys.has(s.key)).flatMap((s) => s.points.flatMap((p) => (p.y === null ? [] : [p.y])))
  const sharedRefs = chart.panels?.flatMap(p => p.own ? [] : p.refs?.map(r => r.value) ?? []) ?? []
  const extra = [chart.band?.to, ...(chart.refs ?? []).map((r) => r.y), ...sharedRefs].filter((v) => v !== undefined)
  const patterns = linePatterns(all, panels.length > 1)
  // Survey panels reserve dashes for calendar years. Use rings for the
  // men's series instead, including the key and annotated observations.
  const hollow = panels.length > 1 && !patterns.size && all.some((s) => s.dash) ? 's2' : undefined
  // Explain the same break once across all eight census panels.
  const censusBreak = chart.slug === 'religion-change' && chart.breaks?.[0]
  const breaks = censusBreak ? [{ ...censusBreak, label: '' }] : chart.breaks
  const body = panels.map((panel, i) => {
    const ox = (i % perRow) * (panelW + 24)
    const oy = Math.floor(i / perRow) * (panelH + 24)
    const own = chart.panels?.[i]?.own
    const refs = chart.panels?.[i]?.refs?.map(r => ({ y: r.value, label: r.label, below: true })) ?? chart.refs
    const scaleOn = own ? [...panel.series.flatMap(s => s.points.flatMap(p => p.y ?? [])), ...(refs ?? []).map(r => r.y)] : [...values, ...extra]
    return svg`<g transform="translate(${ox},${oy})">${linePanel({ ...chart, refs, breaks }, panel, panelW, panelH, scaleOn, domain, narrow, panels.length > 1, patterns, hollow, own)}</g>`
  })
  // Small multiples without end labels need a key above the panels.
  // One entry per name and colour. A colour worn by several names is each panel's own series,
  // which the panel title already names, so it gets no entry.
  const named = [...new Map(all.map((s) => [`${s.label}|${s.color}`, s])).values()]
  const seen = named.filter((s) => named.filter((o) => o.color === s.color).length === 1)
  // A shared benchmark can itself span several bases. Name it once by its
  // latest label, even when all other lines are named by the panel headings.
  if (panels.length > 1 && patterns.size && !seen.length) {
    const shared = all.findLast((s) => panels.every((panel) => panel.series.includes(s)))
    if (shared) seen.push(shared)
  }
  const keyRows: SeriesData[][] = []
  const itemWidth = (s: SeriesData) => legendItemWidth(s.label) + (patterns.size ? 12 : 0)
  if (!chart.panelEndLabels && panels.length > 1 && (seen.length > 1 || patterns.size) && panels.some((p) => p.series.some((s) => s.label !== p.label))) {
    let used = 0
    for (const item of seen) {
      const width = itemWidth(item)
      if (keyRows.length === 0 || used + width > W) {
        keyRows.push([])
        used = 0
      }
      keyRows.at(-1)!.push(item)
      used += width
    }
  }
  const key = keyRows.map((row, i) => {
    const y = 12 + i * 26
    if (!patterns.size) return legend(row, row.filter((s) => s.color === hollow).map((s) => s.key), y)
    let x = 0
    return svg`<g class="key">${row.map((s) => {
      const at = x
      x += itemWidth(s)
      return svg`${sample(s, at, y - 4, patterns.get(s.color))}<text x="${at + 28}" y="${y}" font-size="14" fill="var(--ink)">${s.label}</text>`
    })}</g>`
  })
  if (censusBreak) key.push(svg`<path d="M5 0v18" stroke="var(--ink)" stroke-dasharray="2 3"/>${note(16, 13, censusBreak.label)}`)
  if (chart.slug === 'arms-imports-exports') {
    const exports = all.find(s => s.key === 'exports')!
    key.push(svg`<path d="M0 9h12m12 0h12" stroke="${colorVar(exports.color)}" stroke-width="2"/>${note(44, 13, 'No recorded exports')}`)
  }
  const keyH = key.length * 26
  return frame(
    width,
    keyH + rows * panelH + (rows - 1) * 24,
    chart.title,
    svg`${key}<g transform="translate(0,${keyH})">${body}</g>`,
  )
}

function linePanel(chart: Of<'line'>, panel: Panel, W: number, H: number, values: number[], domain: [number, number], narrow: boolean, small: boolean, patterns: ReadonlyMap<SeriesData['color'], string>, hollow?: SeriesData['color'], own = false): Markup {
  const endLabels = !small || chart.panelEndLabels
  // A single measure can span several survey designs. Report its latest observed level
  // beside the trend, even when panels use different vertical scales.
  const latest = panel.label && panel.series.every((s) => s.label === panel.label)
    ? panel.series.flatMap((s) => {
        const p = s.points.findLast((p) => p.y !== null)
        return p ? [{ p, s }] : []
      }).sort((a, b) => b.p.t - a.p.t)[0]
    : undefined
  const level = latest && show(chart, latest.p, latest.s)
  // End labels need room for the longest name or "value in period" line (about 7 px a character).
  const lastLine = (s: SeriesData) => {
    const p = s.points.findLast((q) => q.y !== null)
    if (!p) return 0
    const v = show(chart, p, s)
    // Room for the longer of the two number forms, so the switch never runs a label off the frame.
    return Math.max(v.text.length, v.alt?.length ?? 0) + (narrow ? 0 : 1 + when(p.label).length)
  }
  const labelRoom = Math.max(...panel.series.map((s) => Math.max(s.label.length, lastLine(s))), 8) * 7.6 + 12
  // A panel on its own scale may also have its own unit (enrolment in crore beside ratios).
  const f = own ? (panel.series[0]?.format ?? chart.format) : chart.format
  const axis = own ? undefined : chart.y
  // Room above the plot: the panel label, a key for the band and reference lines, and the
  // labels of method breaks and markers, so none of them sits on the data.
  // The key names the band; each reference line is labelled at its own right end.
  const keyed = !!chart.band
  const ruled = (chart.breaks ?? []).length + (chart.markers ?? []).length > 0
  const heading = latest || panel.note ? 52 : panel.label ? 34 : 16
  const top = heading + (keyed ? 24 : 0) + (ruled ? 24 : 0) + (chart.spans?.length ? 24 : 0)
  // On a phone the names wrap to two lines: the column takes only the width the longest of those
  // lines or the longest value needs, and the plot keeps the rest.
  const twoLines = (label: string): number => {
    let c = Math.max(...label.split(' ').map((w) => w.length))
    while (wrapLines(label, c, Infinity).length > 2) c++
    return c
  }
  const phoneRoom = Math.max(...panel.series.map((s) => Math.max(twoLines(s.label), lastLine(s))), 6) * 7.6 + 16
  const sampleW = patterns.size && endLabels ? 25 : 0
  const pts = panel.series.flatMap((s) => s.points)
  const sorted = [...new Map(pts.map((p) => [p.x, p])).values()].sort((a, b) => a.t - b.t)
  const quarterly = sorted.every(p => /^\d{4}-Q[1-4]$/.test(p.x))
  const sharedQuarters = quarterly && chart.panelEndLabels && domain[1] - domain[0] >= 2
  const quarters = quarterly && (sharedQuarters || sorted.length <= 8)
  const census = chart.slug === 'religion-change'
  const m = { top, right: endLabels ? Math.min(labelRoom, narrow ? phoneRoom : Infinity, W * (narrow ? 0.4 : 0.22)) + sampleW : census ? 18 : 12, bottom: census ? 46 : quarters ? 40 : 28, left: yRoom(values, axis, f) }
  const x = scaleLinear().domain(domain).range([m.left, W - m.right])
  const y = yScale(values, [H - m.bottom, m.top], axis)
  const ticks = yTicks(y, axis)
  const path = d3line<Point>().x((p) => x(p.t)).y((p) => y(p.y!))
  if (chart.step) path.curve(curveStepAfter)
  const tOf = new Map(pts.map((p) => [p.x, p.t]))
  const tLast = Math.max(...panel.series.flatMap((s) => s.points.filter((p) => p.y !== null).map((p) => p.t)))
  const endLabeled = new Set(
    endLabels ? panel.series.filter((s) => tLast - (s.points.findLast((p) => p.y !== null)?.t ?? -Infinity) < 0.5).map((s) => s.key) : [],
  )
  // End labels name the series that reach the right edge. A series that stops earlier (an old
  // base, an old survey design) is named in the tooltip and the table instead. A long name wraps
  // to the room at the right, so it never runs off the frame.
  const room = m.right - 8 - sampleW
  const perLine = Math.max(8, Math.floor(room / 7.6))
  const endItems = endLabels
    ? panel.series.flatMap((s) => {
        const last = s.points.findLast((p) => p.y !== null)
        if (!last || tLast - last.t >= 0.5) return []
        const v = show(chart, last, s)
        const full = `${v.text} ${when(last.label)}`
        const long = narrow || Math.max(full.length, (v.alt ?? '').length + full.length - v.text.length) > perLine
        // Distinguish a monthly endpoint from a nearby labelled month, even if
        // there is no room for the full date (e.g. a partial December after November).
        const month = long && /^[A-Z][a-z]{2} \d{4}$/.test(last.label) && chart.callouts?.some(c => c.series === s.key && c.x !== last.x)
          && Math.max(v.text.length, v.alt?.length ?? 0) + 5 <= perLine ? `${last.label.slice(0, 3)}: ` : ''
        const value = long ? month + v.text : full
        const alt = v.alt && (long ? month + v.alt : `${v.alt} ${when(last.label)}`)
        const name = chart.slug === 'defence-share-of-spending' && last.row.status === 'budget estimate' ? (long ? `${last.label} BE` : 'Budget estimate')
          : long && chart.slug === 'journal-articles' ? last.label
          : long && chart.slug === 'population-by-census' ? `${s.label} ${last.label}` : s.label
        return [{ s, p: last, v, value, alt, names: wrapLines(name, perLine, sampleW ? 3 : 2), y: y(last.y!) }]
      })
    : []
  const nameRows = Math.max(1, ...endItems.map((e) => e.names.length))
  // The first name line sits 12 px above its anchor, so the top anchor stays 12 px inside the plot.
  const placedEnds = spread(endItems, 16 + nameRows * 14, m.top + 12, H - m.bottom)
  const endBoxes = placedEnds.map(({ p, names, ly }) => ({ l: x(p.t) + 4, t: ly - 14, r: W, b: ly + names.length * 14 + 2 }))
  const ends = placedEnds.map(({ s, p, value, alt, names, ly }) => {
    // A label pushed away from its dot gets a short grey connector, so it never reads as data.
    const moved = Math.abs(ly + 3 - y(p.y!)) > 9
    const labelX = x(p.t) + 8 + sampleW
    const swatch = sampleW ? sample(s, x(p.t) + 8, ly - 6, patterns.get(s.color)) : null
    const provisional = chart.provisionalPeriod && p.row.period === chart.provisionalPeriod
    return svg`${moved ? svg`<path d="M${x(p.t) + 3} ${y(p.y!)}L${x(p.t) + 6} ${ly + 3}" stroke="var(--slate)" fill="none"/>` : null}${provisional ? null : svg`<circle cx="${x(p.t)}" cy="${y(p.y!)}" r="3" fill="${colorVar(s.color)}"/>`}
${swatch}${names.map((n, i) => svg`<text x="${labelX}" y="${ly - 2 + i * 14}" font-size="14" font-weight="600" fill="var(--ink)">${n}</text>`)}
<text x="${labelX}" y="${ly - 2 + names.length * 14}" font-size="14" fill="var(--ink)"${attr('data-alt', alt)}>${value}</text>`
  })

  const notes = timeNotes(chart, {
    xOf: (v) => {
      const t = tOf.get(v) ?? parsePeriod(v).t
      return t >= x.domain()[0]! && t <= x.domain()[1]! ? x(t) : undefined
    },
    y,
    top: m.top,
    bottom: H - m.bottom,
    left: m.left,
    right: W - m.right,
    series: panel.series,
    hollow,
    spanY: heading - 2,
    endLabeled,
    // A zero line through a number can look like a minus sign.
    avoid: ticks.includes(0) && ticks[0]! < 0
      ? [...endBoxes, { l: m.left, r: W - m.right, t: y(0) - 1, b: y(0) + 1 }]
      : endBoxes,
    edge: W,
    step: chart.step,
    strict: narrow,
  })

  const band = chart.band
  const annotationStart = (since?: string) => since ? Math.max(m.left, x(tOf.get(since) ?? parsePeriod(since).t)) : m.left
  const right = W - m.right
  const bandX0 = annotationStart(band?.since)
  const bandEl = band && bandX0 < right ? svg`<rect x="${bandX0}" y="${y(band.to)}" width="${right - bandX0}" height="${y(band.from) - y(band.to)}" fill="var(--band)"/>` : null
  const refs = (chart.refs ?? []).map((r) => {
    const start = annotationStart(r.since)
    if (start >= right) return null
    return svg`<line x1="${start}" x2="${right}" y1="${y(r.y)}" y2="${y(r.y)}" stroke="var(--slate)" stroke-dasharray="2 3"/>
${note(r.align === 'start' ? start + 4 : right - 4, y(r.y) + (r.below ? 18 : -5), r.label, r.align ?? 'end')}`
  })
  // The key names the band and the reference lines above the plot, not on top of the lines.
  const keyY = heading + (chart.spans?.length ? 24 : 0) + 6
  let kx = m.left
  const key = keyed
    ? svg`${band ? (() => {
        const at = kx
        kx += 26 + band.label.length * 6.6 + 18
        return svg`<rect x="${at}" y="${keyY - 9}" width="18" height="12" fill="var(--band)" stroke="var(--rule)"/><text x="${at + 24}" y="${keyY + 1}" font-size="14" fill="var(--slate)">${band.label}</text>`
      })() : null}`
    : null

  const segs = panel.series.map((s) => segments(s.points, !chart.step && !chart.joined))
  const lines = panel.series.map((s, i) => segs[i]!.map((seg) => {
    const ring = s.color === hollow
    const last = seg.at(-1)!
    const provisional = chart.provisionalPeriod && last.row.period === chart.provisionalPeriod
    const dot = (p: Point) => ring || provisional && p === last
      ? svg`<circle cx="${x(p.t)}" cy="${y(p.y!)}" r="${provisional && p === last ? 4 : 2.5}" fill="var(--paper)" stroke="${colorVar(s.color)}" stroke-width="1.5"/>`
      : svg`<circle cx="${x(p.t)}" cy="${y(p.y!)}" r="2.5" fill="${colorVar(s.color)}"/>`
    if (seg.length === 1) return dot(seg[0]!)
    // The accounts and estimates form one series (and one tooltip). Start
    // dashes at the last actual so neither estimated interval reads as final.
    const estimate = chart.slug === 'defence-share-of-spending' ? seg.findIndex(p => p.row.status === 'revised estimate') : -1
    if (estimate > 0) return svg`<g fill="none" stroke="${colorVar(s.color)}" stroke-width="2" stroke-linejoin="round">
      <path d="${path(seg.slice(0, estimate))}"/><path d="${path(seg.slice(estimate - 1))}" stroke-dasharray="4 3"/></g>`
    if (census) return svg`<path d="${path(seg)}" fill="none" stroke="${colorVar(s.color)}" stroke-width="2"/>${seg.map(dot)}`
    return svg`<path d="${path(seg) ?? ''}" fill="none" stroke="${colorVar(s.color)}" stroke-width="${s.color === 'ink' || patterns.has(s.color) ? 2 : 1.75}" stroke-linejoin="round"${attr('stroke-dasharray', s.dash ? '5 4' : patterns.get(s.color))}/>${ring && !s.dash ? [dot(seg[0]!), dot(last)] : provisional ? dot(last) : null}`
  }))

  // "No data" inside each hole wide enough to label, at the height of the line it interrupts.
  // One note per stretch of axis: a hole shared by several series is labelled once.
  // Only a real missing value counts: a gap that is just the spacing between periods is not one.
  const taken: [number, number][] = []
  const noData = segs.flatMap((sg, i) => {
    const s = panel.series[i]!
    if (chart.slug === 'arms-imports-exports' && s.key === 'exports') return []
    return holes(sg).flatMap(([a, b]) => {
      const x0 = x(a.t)
      const x1 = x(b.t)
      const missing = s.points.some((p) => p.y === null && p.t > a.t && p.t < b.t)
      // The label claims its own width too: two holes side by side must not print on each other.
      const label = 'No data'
      const half = noteWidth(label) / 2 + 4
      const a0 = Math.min(x0, (x0 + x1) / 2 - half)
      const a1 = Math.max(x1, (x0 + x1) / 2 + half)
      const explained = chart.spans?.some((span) => (tOf.get(span.from) ?? -Infinity) > a.t && (tOf.get(span.to) ?? Infinity) < b.t)
      if (!missing || explained || x1 - x0 < half * 2 || taken.some(([p, q]) => a0 < q && a1 > p)) return []
      taken.push([a0, a1])
      const ly = Math.max(m.top + 12, (y(a.y!) + y(b.y!)) / 2 - 8)
      return [note((x0 + x1) / 2, ly, label, 'middle', colorVar(s.color))]
    })
  })

  const byLabel = Map.groupBy(panel.series, (s) => `${s.label}|${s.color}`)
  // Reused labels (e.g. Women and Men for several indicators) need the panel name in
  // a shared readout. A benchmark repeated verbatim in every panel stays unqualified.
  const groups = [...byLabel.values()].map((group) => {
    const ambiguous = small && chart.series.some((s) => s.label === group[0]!.label && !panel.series.some((p) => p.key === s.key))
    return { group, prefix: ambiguous ? `${panel.label?.split(/,| · /)[0]} · ` : '' }
  })
  const hits = sorted.map((p, i) => {
    const prev = sorted[i - 1]
    const next = sorted[i + 1]
    const x0 = prev ? (x(prev.t) + x(p.t)) / 2 : x(p.t) - 4
    const x1 = next ? (x(next.t) + x(p.t)) / 2 : x(p.t) + 4
    const lines = () => groups.flatMap(({ group, prefix }) => {
      if (p.y === null && chart.slug === 'amarnath-yatris') return ['Yatra not held (COVID-19)']
      const available = group.flatMap((s) => {
        const point = s.points.find((q) => q.x === p.x && q.y !== null)
        return point ? [prefix + tipLine(chart, s, point)] : []
      })
      return available.length ? available : [prefix + tipLine(chart, group[0]!, undefined)]
    })
    return hit(x0, m.top, x1 - x0, H - m.top - m.bottom, () => [p.label, ...lines()].join('\n'), small ? p.x : undefined)
  })

  // Sparse survey rounds bunch at the end. In a small trend panel, give the
  // first and last observations priority over intermediate calendar ticks.
  const plotWidth = W - m.left - m.right
  // Anchor the dates to the shared domain, even where one panel starts later.
  const intervals = Math.max(1, Math.min(Math.floor(domain[1] - domain[0]), Math.floor(plotWidth / 58)))
  const timeLabels = sharedQuarters
    ? Array.from({ length: intervals + 1 }, (_, i) => {
        const t = domain[0] + (domain[1] - domain[0]) * i / intervals
        const quarter = i === 0 || i === intervals ? Math.round(4 * t) : 4 * Math.round(t)
        return { x: x(quarter / 4), label: `Q${quarter % 4 + 1}\n${Math.floor(quarter / 4)}` }
      })
    : quarters
      ? sorted.map((p, i) => ({ x: x(p.t), label: p.x.slice(-2) + (!i || p.x.endsWith('Q1') ? `\n${p.x.slice(0, 4)}` : '') }))
      : latest && sorted.length > 1 && (sorted.length <= 20 || domain[1] - domain[0] < 3)
        ? [sorted[0]!, sorted.at(-1)!].map((p) => ({ x: x(p.t), label: p.label }))
        : timeTicks(sorted, x, Math.min(narrow || small ? 5 : 8, tickRoom(plotWidth, sorted.at(-1)?.label ?? '2026')), narrow ? 3 : 0)
  // The last date can use the space below the end labels. Keep the first clear of the y-axis.
  const edges = { left: quarters ? 0 : m.left, right: endLabels ? W : W - m.right }
  // Stagger the census dates so every dot can be matched to its coverage note.
  const dates = census ? sorted.map((p) => svg`<text x="${x(p.t)}" y="${H - m.bottom + 21 + ((p.t - domain[0]) / 10 % 2) * 16}" text-anchor="middle" font-size="14" fill="var(--slate)">${p.label}</text>`)
    : xLabels(timeLabels, H - m.bottom + (quarters ? 6 : 0), edges)
  return svg`${panel.label ? svg`<text x="0" y="14" font-size="14" font-weight="600" fill="var(--ink)">${panel.label}</text>` : null}
${latest && level ? svg`<text x="0" y="33" font-size="14" fill="var(--ink)">${latest.p.label}: <tspan font-weight="600"${attr('data-alt', level.alt)}>${level.text}</tspan></text>`
  : panel.note ? svg`<text x="0" y="33" font-size="14" fill="var(--ink)">${panel.note}</text>` : null}
${key}${bandEl}${yGrid(y, ticks, m.left, W - m.right, f)}${refs}${notes.under}
${dates}
${noData}${lines}${notes.over}${ends}<g class="hits">${hits}</g>`
}

/** Hold the last value to a date, so a step line reaches today. */
function extend(s: SeriesData, to: string): SeriesData {
  const last = s.points.at(-1)
  if (!last || last.x >= to) return s
  return { ...s, points: [...s.points, { ...last, x: to, label: parsePeriod(to).label, t: parsePeriod(to).t }] }
}
