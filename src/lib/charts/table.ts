/** Every chart's values as a table: the Table view and the CSV download. */
import { csvFormatRows } from 'd3-dsv'
import type { Chart } from '~/content/types'
import { select, toNumber, type Point } from '~/lib/data'
import { decimalsOf, fmt, formatNumber, type Shown } from '~/lib/format'
import { INDIA, isPlace, places } from '~/lib/geography'
import { seq, type Token } from '~/lib/tokens'
import { rowName } from './dots'
import { estimatePeriod, gapDecimals, gapFormat, seriesOf, standing, statesOf, type Of, type SeriesData } from './model'
import { checkFlows, nodeName } from './flows'
import { scatterData } from './scatter'
import { changeFormat, slopeRows } from './slope'
import { isShares, shareText, treemapData } from './treemap'

export interface Cell {
  shown: Shown
  /** The value as published, for the CSV. Empty when there is none. */
  raw: string
  /** Heat-table colour for this cell. */
  fill?: Token
  note?: string
  empty?: 'No data' | 'Not applicable'
}

export interface TableModel {
  columns: string[]
  rows: { key: string; head: string; cells: Cell[]; missingReason?: string }[]
}

const none: Cell = { shown: { text: '–' }, raw: '', empty: 'No data' }
const dash: Cell = { shown: { text: '–' }, raw: '', empty: 'Not applicable' }

function measure(chart: Chart, s: SeriesData): string {
  const panel = 'panels' in chart && chart.panels?.find(p => p.series.includes(s.key))
  if (!panel) return s.label
  if (panel.tableLabel && panel.series.length === 1) return panel.tableLabel
  const name = panel.tableLabel ?? panel.label
  return name === s.label ? name : `${name}: ${s.label}`
}

/** Keep raw precision for sorting and downloads. Round long decimal tails only for display. */
function cell(chart: Chart, p: Point | undefined, s?: SeriesData): Cell {
  if (!p || p.y === null) return p?.note ? { ...none, note: p.note } : none
  const format = s?.format ?? chart.format
  const decimals = decimalsOf(p.raw) > 4 ? format?.decimals ?? 2 : undefined
  const v = formatNumber(p.y, { ...format, decimals, scale: 'none' }, p.raw)
  return { shown: v, raw: p.raw, note: p.note }
}

export function tableOf(chart: Chart): TableModel {
  switch (chart.kind) {
    case 'states':
      return statesTable(chart)
    case 'table':
      return plainTable(chart)
    case 'scatter':
      return scatterTable(chart)
    case 'slope':
      return slopeTable(chart)
    case 'treemap':
      return treemapTable(chart)
    case 'sankey':
      return sankeyTable(chart)
    case 'line':
    case 'columns':
    case 'area': {
      // One column per measure: series with the same panel and label (one measure on two
      // bases, or two survey designs) share a column, since their periods do not overlap.
      const series = seriesOf(chart)
      const groups = new Map<string, SeriesData[]>()
      for (const s of series) {
        const name = measure(chart, s)
        groups.set(name, [...(groups.get(name) ?? []), s])
      }
      const xs = [...new Map(series.flatMap((s) => s.points).map((p) => [p.x, p])).values()].sort((a, b) => b.t - a.t)
      const at = (g: SeriesData[], x: string) => {
        const s = g.find((se) => se.points.some((p) => p.x === x && p.y !== null)) ?? g[0]!
        return cell(chart, s.points.find((p) => p.x === x), s)
      }
      return {
        columns: ['Period', ...groups.keys()],
        rows: xs.map((x) => ({ key: x.x, head: x.label, cells: [...groups.values()].map((g) => at(g, x.x)) })),
      }
    }
    case 'dots':
    case 'bars':
    case 'pyramid': {
      const series = seriesOf(chart)
      const categories = chart.kind === 'pyramid' ? undefined : chart
      const keys = categories?.order ? [...categories.order] : [...new Set(series.flatMap((s) => s.points.map((p) => p.x)))]
      // India comes first, as in the chart: a reference, not one of the states.
      if (chart.kind === 'dots' && keys.includes(INDIA)) keys.sort((a, b) => Number(b === INDIA) - Number(a === INDIA))
      const label = (k: string) => categories?.labels?.[k] ?? rowName(k, false)
      const head = categories?.rowHead ?? (chart.kind === 'pyramid' ? 'Age group' : chart.kind === 'dots' && (chart.by ?? 'geography') === 'geography' ? 'State or UT' : 'Category')
      const seats = chart.kind === 'bars' && chart.series.every(s => s.note === 'seats_label')
      const headings = series.map(s => {
        if (seats) {
          const { period, assembly_seats } = s.points[0]!.row
          return `${s.label} ${period}, ${assembly_seats} seats`
        }
        return series.some(other => other !== s && other.label === s.label) ? measure(chart, s) : s.label
      })
      return {
        columns: [seats ? 'Party' : head, ...headings],
        rows: keys.map((key) => {
          const cells = series.map(s => {
            const p = s.points.find(p => p.x === key)
            if (!p && !categories?.missing?.[key]) return dash
            const value = cell(chart, p, s)
            if (seats && p?.y != null) return { raw: value.raw, shown: { text: `${value.shown.text} (${p.row.seats_won})` } }
            return value
          })
          return { key, head: label(key), cells, missingReason: cells.some(c => c.empty) ? categories?.missing?.[key] : undefined }
        }),
      }
    }
  }
}

function statesTable(chart: Of<'states'>): TableModel {
  const data = statesOf(chart)
  const india = data.india
  const d = gapDecimals(data)
  const rows = [
    ...(india ? [{ key: INDIA, head: 'India', pt: india }] : []),
    ...data.values.map((v) => ({ key: v.place.slug, head: v.place.name, pt: v.pt })),
  ]
  const mixedPeriods = !!india?.row.estimate_basis
  const gapCol = !chart.total && india?.y != null && !mixedPeriods
  const rankCol = !chart.noRank
  const ciCol = rows.some((r) => r.pt?.interval)
  const interval = (p?: Point): Cell => (p?.interval ? { shown: { text: `${fmt(p.interval[0], chart.format)} to ${fmt(p.interval[1], chart.format)}` }, raw: p.interval.join(' to ') } : none)
  const projections = chart.data.file === 'population/population-growth-by-state-2011-2026.csv'
  const elections = chart.data.file === 'elections/women-mlas-by-state.csv'
  const extra = projections ? ['2011 base, thousands', '2026 projection, thousands'] : elections ? ['Election year'] : mixedPeriods ? ['Period'] : []
  return {
    columns: ['State or UT', chart.punches.unit, ...extra, ...(ciCol ? ['95% interval'] : []), ...(gapCol ? ['Gap from India'] : []), ...(rankCol ? [`Rank (of ${data.values.filter((v) => v.pt?.y != null).length})`] : [])],
    rows: rows.map((r) => {
      const has = r.pt && r.pt.y !== null
      const gap = has && india?.y != null && r.key !== INDIA ? +(r.pt!.y! - india.y).toFixed(d) : null
      const st = r.key === INDIA ? undefined : standing(data, r.key)
      const rank = st && { rank: chart.better === 'low' ? st.bottom : st.top }
      const value = cell(chart, r.pt)
      const details: Cell[] = []
      if (projections) {
        // extend_population.py publishes both counts in the note, not in separate fields.
        const counts = value.note?.match(/^2011 base: ([\d,]+) thousand\. 2026 projection: ([\d,]+) thousand\.$/)
        if (counts) value.note = undefined
        for (const count of [counts?.[1], counts?.[2]]) {
          const raw = count?.replaceAll(',', '')
          details.push(raw ? { raw, shown: formatNumber(Number(raw), { scale: 'none' }) } : none)
        }
      } else if (elections || mixedPeriods) {
        const year = elections ? r.pt?.row.election_year : estimatePeriod(r.pt)
        if (year) value.note = undefined
        details.push(year ? { raw: year, shown: { text: year } } : dash)
      }
      const absent = r.key === INDIA ? dash : none
      return {
        key: r.key,
        head: r.head,
        missingReason: !has ? chart.missing?.[r.key] : undefined,
        cells: [
          value, ...details,
          ...(ciCol ? [interval(r.pt)] : []),
          ...(!gapCol ? [] : [gap === null ? absent : { shown: { text: (gap > 0 ? '+' : '') + fmt(gap, gapFormat(chart.format, d)) }, raw: gap.toFixed(d) }]),
          ...(!rankCol ? [] : [rank ? { shown: { text: String(rank.rank) }, raw: String(rank.rank) } : absent]),
        ],
      }
    }),
  }
}

/** India first, then every state and UT: both values, or the reason there is no point. */
function scatterTable(chart: Of<'scatter'>): TableModel {
  const { sx, sy } = scatterData(chart)
  const at = (s: SeriesData, k: string) => s.points.find((p) => p.x === k)
  const keys = [INDIA, ...places.map((p) => p.slug)].filter((k) => k !== INDIA || at(sx, k) || at(sy, k))
  return {
    columns: ['State or UT', sx.label, sy.label],
    rows: keys.map((key) => {
      const points = [sx, sy].map(s => ({ s, p: at(s, key) }))
      const missingReason = points.some(({ p }) => p?.y == null) ? chart.missing?.[key] : undefined
      return {
        key,
        head: rowName(key, false),
        missingReason,
        cells: points.map(({ s, p }) => cell(chart, p, s)),
      }
    }),
  }
}

/** Both periods and the change between them: a derived value, to the published digits. */
function slopeTable(chart: Of<'slope'>): TableModel {
  const { a, b, rows } = slopeRows(chart)
  const d = Math.max(0, ...rows.flatMap((r) => [decimalsOf(r.a?.raw ?? ''), decimalsOf(r.b?.raw ?? '')]))
  const f = changeFormat(a.format ?? chart.format, d)
  const shown = new Set(rows.map((r) => r.key))
  const all = [...rows, ...places.filter((p) => !shown.has(p.slug)).map((p) => ({ key: p.slug, a: undefined, b: undefined, change: undefined }))]
  return {
    columns: ['State or UT', a.label, b.label, 'Change'],
    rows: all.map((r) => ({
      key: r.key,
      head: rowName(r.key, false),
      missingReason: r.change === undefined ? chart.missing?.[r.key] : undefined,
      cells: [
        cell(chart, r.a, a),
        cell(chart, r.b, b),
        r.change === undefined ? none : { shown: { text: fmt(r.change, f) }, raw: r.change.toFixed(d) },
      ],
    })),
  }
}

/** Every part with its exact value and its share of the total, then the published total. */
function treemapTable(chart: Of<'treemap'>): TableModel {
  const data = treemapData(chart)
  const all = data.series.points
  // Values that are already shares of 100 need no share column.
  const shares = isShares(chart, data.total)
  const group = (p: Point) => (chart.parent ? (chart.parent.groups[p.row[chart.parent.column] ?? ''] ?? '') : '')
  const rows = all.map((p) => ({
    key: p.x,
    head: chart.labels?.[p.x] ?? p.x,
    cells: [
      ...(chart.parent ? [group(p) ? { shown: { text: group(p) }, raw: group(p) } : dash] : []),
      cell(chart, p, data.series),
      ...(shares ? [] : [p.y === null ? none : { shown: { text: shareText(p.y, data.total) }, raw: ((p.y / data.total) * 100).toFixed(1) }]),
    ],
  }))
  const pub = data.published
  const hidden = seriesOf(chart).find((s) => s.hidden)
  return {
    columns: [chart.rowHead ?? 'Part', ...(chart.parent ? ['Part of'] : []), data.series.label, ...(shares ? [] : ['Share of the total'])],
    rows: [
      ...rows,
      ...(pub && hidden ? [{ key: 'total', head: hidden.label, cells: [...(chart.parent ? [{ shown: { text: '' }, raw: '' }] : []), cell(chart, pub, hidden), ...(shares ? [] : [{ shown: { text: '' }, raw: '' }])] }] : []),
    ],
  }
}

/** One row per flow: from, to, value. */
function sankeyTable(chart: Of<'sankey'>): TableModel {
  const flows = checkFlows(chart)
  // The values as published, in the data file's unit (₹ crore), not scaled for the chart.
  const unit = flows[0]?.row.unit?.replace(/^Rs\b/, '₹') || chart.punches.unit
  return {
    columns: ['From', 'To', unit],
    rows: flows.map((f) => {
      const v = formatNumber(f.value, { scale: 'none' }, f.raw)
      const note = f.row.derived === 'derived' ? 'Calculated from the published figures' : undefined
      return {
        key: `${f.from}|${f.to}`,
        head: nodeName(chart, f.from),
        cells: [{ shown: { text: nodeName(chart, f.to) }, raw: nodeName(chart, f.to) }, { shown: v, raw: f.raw, note }],
      }
    }),
  }
}

function plainTable(chart: Of<'table'>): TableModel {
  const picked = select(chart.data)
  const keys = [...new Set(picked.map((r) => r[chart.by]!))]
  return {
    columns: [chart.rowHead ?? (chart.by === 'geography' ? 'State or UT' : chart.by), ...chart.columns.map((c) => c.label)],
    rows: keys.map((k) => ({
      key: k,
      // The one very long UT name uses its short form, so the row does not wrap to four lines.
      head: rowName(k),
      cells: chart.columns.map((c) => {
        const r = picked.find((row) => row[chart.by] === k && Object.entries(c.where ?? {}).every(([col, v]) => (typeof v === 'string' ? row[col] === v : v.includes(row[col]!))))
        const raw = r?.[c.y ?? c.key]?.trim() ?? ''
        if (!raw) return none
        // Table columns may hold text, such as a party name.
        const n = /^-?[\d,]*\.?\d+$/.test(raw) ? toNumber(raw)! : null
        const shown = n === null ? { text: c.text?.[raw] ?? raw } : formatNumber(n, c.format ?? chart.format, raw)
        return { shown, raw, fill: n === null || !chart.bins ? undefined : heat(chart.bins, n) }
      }),
    })),
  }
}

export type SortDirection = 'ascending' | 'descending'

/** A column the reader can sort: the direction of the first click and each row's sort key ('' sorts last). */
export interface SortColumn {
  first: SortDirection
  keys: string[]
}

/** Rows that keep their place when the table sorts: India leads as the reference, a published total ends. */
export const pinOf = (chart: Chart, key: string): 'top' | 'bottom' | undefined =>
  key === INDIA ? 'top' : chart.kind === 'treemap' && key === 'total' ? 'bottom' : undefined

/** A table this short reads at a glance; sorting adds nothing. */
const SORT_MIN_ROWS = 6

/**
 * Which columns of a chart's Table view sort, by column. A value column sorts when every value
 * it holds is a number: largest first, or rank 1 first. Text columns (an interval, a party, a
 * parent group) do not. The row heads sort when they are states and UTs (A to Z) or periods
 * (oldest first, since the table opens newest first); categories keep the chart's order.
 */
export function sortOf(chart: Chart, t: TableModel): (SortColumn | undefined)[] {
  const rows = t.rows.filter((r) => !pinOf(chart, r.key))
  const off = t.columns.map(() => undefined)
  if (rows.length < SORT_MIN_ROWS) return off
  const time = chart.kind === 'line' || chart.kind === 'columns' || chart.kind === 'area'
  const placeRows = rows.every((r) => isPlace(r.key))
  const head: SortColumn | undefined = time
    ? { first: 'ascending', keys: t.rows.map((_, i) => String(t.rows.length - i)) }
    : placeRows
      ? { first: 'ascending', keys: t.rows.map((r) => r.head) }
      : undefined
  const values = t.columns.slice(1).map((label, i): SortColumn | undefined => {
    const raws = t.rows.map((r) => r.cells[i]!.raw.trim())
    const nums = raws.map((raw) => (raw === '' ? null : Number(raw.replace(/,/g, ''))))
    if (nums.some((n) => Number.isNaN(n)) || nums.filter((n) => n !== null).length < 2) return undefined
    return { first: /^Rank\b/.test(label) ? 'ascending' : 'descending', keys: nums.map((n) => (n === null ? '' : String(n))) }
  })
  return [head, ...values]
}

/** The ramp colour for a value, given bin edges low to high. */
export const heat = (edges: readonly number[], v: number): Token => {
  const i = edges.filter((e) => v >= e).length
  return seq[Math.round((i * (seq.length - 1)) / edges.length)]!
}

/** One row per published value: who or what, when, the value as published, its unit, status and note. */
function observations(chart: Chart): { entity: string; series: string; pt: Point; y?: string; suffix?: string }[] {
  if (chart.kind === 'states') {
    const d = statesOf(chart)
    return [...(d.india ? [{ entity: 'India', series: chart.short, pt: d.india }] : []), ...d.values.flatMap((v) => (v.pt ? [{ entity: v.place.name, series: chart.short, pt: v.pt }] : []))]
  }
  if (chart.kind === 'sankey')
    return checkFlows(chart).map((f) => ({ entity: nodeName(chart, f.from), series: `To ${nodeName(chart, f.to)}`, pt: { x: `${f.from}|${f.to}`, label: '', t: NaN, y: f.value, raw: f.raw, row: f.row } }))
  const name = chart.kind === 'bars' || chart.kind === 'dots' || chart.kind === 'treemap' ? (k: string) => chart.labels?.[k] ?? rowName(k) : rowName
  // Over time, the row's place names the entity; by category, the category does.
  const time = chart.kind === 'line' || chart.kind === 'columns' || chart.kind === 'area'
  const entity = (pt: Point) => (time ? rowName(pt.row.geography ?? 'india') : name(pt.x))
  // A panel names the measure: "Enrolment: Primary, 1-5", as in the Table view.
  const panels = 'panels' in chart ? (chart.panels ?? []) : []
  const label = (s: SeriesData) => {
    const panel = panels.find((p) => p.series.includes(s.key))?.label
    return panel && panel !== s.label ? `${panel}: ${s.label}` : s.label
  }
  const defs = chart.kind === 'pyramid' ? [chart.left, chart.right] : chart.kind === 'scatter' ? [chart.x, chart.y] : 'series' in chart ? chart.series : []
  const def = (key: string) => defs.find((d) => d.key === key)
  const obs = seriesOf(chart).flatMap((s) => s.points.map((pt) => ({ entity: entity(pt), series: label(s), pt, y: def(s.key)?.y, x: def(s.key)?.x, suffix: s.format?.suffix })))
  // Rows that still share entity, series and period (a season, an area, or the parts of a summed
  // series) are told apart by the text columns that differ between them.
  const key = (o: (typeof obs)[number]) => `${o.entity}|${o.series}|${o.pt.row.period ?? o.pt.label}`
  const groups = Map.groupBy(obs, key)
  return obs.map((o) => {
    const same = groups.get(key(o))!
    if (same.length < 2) return o
    const differ = Object.keys(o.pt.row).filter((c) => c !== 'note' && !/^-?[\d,.]*$/.test(o.pt.row[c] ?? '') && new Set(same.map((x) => x.pt.row[c])).size > 1)
    // The series' own category column says it best (season_name, not season and season_name).
    const cols = o.x && differ.includes(o.x) ? [o.x] : differ
    return cols.length ? { ...o, series: `${o.series}: ${cols.map((c) => o.pt.row[c]).join(', ')}` } : o
  })
}

/** A secondary column can have a different unit from the row's default value. */
function unitOf(chart: Chart, pt: Point, y?: string, suffix?: string): string {
  const column = chart.kind === 'states' ? chart.data.y : y
  if (column && column !== 'value') return suffix?.trim() || chart.punches.unit
  return pt.row.unit ?? chart.punches.unit
}

const SOURCE_COLUMNS = ['period', 'value', 'unit', 'status', 'note', 'sources'] as const

/** The chart's data as CSV: one row per value, with its own period, unit and status, and the chart's sources. */
export function tableCsv(chart: Chart): string {
  const sources = chart.sources.map((s) => `${s.publisher}, ${s.release}, ${s.released}`).join('; ')
  if (chart.kind === 'table') {
    const t = tableOf(chart)
    return csvFormatRows([[...t.columns, 'sources'], ...t.rows.map((r) => [r.head, ...r.cells.map((c) => c.raw), sources])]) + '\n'
  }
  const lines = observations(chart).map(({ entity, series, pt, y, suffix }) => [
    entity,
    series,
    pt.row.period ?? pt.label,
    pt.raw,
    unitOf(chart, pt, y, suffix),
    pt.row.status ?? pt.row.estimate ?? '',
    pt.note ?? '',
    sources,
  ])
  return csvFormatRows([['entity', 'series', ...SOURCE_COLUMNS], ...lines]) + '\n'
}
