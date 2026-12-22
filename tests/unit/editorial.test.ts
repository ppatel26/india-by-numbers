import { describe, expect, it, vi } from 'vitest'
import { csvParse } from 'd3-dsv'
import { charts, placed } from '~/content'
import { presentation } from '~/lib/charts/editorial'
import * as data from '~/lib/data'
import { chartSvg } from '~/lib/render'
import { resolveVars } from '~/lib/tokens'
import { snapshot } from '../../pipeline/editorial/data'
import { pairs, waterfall } from '../../pipeline/editorial/plots'
import manifest from '../../pipeline/editorial/iris/manifest.json'
import collection from '../../pipeline/editorial/iris/collection.json'
import { reviews } from '../../pipeline/editorial/reviews'

describe('blind chart handoff', () => {
  it('retains observations and units without handing over the site or its sources', () => {
    const { blind, rows } = snapshot('patents-by-field')
    const packet = csvParse(blind)
    expect(packet.columns).toEqual(['entity', 'series', 'period', 'value', 'unit', 'status', 'note'])
    expect(packet.map(r => r.value)).toEqual(rows.map(r => r.value))
  })

  it('distinguishes raw census headcounts from projections in thousands in the same download', () => {
    const { rows } = snapshot('population-projection')
    expect(rows.filter(r => r.period === '2011').map(r => [r.value, r.unit])).toEqual([
      ['1210855', 'thousand persons'], ['1210854977', 'persons'],
    ])
  })

  it('exports the unit of the measured column for state rates and hidden table series', () => {
    const rain = snapshot('monsoon-rainfall').rows.filter(r => r.period === '2026')
    expect(rain.map(r => [r.value, r.unit])).toEqual([['-12.6', '% from LPA'], ['759.4', 'mm']])
    expect(snapshot('places-of-worship-by-state').rows[0]).toMatchObject({ value: '248.86', unit: 'per lakh people' })
  })

  it('refuses licensed inputs and changed snapshots', () => {
    expect(() => snapshot('military-spending-comparison')).toThrow(/restricted/)
    expect(() => snapshot('patents-by-field', 'old fingerprint')).toThrow(/Repeat the blind pass/)
  })
})

describe('editorial comparisons', () => {
  it('covers every public chart exactly once and keeps licensed comparisons on site', () => {
    const entries = [...manifest, ...collection]
    expect(new Set(entries.map(item => item.id)).size).toBe(entries.length)
    expect(entries.map(item => item.slug).sort()).toEqual(charts.filter(({ chart }) => !chart.licence).map(({ chart }) => chart.slug).sort())
    for (const { chart } of charts) {
      const view = presentation(chart)
      expect(view.reason, chart.slug).toBeTruthy()
      expect(view.source, chart.slug).toBeTruthy()
    }
  })

  it('keeps the latest survey rates out of earlier years’ readouts', () => {
    const plot = presentation(placed('youth-unemployment').chart).plot('narrow').html
    expect(plot).toContain('Urban · 2025: women 18.9%, men 11.8%')
    expect(plot).toContain('Urban · Young men: 9.6%')
    expect(plot).not.toContain('18.9% · Young men')
  })

  it('shows both ends of a financial-year series even on a narrow plot', () => {
    const plot = presentation(placed('merchandise-exports-imports').chart).plot('narrow').html
    const ticks = plot.split('class="x-ticks">')[1]!.split('</g>')[0]!
    expect(ticks).toContain('1987-88')
    expect(ticks).toContain('2025-26')
  })

  it('refuses a fixed finding if the comparison switches to a different month', () => {
    const { chart } = placed('cpi-inflation-by-state')
    if (chart.kind !== 'states') throw new Error(chart.slug)
    const data = { ...chart.data, where: { ...chart.data.where, period: '2026-01' } }
    expect(() => presentation({ ...chart, data })).toThrow(/cpi-inflation-by-state: data changed/)
  })

  it.each(['wide', 'narrow'] as const)('keeps state links within the correct election year at %s width', width => {
    const { chart } = placed('women-mlas-by-state')
    const plot = presentation(chart).plot(width).html
    const year = plot.split('>2023</text>')[1]!.split('>2022</text>')[0]!
    expect(year).toContain('href="/states/chhattisgarh/"')
    expect(year).toContain('href="/states/nagaland/"')
    expect(year).not.toContain('href="/states/goa/"')
  })

  it.each(['wide', 'narrow'] as const)('prints both spending estimates without hover at %s width', width => {
    const { chart } = placed('household-spending-by-state')
    const plot = presentation(chart).plot(width).html
    const india = plot.split('data-geo="india"')[1]!.split('</g>')[0]!
    expect(india).toContain('>₹4,122</text>')
    expect(india).toContain('>₹6,996</text>')
  })

  it.each(['wide', 'narrow'] as const)('keeps secondary lookups in the saved image at %s width', width => {
    const labels = (slug: string) => presentation(placed(slug).chart).plot(width).html
      .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(labels('top-imports')).toContain('Electronic goods 54.3 116.2')
    expect(labels('lok-sabha-electors')).toContain('911.9 million in 2019')
  })

  it('marks capacity only on the occupancy panel, not on the share of undertrials', () => {
    const { chart } = placed('prisons-india')
    for (const width of ['wide', 'narrow'] as const) {
      const plot = presentation(chart).plot(width).html
      expect(plot.match(/FULL CAPACITY/g)).toHaveLength(1)
      expect(plot.indexOf('FULL CAPACITY')).toBeLessThan(plot.indexOf('Undertrials, share of prisoners'))
    }
  })

  it('matches by entity, accepts a real zero and rejects a missing value', () => {
    const rows = csvParse('entity,series,value\nA,first,4\nB,first,9\nB,last,0\nA,last,12')
    expect(pairs(rows, 'first', 'last')).toEqual([{ name: 'A', a: 4, b: 12 }, { name: 'B', a: 9, b: 0 }])
    rows[2]!.value = ''
    expect(() => pairs(rows, 'first', 'last')).toThrow(/B, last/)
  })

  it.each(manifest)('$slug uses the reviewed direction, one check date and the web plot in the download', ({ slug, id }) => {
    const { chart } = placed(slug)
    const reference = !!reviews[id]!.reference
    expect(chart.editorial?.reason).toBeTruthy()
    expect(chart.editorial?.form === 'reference').toBe(reference)
    const view = presentation(chart)
    expect(view.title === chart.title).toBe(reference)
    const svg = chartSvg(chart)
    const body = view.plot('wide').html.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')
    expect(svg).toContain(resolveVars(body))
    expect(svg.match(/checked /gi)).toHaveLength(1)
    expect(view.plot('narrow').html).not.toMatch(/NaN|Infinity|undefined/)
  })

  it('updates a live finding on revision and stops a contradicted headline before export', () => {
    const { chart } = placed('patents-by-field')
    const original = data.points
    let revised = 8103
    const mock = vi.spyOn(data, 'points').mockImplementation((pick, ...args) => original(pick, ...args).map(p =>
      p.x === 'communication' && p.row.measure === 'patents granted' ? { ...p, y: revised, row: { ...p.row, value: String(revised) } } : p))
    try {
      expect(presentation(chart).title).toContain('3.0 times')
      expect(chartSvg(chart)).toContain('3.0 times')
      revised = 2400
      expect(() => chartSvg(chart)).toThrow(/patents-by-field: review/)
    } finally {
      mock.mockRestore()
    }
  })

  it('flags an absent census milestone even on a descriptive chart', () => {
    const { chart } = placed('population-by-census')
    if (chart.kind !== 'line') throw new Error(chart.slug)
    expect(() => presentation({ ...chart, callouts: [{ series: 'population', x: '2021' }] })).toThrow(/milestones/)
  })

  it('checks the waterfall against the published balance rather than the rounded labels', () => {
    const rows = csvParse(`entity,series,period,value
India,Goods,2025-26,-337288
India,Services,2025-26,216615
India,Private transfers,2025-26,144794
India,Income,2025-26,-48208
India,Official transfers,2025-26,-1278
India,Current account balance,2025-26,-25365`)
    expect(waterfall(rows, 'narrow').html).toContain('−25.4')
    rows[5]!.value = '-25355'
    expect(() => waterfall(rows, 'wide')).toThrow(/does not reconcile/)
  })
})
