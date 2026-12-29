/** Layout maths of the newer chart kinds: treemap tiles, Sankey flows, and every view at each width. */
import { describe, expect, it } from 'vitest'
import { charts } from '~/content'
import { renderPlot, viewsOf } from '~/lib/charts'
import { depths, flowsOf, imbalances, layoutFlows } from '~/lib/charts/flows'
import { squarify, type Rect } from '~/lib/charts/treemap'
import { stack } from '~/lib/charts/slope'
import { displayTable, sortOf, tableOf } from '~/lib/charts/table'
import { chartNotes } from '~/lib/table-notes'

const area = (r: Rect) => r.w * r.h
const overlap = (a: Rect, b: Rect) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))

describe('squarify', () => {
  const rect = { x: 10, y: 20, w: 600, h: 400 }
  const items = [6, 6, 4, 3, 2, 2, 1].map((value, i) => ({ key: `k${i}`, value }))
  const tiles = squarify(items, rect)

  it('gives each item an area in proportion to its value', () => {
    const total = items.reduce((a, i) => a + i.value, 0)
    for (const t of tiles) expect(area(t)).toBeCloseTo((t.value / total) * area(rect), 6)
  })
  it('fills the rectangle and stays inside it', () => {
    expect(tiles.reduce((a, t) => a + area(t), 0)).toBeCloseTo(area(rect), 6)
    for (const t of tiles) {
      expect(t.x).toBeGreaterThanOrEqual(rect.x - 1e-9)
      expect(t.y).toBeGreaterThanOrEqual(rect.y - 1e-9)
      expect(t.x + t.w).toBeLessThanOrEqual(rect.x + rect.w + 1e-9)
      expect(t.y + t.h).toBeLessThanOrEqual(rect.y + rect.h + 1e-9)
    }
  })
  it('never overlaps two tiles', () => {
    for (let i = 0; i < tiles.length; i++) for (let j = i + 1; j < tiles.length; j++) expect(overlap(tiles[i]!, tiles[j]!)).toBeLessThan(1e-6)
  })
  it('keeps tiles near square', () => {
    for (const t of tiles) expect(Math.max(t.w / t.h, t.h / t.w)).toBeLessThan(3)
  })
  it('gives no tile to a part of 0', () => {
    expect(squarify([{ value: 5 }, { value: 0 }], rect)).toHaveLength(1)
    expect(squarify([], rect)).toEqual([])
  })
})

describe('slope labels', () => {
  it('keep their order, a gap apart, inside the plot', () => {
    const ys = [100, 101, 102, 103, 104, 400, 10]
    const ly = stack(ys, 13, 0, 420)
    const sorted = ys.map((y, i) => ({ y, l: ly[i]! })).sort((a, b) => a.y - b.y)
    for (let i = 1; i < sorted.length; i++) expect(sorted[i]!.l - sorted[i - 1]!.l).toBeGreaterThanOrEqual(13 - 1e-9)
    for (const l of ly) {
      expect(l).toBeGreaterThanOrEqual(0)
      expect(l).toBeLessThanOrEqual(420)
    }
    // A label with room stays on its point.
    expect(ly[5]).toBe(400)
  })
  it('fit a crowded column by using the whole height', () => {
    const ly = stack(Array.from({ length: 30 }, () => 400), 13, 0, 400)
    expect(Math.max(...ly)).toBeLessThanOrEqual(400)
    expect(Math.min(...ly)).toBeGreaterThanOrEqual(0)
  })
})

describe('Sankey flows', () => {
  const flows = [
    { from: 'tax', to: 'pool', value: 60 },
    { from: 'borrowing', to: 'pool', value: 40 },
    { from: 'pool', to: 'interest', value: 25 },
    { from: 'pool', to: 'other', value: 75 },
  ]
  it('reconcile when every middle node balances', () => {
    expect(imbalances(flows)).toEqual([])
  })
  it('name a node that does not balance', () => {
    expect(imbalances([...flows.slice(0, 3), { from: 'pool', to: 'other', value: 74 }])).toEqual([{ node: 'pool', in: 100, out: 99 }])
    expect(imbalances([...flows.slice(0, 3), { from: 'pool', to: 'other', value: 74 }], 1)).toEqual([])
  })
  it('put starts in the first column and ends in the last', () => {
    const d = depths(flows)
    expect([d.get('tax'), d.get('pool'), d.get('interest')]).toEqual([0, 1, 2])
  })
  it('fail on a loop', () => {
    expect(() => depths([...flows, { from: 'other', to: 'tax', value: 1 }])).toThrow(/loop/)
  })
  it('reconcile in every Sankey chart on the site', () => {
    for (const { chart } of charts) if (chart.kind === 'sankey') expect(imbalances(flowsOf(chart), chart.tolerance ?? 0), chart.slug).toEqual([])
  })
  it('lay out bands that add up to their nodes', () => {
    const { nodes, links } = layoutFlows(flows, 300, 10)
    for (const n of nodes) {
      const out = links.filter((l) => l.from === n.key).reduce((a, l) => a + l.width, 0)
      const into = links.filter((l) => l.to === n.key).reduce((a, l) => a + l.width, 0)
      expect(Math.max(out, into)).toBeCloseTo(n.y1 - n.y0, 6)
    }
    // The fullest column fills the height.
    const col = (c: number) => nodes.filter((n) => n.col === c)
    expect(col(0).at(-1)!.y1 - col(0)[0]!.y0).toBeCloseTo(300, 6)
  })
})

describe('the newer chart kinds', () => {
  const kinds = new Set(['scatter', 'slope', 'treemap', 'sankey'])
  it('render at every width', () => {
    for (const { chart } of charts)
      if (kinds.has(chart.kind))
        for (const v of viewsOf(chart)) if (v !== 'table') for (const w of ['wide', 'half', 'narrow'] as const) expect(renderPlot(chart, v, w).html, `${chart.slug} ${w}`).toMatch(/^<svg/)
  })
  it('draw no fitted line on a scatter, and mark India with lines, not a dot', () => {
    for (const { chart } of charts) {
      if (chart.kind !== 'scatter') continue
      const html = renderPlot(chart, 'chart', 'wide').html
      expect(html, chart.slug).not.toContain('data-geo="india"')
      expect(html, chart.slug).toContain('class="india"')
    }
  })
})

describe('proportional bars', () => {
  it('labels a zero without drawing a bar for it', () => {
    const { chart } = charts.find(c => c.chart.slug === 'lok-sabha-seats-women-mps-by-state')!
    for (const width of ['wide', 'narrow'] as const) {
      const kerala = renderPlot(chart, 'chart', width).html.split('data-tip="Kerala\n')[1]!.split('</g>')[0]!
      const bars = [...kerala.matchAll(/<rect [^>]*width="([\d.]+)"/g)]
      expect(Number(bars[0]![1])).toBeGreaterThan(0)
      expect(bars[1]![1]).toBe('0')
      expect(kerala).toContain('>0</text>')
    }
  })

  it('names each stacked series once, in the key, and totals a stack of counts at its end', () => {
    const loans = charts.find(c => c.chart.slug === 'farm-loans-banks-and-moneylenders')!.chart
    const helmet = charts.find(c => c.chart.slug === 'helmet-and-seat-belt-deaths')!.chart
    for (const width of ['wide', 'narrow'] as const) {
      const html = renderPlot(loans, 'chart', width).html
      expect(html.split('>Banks, co-operatives and other institutions')).toHaveLength(2)
      expect(html).toContain('>62.5%</text>')
      // 39,470 drivers and 14,652 passengers died without a helmet.
      const noHelmet = renderPlot(helmet, 'chart', width).html.split('data-tip="No helmet\n')[1]!.split('</g>')[0]!
      expect(noHelmet).toContain('>54,122</text>')
    }
  })

  it('ranks receipts and spending separately in the mobile budget', () => {
    const { chart } = charts.find(c => c.chart.slug === 'central-government-money')!
    const html = renderPlot(chart, 'chart', 'narrow').html
    const lists = html.split('Where it goes')
    expect(lists).toHaveLength(2)
    for (const list of lists) {
      const widths = [...list.matchAll(/<rect [^>]*width="([\d.]+)"/g)].map(m => Number(m[1]))
      expect(widths.length).toBeGreaterThan(1)
      expect(widths).toEqual([...widths].sort((a, b) => b - a))
    }
  })
})

describe('sortable table columns', () => {
  const chart = (slug: string) => charts.find((c) => c.chart.slug === slug)!.chart
  const firsts = (slug: string) => sortOf(chart(slug), tableOf(chart(slug))).map((s) => s?.first)
  it('combines language counts before rounding and leaves unsplit census areas unranked', () => {
    const languages = chart('mother-tongues-by-state')
    const table = displayTable(languages)
    const keys = sortOf(languages, table)[1]!.keys
    const share = (key: string) => keys[table.rows.findIndex(r => r.key === key)]
    // The three rounded shares in Arunachal Pradesh add to 53.22%.
    expect(share('arunachal-pradesh')).toBe('53.21')
    expect(share('nagaland')).toBe('32.99')
    expect(share('uttar-pradesh')).toBe('99.75')
    expect(keys.filter(k => k === '')).toHaveLength(2)
    expect(table.rows.map(r => r.cells.slice(1).map(c => c.raw))).toEqual(tableOf(languages).rows.map(r => r.cells.map(c => c.raw)))
  })
  it('distinguishes cancelled trips from missing data without dropping the 2020 Haj quota', () => {
    for (const slug of ['haj-pilgrims', 'amarnath-yatris']) {
      const table = displayTable(chart(slug))
      const cancelled = table.rows.filter(r => ['2020', '2021'].includes(r.key))
      expect(cancelled.map(r => r.cells[0]?.empty)).toEqual(['Not applicable', 'Not applicable'])
      expect(chartNotes(slug, table).notes.join(' ')).toContain('COVID-19')
      if (slug === 'haj-pilgrims') expect(cancelled.find(r => r.key === '2020')!.cells[1]?.raw).toBe('125025')
    }
  })
  it('keeps published zeroes numeric and gives each measure a distinct heading', () => {
    const patents = tableOf(chart('patent-applications-by-field'))
    const zero = patents.rows.find(r => r.head === 'Micro-biology')!.cells[1]!
    expect(zero).toMatchObject({ raw: '0', shown: { text: '0' } })
    expect(zero.empty).toBeUndefined()
    const payments = tableOf(chart('digital-payments-by-system'))
    const years = ['2020-21', '2021-22', '2022-23', '2023-24', '2024-25', '2025-26']
    expect(payments.columns.slice(1)).toEqual(['Payments', 'Value'].flatMap(label => years.map(year => `${label}: ${year}`)))
    expect(payments.rows[0]!.cells[5]!.shown.text).toBe('241,616,886,000')
    const systems = displayTable(chart('digital-payments-by-system'))
    expect(systems.rows).toHaveLength(36)
    expect(systems.columns.slice(1)).toEqual(['Payments', '₹ trillion'])
    expect(systems.rows.find(r => r.head === 'IMPS · 2023-24')?.cells.map(c => c.shown.text)).toEqual(['6,005,335,000', '64.95652'])
  })
  it('withholds a zero-crash severity, gap and rank without losing the valid population rate', () => {
    const severity = tableOf(chart('road-accident-severity-by-state'))
    const islands = severity.rows.find(r => r.key === 'lakshadweep')!
    expect(islands.missingReason).toContain('No recorded crashes')
    expect(islands.cells.map(c => c.raw)).toEqual(['', '', ''])
    expect(severity.rows.find(r => r.key === 'bihar')?.cells[0]?.raw).toBe('80.5')
    const population = tableOf(chart('road-deaths-per-lakh-by-state'))
    expect(population.rows.find(r => r.key === 'lakshadweep')?.cells[0]?.raw).toBe('0.0')
  })
  it('keeps the population counts and election years sortable instead of printing a note for each state', () => {
    const growth = chart('population-growth-by-state-2026')
    const t = tableOf(growth)
    expect(sortOf(growth, t).slice(2, 4).map(col => col?.keys[0])).toEqual(['1210855', '1425908'])
    expect(chartNotes(growth.slug, t).notes).toEqual([])
    const mlas = tableOf(chart('women-mlas-by-state'))
    expect(mlas.rows.find(r => r.key === 'andhra-pradesh')?.cells[1]?.raw).toBe('2024')
    expect(chartNotes('mlas', mlas).notes).toEqual(['No legislative assembly'])
  })
  it('marks a shared column once, without losing a different reason for a missing cell', () => {
    const estimate = { raw: '4', shown: { text: '4' }, note: 'Estimate' }
    const notes = chartNotes('sample', {
      columns: ['Period', 'Count'],
      rows: [
        { key: 'a', head: 'A', cells: [estimate] },
        { key: 'b', head: 'B', cells: [estimate] },
        { key: 'c', head: 'C', cells: [{ raw: '', shown: { text: '–' }, empty: 'No data', note: 'Not surveyed' }] },
      ],
    })
    expect(notes.notes).toEqual(['Estimate', 'Not surveyed'])
    expect(notes.columns[1]?.n).toBe(1)
    expect(notes.rows.map(row => row.head?.n)).toEqual([undefined, undefined, 2])
    expect(notes.missing).toBe(false)
  })
  it('rounds IMF values for readers without changing the numeric sort key', () => {
    const annual = chart('usd-inr-annual')
    const table = tableOf(annual)
    const row = table.rows.findIndex((r) => r.head === '1950')
    const column = table.rows[row]!.cells.findIndex((c) => c.raw === '4.7619000037619')
    expect(table.rows[row]!.cells[column]?.shown.text).toBe('₹4.76')
    expect(sortOf(annual, table)[column + 1]?.keys[row]).toBe('4.7619000037619')
  })
  it('sort numbers and state names, not intervals or text, and rank 1 first', () => {
    expect(firsts('maternal-mortality-by-state')).toEqual(['ascending', 'descending', undefined, 'descending', 'ascending'])
    expect(firsts('patent-applications-by-field')).toEqual([undefined, undefined, 'descending', 'descending'])
  })
  it('leave a short table in its own order', () => {
    expect(firsts('defence-budget-split-2026-27').every((f) => f === undefined)).toBe(true)
  })
})
