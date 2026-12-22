import { scaleLinear } from 'd3-scale'
import { fmt } from '~/lib/format'
import { svg, type Markup } from '~/lib/markup'
import { colorVar } from '~/lib/tokens'
import { FONT, WIDTH, frame, tipAttr, type Width } from './axes'
import type { Point } from '~/lib/data'
import { seriesOf, type Of, type SeriesData } from './model'

/** Age pyramid: each bar is the group's share of the whole population. Youngest at the bottom. */
export function renderPyramid(chart: Of<'pyramid'>, width: Width): Markup {
  const [left, right] = seriesOf(chart) as [SeriesData, SeriesData]
  const narrow = width === 'narrow'
  const W = WIDTH[width]
  const groups = left.points.map((p) => p.x)
  const total = [...left.points, ...right.points].reduce((a, p) => a + (p.y ?? 0), 0)
  const share = (y: number | null) => ((y ?? 0) / total) * 100
  const max = Math.max(...[...left.points, ...right.points].map((p) => share(p.y)))
  const rowH = 17
  const mid = W / 2
  // Keep the same bar scale across periods, including those without a comparison.
  const gutter = 46
  const ageX = chart.focus?.length ? mid - 21 : mid
  const m = { top: 32, bottom: 26 }
  const H = m.top + groups.length * rowH + m.bottom
  const x = scaleLinear().domain([0, Math.max(max, chart.max ?? 0)]).nice().range([0, mid - gutter - 8])
  const rows = [...groups].reverse().map((g, i) => {
    const y = m.top + i * rowH
    const l = left.points.find((p) => p.x === g)
    const r = right.points.find((p) => p.x === g)
    const line = (s: SeriesData, p: Point | undefined) =>
      `${s.label}: ${fmt(share(p?.y ?? null), { decimals: 2, unit: '%' })} (${p?.y != null ? fmt(p.y, { scale: 'lakh' }) : 'no data'})`
    const focus = chart.focus?.includes(g)
    const combined = focus && l?.y != null && r?.y != null ? `${+share(l.y + r.y).toFixed(1)}%` : ''
    const tip = () => `Age ${g}\n${line(left, l)}\n${line(right, r)}${combined ? `\nBoth sexes: ${combined}` : ''}`
    return svg`<g class="row"${tipAttr(tip)}><g opacity="${chart.focus?.length && !focus ? 0.55 : 1}">
<rect x="${mid - gutter - x(share(l?.y ?? null))}" y="${y + 1}" width="${x(share(l?.y ?? null))}" height="${rowH - 2}" fill="${colorVar(left.color)}"/>
<rect x="${mid + gutter}" y="${y + 1}" width="${x(share(r?.y ?? null))}" height="${rowH - 2}" fill="${colorVar(right.color)}"/>
</g><text x="${ageX}" y="${y + rowH - 4}" text-anchor="middle" font-family="${FONT.mono}" font-size="14" fill="${focus ? 'var(--ink)' : 'var(--slate)'}">${g}</text>
${combined && svg`<text x="${mid + 23}" y="${y + rowH - 4}" text-anchor="middle" font-size="14" font-weight="600" fill="var(--ink)">${combined}</text>`}</g>`
  })
  const ticks = x.ticks(narrow ? 2 : 4)
  const axis = ticks.map((t) => svg`<text x="${mid - gutter - x(t)}" y="${H - 8}" text-anchor="middle" font-family="${FONT.mono}" font-size="14" fill="var(--slate)">${t}%</text>
<text x="${mid + gutter + x(t)}" y="${H - 8}" text-anchor="middle" font-family="${FONT.mono}" font-size="14" fill="var(--slate)">${t}%</text>`)
  // Name each side above its bars, so the halves still read in monochrome.
  const center = (mid - gutter) / 2
  const headings = svg`<g text-anchor="middle" font-size="14" fill="var(--ink)" font-weight="600">
<text x="${center}" y="14">${left.label}</text><text x="${W - center}" y="14">${right.label}</text></g>`
  const caption = chart.focus?.length
    ? svg`<g text-anchor="middle" font-size="14" fill="var(--slate)"><text x="${ageX}" y="14">Age</text><text x="${mid + 23}" y="14">Both</text></g>`
    : svg`<text x="${mid}" y="14" text-anchor="middle" font-size="14" fill="var(--slate)">Age</text>`
  return frame(width, H, chart.title, svg`${headings}${caption}${rows}${axis}`)
}
