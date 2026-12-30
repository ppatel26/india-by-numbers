import { scaleLinear } from 'd3-scale'
import { svg, attr, type Markup } from '~/lib/markup'
import { formatNumber } from '~/lib/format'
import { isPlace } from '~/lib/geography'
import { fillVar, textOn } from '~/lib/tokens'
import { FONT, REF_ROW, WIDTH, frame, refRows, tipAttr, valueRefs, type Gap, type Width } from './axes'
import { KEY_ROW, legend, legendRows, rowName } from './dots'
import { drawn, show, tipLine, type Of, type SeriesData } from './model'

/** Horizontal bars by category: one series, grouped series, or stacked to a total. */
export function renderBars(chart: Of<'bars'>, width: Width, inPanel = false): Markup {
  const series = drawn(chart)
  // The stored percentages are already rounded to two decimals. Use the counts for one-decimal labels.
  if (chart.slug === 'assembly-elections-2025-2026') {
    for (const s of series) for (const p of s.points) p.y = 100 * Number(p.row.seats_won) / Number(p.row.assembly_seats)
  }
  // Distinguish the denominator of the 2025 pair without renaming the CSV series.
  if (chart.slug === 'employment-by-industry') {
    for (const s of series) if (s.key.startsWith('all-')) s.label = `All, ${s.label}`
  }
  // Keep row emphasis consistent even if one panel plots fewer series than its neighbours.
  const rowBand = inPanel || series.length > 1
  const narrow = width !== 'wide'
  const W = WIDTH[width]
  const val = (s: SeriesData, k: string) => s.points.find((p) => p.x === k)
  const keys = chart.order
    ? [...chart.order]
    : [...new Set(series.flatMap((s) => s.points.map((p) => p.x)))].sort(
        (a, b) => (val(series[0]!, b)?.y ?? -Infinity) - (val(series[0]!, a)?.y ?? -Infinity),
      )
  const name = (k: string) => chart.labels?.[k] ?? rowName(k)
  if (chart.slug === 'trade-partners') {
    // The two columns use identical zero-based scales. Sum the source amounts before rounding.
    const amount = (n: number) => formatNumber(n, chart.format).text
    const headings = ['Exports', 'Imports']
    const rowH = narrow ? 40 : 34
    const first = narrow ? 145 : 195
    const col = narrow ? 76 : 298
    const end = (i: number) => first + (i + 1) * col - (narrow ? 10 : 26)
    const length = scaleLinear([0, Math.max(...series.flatMap(s => s.points.map(p => p.y!)))], [0, end(0) - first - (narrow ? 0 : 68)])
    const rows = keys.map((k, j) => {
      const flows = series.map(s => val(s, k)!.y!)
      const total = flows.reduce((a, b) => a + b, 0)
      const tip = () => [`${name(k)} · ${chart.punches.unit}`, ...flows.map((v, i) => `${headings[i]}: ${amount(v)}`), `Total: ${amount(total)}`].join('\n')
      return svg`<g class="row" transform="translate(0 ${28 + j * rowH})"${tipAttr(tip)}>
        <rect width="${W}" height="${rowH}" fill="transparent"/>
        <path d="M0 0H${W}" stroke="var(--grid)"/><text y="21">${name(k)}</text>
        ${flows.map((value, i) => svg`<rect x="${first + i * col}" y="${narrow ? 26 : 10}" height="${narrow ? 6 : 13}" width="${length(value)}" fill="${fillVar(series[i]!.color)}"/>
          <text x="${end(i)}" y="21" text-anchor="end">${amount(value)}</text>`)}
        <text x="${W - 2}" y="21" text-anchor="end" font-weight="700">${amount(total)}</text></g>`
    })
    return frame(width, 28 + rowH * keys.length, chart.title, svg`<g font-size="${narrow ? 14 : 16}" fill="var(--ink)">
      <g font-weight="600" fill="var(--slate)"><text y="17">Partner</text>
      ${headings.map((label, i) => svg`<text y="17" x="${end(i)}" text-anchor="end" fill="${fillVar(series[i]!.color)}">${label}</text>`)}
      <text x="${W - 2}" y="17" text-anchor="end">Total</text></g>${rows}</g>`)
  }
  const grouped = !chart.stacked && series.length > 1
  const barH = grouped ? 16 : 14
  // On phones the category name sits above its bars, so long names never clip.
  const above = narrow ? 18 : 0
  const rowH = (grouped ? series.length * barH + 10 : 22) + above
  const labelW = narrow ? 0 : Math.min(330, 16 + Math.max(...keys.map((k) => name(k).length)) * 8)
  // Put the series beside its bar unless the labels would crowd out the scale on a phone.
  const seriesW = grouped ? 18 + Math.max(...series.map(s => s.label.length)) * 8 : 0
  const direct = grouped && seriesW < W / 3
  const initials = series.map(s => s.label[0])
  const distinctInitials = new Set(initials).size === series.length
  const total = (k: string) => series.reduce((a, s) => a + (val(s, k)?.y ?? 0), 0)
  // A stack of counts or rupees prints its total at the bar end; a stack of shares adds to 100.
  const totals = chart.stacked && chart.format?.unit !== '%'
  const shownTotal = (k: string) => formatNumber(total(k), chart.format)
  const ys = series.flatMap((s) => s.points.flatMap((p) => (p.y === null ? [] : [p.y])))
  const max = chart.axis?.max ?? (chart.stacked ? Math.max(...keys.map(total)) : Math.max(...ys))
  const min = chart.axis?.min ?? (chart.stacked ? 0 : Math.min(0, ...ys))
  // A negative bar's value label hangs left of the bar: leave room for the longest one.
  const negRoom = Math.max(
    0,
    ...series.flatMap((s) => s.points.filter((p) => p.y !== null && p.y < 0).map((p) => show(chart, p, s).text.length * 7.3 + 8)),
  )
  // A positive bar's value label sits right of the bar: leave room for the longest one, in either
  // number mode ("₹7.91 lakh" beside "₹791,132").
  const posRoom = Math.max(
    0,
    ...series.flatMap((s) =>
      s.points.filter((p) => p.y !== null && p.y >= 0).map((p) => {
        const v = show(chart, p, s)
        return Math.max(v.text.length, v.alt?.length ?? 0) * 7.3 + 8
      }),
    ),
  )
  // Panels on one scale keep room for the label of the shared maximum, so a rupee is as long in each.
  const axisRoom = (() => {
    if (chart.axis?.max === undefined) return 0
    const v = formatNumber(chart.axis.max, series[0]?.format ?? chart.format)
    return Math.max(v.text.length, v.alt?.length ?? 0) * 7.3 + 8
  })()
  // A stack carries its values inside; only its total, if any, needs room at the right.
  const totalRoom = totals
    ? Math.max(...keys.map((k) => {
        const v = shownTotal(k)
        // The total is semibold, so each character is wider than in a value label.
        return Math.max(v.text.length, v.alt?.length ?? 0) * 8 + 8
      }))
    : 4
  const m = { top: 0, right: chart.stacked ? totalRoom : Math.max(narrow ? 52 : 64, posRoom, axisRoom), bottom: 8, left: labelW + negRoom + (direct ? seriesW : 0) }
  // A stack, or a panel on a range its caller set, fills the plot to its longest bar: no axis is drawn.
  const scale = scaleLinear().domain([min, max]).range([m.left, W - m.right])
  const x = chart.stacked || chart.axis ? scale : scale.nice()
  // These comparisons add mutually exclusive categories. Keep the parts
  // in their original rows and print the subtotal once beside the key.
  const subtotal = (s: SeriesData, keys: readonly string[]) =>
    formatNumber(keys.reduce((n, k) => n + val(s, k)!.y!, 0), chart.format).text
  const focus = chart.focus
  let summary = ''
  if (focus && chart.slug === 'land-possessed-by-farm-households') {
    summary = `Up to 0.40 ha: ${series.map(s => `${s.key === 'rural' ? 'all rural' : 'farm'} ${subtotal(s, focus)}`).join(' · ')}`
  } else if (focus && chart.slug === 'farm-loans-by-source') {
    summary = `Moneylenders combined: ${subtotal(series[0]!, focus.filter(k => k.endsWith('moneylender')))}`
  }
  // Name the reading order even when a long key wraps to several lines.
  const keyRows = series.length > 1 && !direct ? 1 + legendRows(series, W) : 0
  const refs = chart.slug === 'assembly-elections-2025-2026'
    ? chart.refs?.map(r => ({ ...r, label: `${r.label} seats` })) : chart.refs
  const refBand = refs?.length ? 18 + (refRows(refs, x) - 1) * REF_ROW : 0
  m.top = (keyRows ? 32 + (keyRows - 1) * KEY_ROW : 8) + refBand + (summary ? 24 : 0)
  const H = m.top + keys.length * rowH + m.bottom
  // On phones each name sits on its own line above its bars: lines across the plot skip it.
  const nameGaps: Gap[] = above ? keys.map((_, i): Gap => [m.top + i * rowH, m.top + i * rowH + above]) : []
  // Reference lines also break around value labels they would cross ("45.0%" by a majority line).
  const labelGaps: Gap[] = []

  const rows = keys.map((k, i) => {
    const y = m.top + i * rowH
    const tip = () => [chart.labels?.[k] ?? rowName(k, false), ...series.map((s) => tipLine(chart, s, val(s, k)))].join('\n')
    const hi = chart.highlight === k || chart.focus?.includes(k)
    const accent = rowBand ? undefined : hi ? 's1' : chart.focus ? 'other' : undefined
    const geo = chart.by === 'geography' && isPlace(k) && series.some(s => val(s, k)?.y != null) ? k : null
    const nameClass = attr('class', geo ? 'name' : null)
    const label = above
      ? svg`<text${nameClass} x="0" y="${y + 13}" font-size="14" font-weight="${hi ? 600 : 400}" fill="var(--ink)">${name(k)}</text>`
      : svg`<text${nameClass} x="${(direct ? labelW : m.left) - 8}" y="${y + rowH / 2 + 4}" text-anchor="end" font-size="14" font-weight="${hi ? 600 : 400}" fill="var(--ink)">${name(k)}</text>`
    const bandTop = y + above
    const bandH = rowH - above
    let base = 0
    const marks = series.map((s, j) => {
      const p = val(s, k)
      if ((!p || p.y === null) && chart.missing?.[k])
        return svg`<text x="${x(0) + 4}" y="${(grouped ? bandTop + 4 + j * barH : bandTop + (bandH - barH) / 2) + barH - 3}" font-family="${FONT.mono}" font-size="14" fill="var(--slate)">${chart.missing[k]!.toUpperCase()}</text>`
      if (!p || p.y === null) return null
      const v = show(chart, p, s)
      if (chart.stacked) {
        const x0 = x(base)
        base += p.y
        const w = x(base) - x0
        const ink = textOn(s.color)
        const length = Math.max(v.text.length, v.alt?.length ?? 0)
        // In a many-part stack even a large share may follow several hairline segments.
        // Name it in place rather than asking the reader to count stripes or match hues.
        const initial = series.length > 3 && distinctInitials ? initials[j] : ''
        const fits = (chars: number) => w > chars * 7.5 + 8
        const part = (series.length > 3 || chart.focus) && fits(s.label.length + 1 + length) ? s.label : initial
        const prefix = part && fits(part.length + 1 + length) ? `${part} ` : ''
        // A decimal point is narrower than a digit. A short percentage can fit
        // even when there's no space for a name or initial beside it.
        const text = fits(length) || (!v.alt && /^\d+\.\d%$/.test(v.text) && w >= length * 7.5 + 6)
          ? prefix + v.text : fits(1) ? initial : ''
        return svg`<rect x="${x0}" y="${bandTop + 3}" width="${w}" height="${bandH - 6}" fill="${fillVar(s.color)}"/>
${j > 0 && w >= 3 ? svg`<path d="M${x0 + 0.5} ${bandTop + 3}v${bandH - 6}" stroke="var(--paper)"/>` : null}
${text ? svg`<text x="${x0 + 4}" y="${bandTop + bandH / 2 + 4}" font-size="14" fill="${ink}"${attr('data-alt', fits(length) && v.alt ? prefix + v.alt : null)}>${text}</text>` : null}`
      }
      const by = grouped ? bandTop + 4 + j * barH : bandTop + (bandH - barH) / 2
      const fill = fillVar(chart.colors?.[k] ?? accent ?? s.color)
      const x0 = x(Math.min(0, p.y))
      const x1 = x(Math.max(0, p.y))
      const tw = Math.max(v.text.length, v.alt?.length ?? 0) * 7.3
      labelGaps.push(p.y >= 0 ? [by - 1, by + barH, x1 + 5, x1 + 5 + tw] : [by - 1, by + barH, x0 - 5 - tw, x0 - 5])
      const seriesLabel = direct ? svg`<text x="${labelW + seriesW - 8}" y="${by + (barH - 3) / 2 + 4}" text-anchor="end" font-size="14" fill="var(--slate)">${s.label}</text>` : null
      return svg`${seriesLabel}<rect x="${x0}" y="${by}" width="${x1 - x0}" height="${barH - 3}" fill="${fill}"/>
<text x="${(p.y >= 0 ? x1 : x0) + (p.y >= 0 ? 5 : -5)}" y="${by + (barH - 3) / 2 + 4}" text-anchor="${p.y >= 0 ? 'start' : 'end'}" font-size="14" fill="var(--ink)" paint-order="stroke" stroke="var(--paper)" stroke-width="3"${attr('data-alt', v.alt)}>${v.text}</text>`
    })
    const sum = totals && series.some((s) => val(s, k)?.y != null) ? shownTotal(k) : null
    const end = sum
      ? svg`<text x="${x(base) + 5}" y="${bandTop + bandH / 2 + 4}" font-size="14" font-weight="600" fill="var(--ink)"${attr('data-alt', sum.alt)}>${sum.text}</text>`
      : null
    // Don't obscure the majority line on the very row it explains.
    const band = chart.focus?.includes(k) && rowBand && !refs?.length ? svg`<rect y="${y}" width="${W}" height="${rowH}" fill="var(--band)"/>` : null
    return svg`<g class="row"${attr('data-geo', geo)}${attr('font-weight', hi ? 600 : null)}${tipAttr(tip)}>${band}${label}${marks}${end}</g>`
  })
  // Negative values hang from a zero line.
  const zero =
    min < 0
      ? svg`<path d="${keys.map((_, i) => `M${x(0)} ${m.top + i * rowH + above}V${m.top + (i + 1) * rowH}`).join('')}" stroke="var(--ink)" fill="none"/>`
      : null
  const key = keyRows ? svg`<text y="14" font-size="14" fill="var(--slate)">${grouped ? 'Top to bottom' : 'Left to right'}</text>
${legend(series, [], 14 + KEY_ROW, W, fillVar)}` : null
  const combined = summary && svg`<text y="${m.top - 12}" font-size="14" font-weight="600" fill="var(--ink)">${summary}</text>`
  return frame(width, H, chart.title, svg`${key}${combined}${valueRefs(refs, x, m.top - 4, H - m.bottom, [...nameGaps, ...labelGaps])}${zero}${rows}`)
}
