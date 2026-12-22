import { scaleLinear } from 'd3-scale'
import { area as d3area, stack, type Series, type SeriesPoint } from 'd3-shape'
import type { Point } from '~/lib/data'
import { parsePeriod } from '~/lib/period'
import { svg, attr, type Markup } from '~/lib/markup'
import { colorVar } from '~/lib/tokens'
import { formatNumber } from '~/lib/format'
import { WIDTH, frame, hit, spread, timeTicks, xLabels, yGrid, yRoom, yScale, yTicks, type Width } from './axes'
import { drawn, show, tipLine, type Of, type SeriesData } from './model'
import { timeNotes } from './notes'
import { wrapLines } from './line'

type Stack = { series: SeriesData[]; xs: Point[]; layers: Series<Record<string, number>, string>[] }

/**
 * Stack each method segment on its own. A series can supply observations on
 * both sides of a break without the area connecting across it.
 */
function stacksOf(chart: Of<'area'>, series: SeriesData[]): Stack[] {
  const cuts = [-Infinity, ...(chart.breaks ?? []).map((b) => parsePeriod(b.x).t).sort((a, b) => a - b), Infinity]
  const groups = cuts.slice(1).map((end, i) =>
    series
      .map((s) => ({ ...s, points: s.points.filter((p) => p.t >= cuts[i]! && p.t < end) }))
      .filter((s) => s.points.length > 0),
  )
  return groups
    .filter((g) => g.length > 0)
    .map((g) => {
      const xs = [...new Map(g.flatMap((s) => s.points).map((p) => [p.x, p])).values()].sort((a, b) => a.t - b.t)
      // One row per period; a missing part counts as zero so the stack stays closed.
      const rows = xs.map((p) => ({ t: p.t, ...Object.fromEntries(g.map((s) => [s.key, s.points.find((q) => q.x === p.x)?.y ?? 0])) }))
      return { series: g, xs, layers: stack<Record<string, number>>().keys(g.map((s) => s.key))(rows) }
    })
}

/** Stacked areas: shares or parts of a total over time. */
export function renderArea(chart: Of<'area'>, width: Width): Markup {
  const series = drawn(chart)
  const narrow = width === 'narrow'
  const W = WIDTH[width]
  const stacks = stacksOf(chart, series)
  const end = stacks.at(-1)!
  const H = narrow ? 300 : 380
  const tops = stacks.flatMap((g) => g.layers.at(-1)!.map((d) => d[1]))
  // Break and marker labels get their own band above the plot.
  const ruled = (chart.breaks ?? []).length + (chart.markers ?? []).length > 0
  const left = yRoom(tops, chart.y, chart.format)
  // Long units and a side key together can leave less than half the phone for the timeline.
  const below = narrow && W - left - 118 < W / 2
  const m = { top: ruled ? 40 : 16, right: below ? 5 : narrow ? 118 : 184, bottom: 30, left }
  const xs = [...new Map(stacks.flatMap((g) => g.xs).map((p) => [p.x, p])).values()].sort((a, b) => a.t - b.t)
  const x = scaleLinear().domain([xs[0]!.t, xs.at(-1)!.t]).range([m.left, W - m.right])
  const y = yScale(tops, [H - m.bottom, m.top], chart.y)
  const shape = d3area<SeriesPoint<Record<string, number>>>()
    .x((d) => x(d.data.t!))
    .y0((d) => y(d[0]))
    .y1((d) => y(d[1]))

  const tOf = new Map(xs.map((p) => [p.x, p.t]))
  const notes = timeNotes(chart, { xOf: (v) => (tOf.has(v) ? x(tOf.get(v)!) : undefined), y, top: m.top, bottom: H - m.bottom, right: W - m.right, series })
  // Separate neighbouring bands in greyscale, not the parts of one band. Skip
  // hairline layers: outlining them would erase small totals in the early years.
  const areas = stacks.flatMap((g) => g.series.map((s, i) => {
    const layer = g.layers[i]!
    const below = g.layers[i - 1]
    const visible = (d: SeriesPoint<Record<string, number>>) => y(d[0]) - y(d[1]) > 1.5
    const seam = below && g.series[i - 1]!.color !== s.color
      ? shape.lineY0().defined((d, j) => visible(d) && visible(below[j]!))(layer) : null
    return svg`<path d="${shape(layer) ?? ''}" fill="${colorVar(s.color)}"/>
${seam ? svg`<path d="${seam}" stroke="var(--paper)" stroke-width="0.8" fill="none"/>` : null}`
  }))
  // End labels name the bands of the latest stack. Parts that share a name and colour (coal and
  // lignite) are one band: one label, at the band's middle, with its total and a swatch.
  const last = end.xs.at(-1)!
  type Band = { s: SeriesData; y0: number; y1: number; parts: Point[] }
  const bands: Band[] = []
  end.series.forEach((s, i) => {
    const top = end.layers[i]!.at(-1)!
    const p = s.points.find((q) => q.x === last.x)
    const prev = bands.at(-1)
    if (prev && prev.s.label === s.label && prev.s.color === s.color) {
      prev.y1 = top[1]
      if (p && p.y !== null) prev.parts.push(p)
    } else bands.push({ s, y0: top[0], y1: top[1], parts: p && p.y !== null ? [p] : [] })
  })
  const lx = W - m.right + 8
  const labels = spread(bands.map((b) => ({ ...b, y: y((b.y0 + b.y1) / 2) })), narrow ? 48 : 34, m.top, H - m.bottom - 10).map(({ s, parts, ly, y: at }, i) => {
    const v = parts.length === 1 ? show(chart, parts[0]!, s) : parts.length ? formatNumber(parts.reduce((a, p) => a + p.y!, 0), chart.format) : undefined
    if (below) return svg`<g transform="translate(0 ${H + 38 + i * 23})" font-size="14" fill="var(--ink)">
<rect y="-10" width="10" height="10" fill="${colorVar(s.color)}"/><text x="17">${s.label}</text>
<text x="${W - 2}" text-anchor="end"${attr('data-alt', v?.alt)}>${v?.text ?? 'No data'}</text></g>`
    const names = wrapLines(s.label, narrow ? 13 : 23, Infinity)
    const moved = Math.abs(ly + 3 - at) > 9
    return svg`${moved ? svg`<path d="M${W - m.right + 1} ${at}L${lx - 1} ${ly + 3}" stroke="var(--slate)" fill="none"/>` : null}<rect x="${lx}" y="${ly - 11}" width="10" height="10" fill="${colorVar(s.color)}"/>
${names.map((name, i) => svg`<text x="${lx + 15}" y="${ly - 2 + i * 15}" font-size="14" font-weight="600" fill="var(--ink)">${name}</text>`)}
<text x="${lx + 15}" y="${ly - 2 + names.length * 15}" font-size="14" fill="var(--ink)"${attr('data-alt', v?.alt)}>${v?.text ?? 'No data'}</text>`
  })
  const hits = xs.map((p, i) => {
    const x0 = i ? (x(xs[i - 1]!.t) + x(p.t)) / 2 : x(p.t) - 4
    const x1 = i < xs.length - 1 ? (x(xs[i + 1]!.t) + x(p.t)) / 2 : x(p.t) + 4
    const here = [...series].reverse().filter((s) => s.points.some((v) => v.x === p.x))
    return hit(x0, m.top, x1 - x0, H - m.top - m.bottom, () => [p.label, ...here.map((s) => tipLine(chart, s, s.points.find((v) => v.x === p.x)))].join('\n'))
  })
  return frame(
    width,
    below ? H + 24 + bands.length * 23 : H,
    chart.title,
    svg`${yGrid(y, yTicks(y, chart.y), m.left, W - m.right, chart.format)}${areas}${notes.under}
${xLabels(timeTicks(xs, x, narrow ? 4 : 8), H - m.bottom, { left: m.left, right: W - m.right })}
${below ? svg`<text y="${H + 13}" font-size="14" font-weight="600" fill="var(--ink)">${last.label}</text>` : null}
${labels}${notes.over}<g class="hits">${hits}</g>`,
  )
}
