import { scaleLinear } from 'd3-scale'
import { INDIA, geoName, isPlace, place } from '~/lib/geography'
import { attr, svg, type Markup } from '~/lib/markup'
import { colorVar } from '~/lib/tokens'
import { FONT, REF_ROW, WIDTH, frame, refRows, tickLabels, tickWidth, tipAttr, valueRefs, type Width } from './axes'
import { drawn, seriesOf, show, tipLine, type Of, type SeriesData } from './model'

/**
 * Display name for a row key: a state slug, 'india', or a category as published. The one state
 * or UT name too long for a label column (Dadra and Nagar Haveli and Daman and Diu) uses its
 * short form.
 */
export const rowName = (key: string, fit = true): string => {
  if (!(key === INDIA || isPlace(key))) return key
  const name = geoName(key)
  return fit && name.length > 30 && key !== INDIA ? place(key).short.replace('-', '') : name
}

/** A label column wide enough for its longest name. */
export const nameColumn = (names: readonly string[], narrow: boolean): number =>
  Math.min(narrow ? 130 : 264, 16 + Math.max(...names.map((n) => n.length)) * 8)

export const legendItemWidth = (label: string): number => 30 + label.length * 7.6

/** Height of one legend row. */
export const KEY_ROW = 20

/** Legend entries in rows no wider than `maxW`: each entry's row and x. */
export function legendLayout<S extends { label: string }>(series: readonly S[], maxW = Infinity): { s: S; x: number; row: number }[] {
  let x = 0
  let row = 0
  return series.map((s) => {
    const w = legendItemWidth(s.label)
    if (x > 0 && x + w - 14 > maxW) {
      row++
      x = 0
    }
    const at = { s, x, row }
    x += w
    return at
  })
}

/** Rows a legend takes at this width. */
export const legendRows = (series: readonly { label: string }[], maxW = Infinity): number => Math.max(0, ...legendLayout(series, maxW).map((e) => e.row + 1))

/** `paint` colours the swatch: bars pass `fillVar`, so the swatch matches the softened ink fill. */
export function legend(series: readonly SeriesData[], hollow: readonly string[] = [], y = 12, maxW = Infinity, paint = colorVar): Markup {
  return svg`<g class="key">${legendLayout(series, maxW).map(({ s, x: at, row }) => {
    const ring = hollow.includes(s.key)
    const ly = y + row * KEY_ROW
    return svg`<circle cx="${at + 6}" cy="${ly - 4}" r="5" fill="${ring ? 'var(--paper)' : paint(s.color)}" stroke="${paint(s.color)}" stroke-width="1.5"/>
<text x="${at + 16}" y="${ly}" font-size="14" fill="var(--ink)">${s.label}</text>`
  })}</g>`
}

/** Phone row names: common words shortened, then cut to `max` characters. */
const WORDS: readonly (readonly [RegExp, string])[] = [
  [/\bNorth\b/g, 'N'],
  [/\bSouth\b/g, 'S'],
  [/\bEast\b/g, 'E'],
  [/\bWest\b/g, 'W'],
  [/\bInterior\b/g, 'Int.'],
  [/\bPradesh\b/g, 'Pr.'],
  [/\band\b/g, '&'],
]
export function fitRow(key: string, max: number): string {
  if (key === INDIA || isPlace(key)) {
    const name = geoName(key)
    return name.length > max && key !== INDIA ? place(key).short.replace('-', '') : name
  }
  if (key.length <= max) return key
  const short = WORDS.reduce((t, [re, to]) => t.replace(re, to), key)
  return short.length <= max ? short : `${short.slice(0, max - 1).trimEnd()}…`
}

/** One shared scale, with a separate line for each pair of survey rounds. */
export function renderDots(chart: Of<'dots'>, width: Width): Markup {
  const series = drawn(chart)
  const narrow = width !== 'wide'
  const W = WIDTH[width]
  // Equal values must still show both measures, even without a time comparison.
  const hollow = chart.hollow ?? (series.length === 2 ? [series[1]!.key] : [])
  const keys = chart.order ? [...chart.order] : [...new Set(series.flatMap((s) => s.points.map((p) => p.x)))]
  const val = (s: SeriesData, k: string) => s.points.find((p) => p.x === k)
  const first = seriesOf(chart).find((s) => s.key === chart.sortBy) ?? series[0]!
  // India is a reference, never ranked among the states: a chart by state keeps India first.
  const pin = chart.pin ?? ((chart.by ?? 'geography') === 'geography' && keys.includes(INDIA) ? [INDIA] : [])
  const rank = (k: string) => (pin.includes(k) ? Infinity : (val(first, k)?.y ?? -Infinity))
  if (!chart.order) keys.sort((a, b) => rank(b) - rank(a))
  // Say which series sets the order; with two years or two sexes the reader cannot tell.
  // Only when that series has every row; rows split across series keep their own order.
  const sorts = !chart.order && keys.every((k) => pin.includes(k) || val(first, k)?.y != null)
  // "Ranked by women", but "Ranked by CPI": a leading capital stays only on an acronym.
  const by = /^[A-Z][a-z]/.test(first.label) ? first.label[0]!.toLowerCase() + first.label.slice(1) : first.label
  const ranked = sorts && (series.length > 1 || first.hidden) ? `Ranked by ${chart.slug === 'internet-use-women-and-men' ? 'overall use' : by}` : ''
  // Three or more values can't share a line without hiding one another. Pair survey rounds
  // only when the labels name the same subject and the marks are a ring and a dot.
  const exclusive = series.length > 2 && keys.every(k => series.filter(s => val(s, k)?.y != null).length <= 1)
  const split = series.length > 2 && !exclusive
  const period = /, (\d{4}[-–]\d{2})$/
  const subjects = split ? [...Map.groupBy(series, s => s.label.replace(period, ''))] : []
  const rounds = [true, false].map(ring => {
    const dates = new Set(series.filter(s => hollow.includes(s.key) === ring).map(s => s.label.match(period)?.[1]))
    return { ring, date: dates.size === 1 ? [...dates][0] : undefined }
  }).sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''))
  const paired = split && rounds.every(r => r.date) && subjects.every(([, group]) => group.length === 2 && group.filter(s => hollow.includes(s.key)).length === 1)
  const lanes = paired ? subjects : split ? series.map(s => [s.label, [s]] as const) : [['', series] as const]
  const laneW = split ? nameColumn(lanes.map(([name]) => name), narrow) + 12 : 0
  // On long plots the ticks may be several screens away. Keep printed values aligned by
  // marker, not by size: a fall and a rise can look identical when their dots nearly coincide.
  const numberW = split ? 12 + Math.max(paired ? 62 : 0, ...series.flatMap(s => s.points.flatMap(p => p.y == null ? [] : [tickWidth(show(chart, p, s))]))) : 0
  // The key wraps to the width. "Ranked by" sits at the right of a one-row key when it fits,
  // else on its own line under the key.
  const keyRows = split ? 0 : legendRows(series, W)
  const keyWidth = series.reduce((w, s) => w + legendItemWidth(s.label), 0)
  const ownLine = !!ranked && (split || keyRows > 1 || keyWidth + ranked.length * 6.6 + 24 > W)
  const label = (k: string) => chart.labels?.[k] ?? (narrow && isPlace(k) ? fitRow(k, 16) : rowName(k))
  const above = (narrow && split) || keys.some((k) => label(k).length > (narrow ? 16 : exclusive ? 40 : 34))
  const rowH = (above ? 42 : 22) + (lanes.length - 1) * 20 + (split ? 6 : 0)
  const names = above ? 0 : exclusive && !narrow ? 304 : nameColumn(keys.map(label), narrow)
  const m = { top: 0, right: 24 + (paired ? 2 : 1) * numberW, bottom: 28, left: names + laneW + (above && !split ? 24 : 0) }
  const all = series.flatMap((s) => s.points.flatMap((p) => (p.y === null ? [] : [p.y])))
  const refVals = (chart.refs ?? []).map((r) => r.value)
  // A dot's position carries the value, so the axis need not start at zero.
  const lo = chart.axis?.min ?? Math.min(...all, ...refVals)
  const hi = chart.axis?.max ?? Math.max(...all, ...refVals)
  const x = scaleLinear().domain([lo, hi]).nice().range([m.left, W - m.right])
  // Reference labels that would touch take a second row.
  m.top = 40 + (keyRows - 1) * KEY_ROW + (ownLine ? 16 : 0) + Math.max(0, refRows(chart.refs, x) - 1) * REF_ROW
  // A saved plot has no tooltips. Give only the rows in the finding room for direct values.
  let bottom = m.top
  const layoutRows = keys.map(k => {
    const top = bottom
    const labelValues = !split && !exclusive && chart.focus?.includes(k)
    const height = rowH + (labelValues ? 18 : 0)
    bottom += height
    return { k, top, height, labelValues }
  })
  const H = bottom + m.bottom
  // Fit the full unit on the last tick. Keep a regular step in both number systems.
  const layout = (count: number) => {
    const ticks = x.ticks(count)
    const format = tickLabels(ticks, chart.format)
    return ticks.map((t) => {
      const value = format(t, t === ticks.at(-1))
      const half = tickWidth(value) / 2
      const center = Math.max(half, Math.min(x(t), W - half))
      return { t, value, center, left: center - half, right: center + half }
    })
  }
  let count = narrow ? 4 : 6
  let ticks = layout(count)
  while (count > 1 && ticks.some((t, i) => i && t.left < ticks[i - 1]!.right + 8)) ticks = layout(--count)
  const grid = svg`<g class="x-grid">${ticks.map(({ t, value, center }) => svg`<line x1="${x(t)}" x2="${x(t)}" y1="${m.top - 6}" y2="${H - m.bottom}" stroke="var(--grid)"/>
<text x="${center}" y="${H - m.bottom + 16}" text-anchor="middle" font-family="${FONT.mono}" font-size="14" fill="var(--slate)"${attr('data-alt', value.alt)}>${value.text}</text>`)}</g>`

  // When every row has a direct value, a solid band would hide the reference line.
  const allLabelled = layoutRows.every(row => row.labelValues)
  const rows = layoutRows.map(({ k, top, height, labelValues }) => {
    const highlighted = k === INDIA || (!allLabelled && chart.focus?.includes(k))
    const tip = () => [chart.labels?.[k] ?? rowName(k, false), ...series.map((s) => tipLine(chart, s, val(s, k)))].join('\n')
    const name = svg`<text class="name" x="${above ? 0 : names - 8}" y="${top + (above ? 13 : height / 2 + 4)}" text-anchor="${above ? 'start' : 'end'}" font-size="14" font-weight="${highlighted ? 600 : 400}" fill="var(--ink)" paint-order="stroke" stroke="var(--paper)" stroke-width="3">${label(k)}</text>`
    const marks = lanes.map(([subject, group], j) => {
      const y = top + (above ? 29 : split ? 14 : 11) + j * 20 + (labelValues ? 18 : 0)
      const vs = group.flatMap(s => {
        const p = val(s, k)
        return p?.y == null ? [] : [{ s, p, cx: x(p.y), ring: hollow.includes(s.key) }]
      })
      const xs = vs.map(v => v.cx)
      const values = labelValues ? vs.toSorted((a, b) => a.cx - b.cx).map(({ s, p, cx }) => {
        // The axis already names the scale. Repeating it pushes the labels away from their dots.
        const format = s.format ?? chart.format
        const value = show(chart, p, format?.suffix === ' billion' ? { format: { ...format, unit: '', suffix: '' } } : s)
        // The national dots almost coincide. Only state and UT registration levels are capped.
        if (chart.slug === 'registration-of-births-and-deaths-by-state') {
          if (k === INDIA) value.text = `${s.label} ${value.text}`
          else if (p.note?.includes('exceed the estimate')) value.text += ' (capped)'
        }
        // When the ring and dot overlap, their order no longer identifies the survey round.
        const date = xs.length === 2 && Math.abs(xs[0]! - xs[1]!) < 12 && s.label.match(/\b\d{4}(?:[-–]\d{2})?$/)?.[0]
        const v = date ? { text: `${date}: ${value.text}`, alt: value.alt && `${date}: ${value.alt}` } : value
        const half = tickWidth(v) / 2
        return { v, half, at: Math.max(names + half, Math.min(cx, W - half - 2)) }
      }) : []
      const [a, b] = values
      if (a && b) {
        const gap = a.half + b.half + 8
        const shift = Math.max(0, (gap - (b.at - a.at)) / 2)
        a.at = Math.max(names + a.half, Math.min(a.at - shift, W - b.half - 2 - gap))
        b.at = Math.max(b.at, a.at + gap)
      }
      const labels = values.map(({ v, at }) => svg`<text x="${at}" y="${y - 12}" text-anchor="middle" font-size="14" fill="var(--ink)"${attr('data-alt', v.alt)}>${v.text}</text>`)
      // Draw the larger, open ring first so a coincident filled dot cannot hide it.
      const dots = vs.sort((a, b) => Number(b.ring) - Number(a.ring)).map(({ s, p, cx, ring }) => {
        const dot = svg`<circle cx="${cx}" cy="${y}" r="${ring ? 6.5 : 4}" fill="${ring ? 'var(--paper)' : colorVar(s.color)}" stroke="${ring ? colorVar(s.color) : 'var(--paper)'}" stroke-width="1.5"/>`
        if (!exclusive && !split) return dot
        const v = show(chart, p, s)
        const at = exclusive ? cx + (cx > W / 2 ? -10 : 10) : W - 2 - (paired && ring === rounds[0]!.ring ? numberW : 0)
        const prefix = exclusive ? `${s.label.split(':')[0]} ` : ''
        return svg`${dot}<text x="${at}" y="${y + 4}" text-anchor="${exclusive && cx <= W / 2 ? 'start' : 'end'}" font-size="14" fill="var(--ink)" paint-order="stroke" stroke="var(--paper)" stroke-width="3"${attr('data-alt', v.alt && prefix + v.alt)}>${prefix}${v.text}</text>`
      })
      const lane = subject ? svg`<text x="${names + laneW - 8}" y="${y + 4}" text-anchor="end" font-size="14" fill="var(--slate)">${subject}</text>` : null
      // A connector would suggest a measured change across incompatible methods.
      const connect = xs.length > 1 && !chart.status?.includes('Method break')
      return svg`${lane}${connect ? svg`<line x1="${Math.min(...xs)}" x2="${Math.max(...xs)}" y1="${y}" y2="${y}" stroke="var(--other-line)"/>` : null}
${dots}${labels}`
    })
    return svg`<g class="row" data-geo="${k}" ${tipAttr(tip)}>${highlighted ? svg`<rect x="0" y="${top}" width="${W}" height="${height}" fill="var(--band)"/>` : null}
${exclusive && above && svg`<path d="M0 ${top + height - 2}H${W}" stroke="var(--rule)"/>`}
${isPlace(k) ? svg`<a href="/states/${k}/">${name}</a>` : name}
${marks}</g>`
  })
  const rankText = ranked ? svg`<text x="${ownLine ? 0 : W}" y="${ownLine ? 12 + keyRows * KEY_ROW - 2 : 12}" text-anchor="${ownLine ? 'start' : 'end'}" font-size="14" fill="var(--slate)">${ranked}</text>` : null
  const heads = paired ? rounds.map(({ ring, date }, i) => {
    const at = W - 2 - (i === 0 ? numberW : 0)
    return svg`<circle cx="${at - 58}" cy="${m.top - 12}" r="4" stroke="var(--ink)" fill="${ring ? 'var(--paper)' : 'var(--ink)'}"/>
<text x="${at}" y="${m.top - 8}" text-anchor="end" font-size="14" fill="var(--ink)">${date}</text>`
  }) : null
  return frame(width, H, chart.title, svg`${keyRows ? legend(series, hollow, 12, W) : null}${heads}${rankText}${grid}${valueRefs(chart.refs, x, m.top - 6, H - m.bottom)}${rows}`)
}
