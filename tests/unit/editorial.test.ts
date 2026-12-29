import { describe, expect, it, vi } from 'vitest'
import { csvParse } from 'd3-dsv'
import { charts, placed } from '~/content'
import { presentation } from '~/lib/charts/editorial'
import { displayTable, tableOf } from '~/lib/charts/table'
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

  it.each(['wide', 'narrow'] as const)('identifies the GitHub crossover and the opposite ranking in the other panel at %s width', width => {
    const plot = presentation(placed('github-ai-contributors').chart).plot(width).html
    const labels = plot.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    const [learning, models] = labels.split('Large language models')
    for (const panel of [learning, models]) {
      expect(panel).toContain('Q2 2023')
      expect(panel).toContain('Q2 2026')
    }
    expect(learning).toContain('India 5,326 US 4,766')
    expect(learning).toContain('India 8,996 US 5,851')
    expect(models).toContain('US 10,386 India 6,214')
  })

  it.each(['wide', 'narrow'] as const)('compares payments to the same month a year earlier and keeps counts available at %s width', width => {
    const { chart } = snapshot('upi-and-atm-withdrawals')
    const view = presentation(chart)
    expect(view.alternative).toBe('Monthly counts')
    const plot = view.plot(width).html
    expect(plot).toContain('+20.8%')
    expect(plot).toContain('-6.6%')
    if (chart.kind !== 'line') throw new Error(chart.slug)
    expect(() => presentation({ ...chart, series: chart.series.slice(1) })).toThrow(/data changed/)
  })

  it('distinguishes net sales from purchases and preserves RBI crore values for download', () => {
    const { chart, rows } = snapshot('household-investments')
    const equity = tableOf(chart).rows.find(row => row.key === 'equity')!
    expect(equity.cells.slice(-2).map(cell => cell.shown.text)).toEqual(['0.4035', '-0.7989'])
    expect(rows.find(r => r.entity === 'Equity' && r.period === '2025-26')).toMatchObject({ value: '-79889.5', unit: 'Rs crore' })
    const labels = presentation(chart).plot('narrow').html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(labels).toContain('43.20')
    expect(labels).toContain('₹17 ₹20 ₹46 ₹37')
  })

  it('subtracts unrounded survey rates and keeps the reversal in account ownership', () => {
    const { chart } = snapshot('accounts-and-payments-by-gender')
    const labels = presentation(chart).plot('narrow').html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(labels).toContain('2014 42.6% 62.5% +19.8')
    expect(labels).toContain('2024 89.1% 88.2% -0.9')
    expect(labels).toContain('2024 11.1% 25.4% +14.3')
    const table = displayTable(chart)
    expect(table.rows).toHaveLength(11)
    expect(table.rows.find(row => row.head === '2014 · Account')?.cells.map(c => c.shown.text)).toEqual(['42.6%', '62.5%', '+19.8'])
  })

  it.each(['wide', 'narrow'] as const)('keeps the reversals and exact country counts in the GitHub overview at %s width', width => {
    const { chart, rows } = snapshot('github-project-tags')
    expect(rows).toHaveLength(17 * 5 * 2)
    const view = presentation(chart)
    const text = view.plot(width).html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(text).toContain('India ahead 3 7 3 8 10')
    const india = width === 'wide' ? 'India' : 'IN'
    expect(text).toContain(`RAG US ${india} US ${india} ${india} 3,625 3,073`)
    expect(text).toContain('Docker US US US US US 4,458 4,638')
    if (chart.kind !== 'bars') throw new Error(chart.slug)
    expect(() => presentation({ ...chart, series: chart.series.slice(2) })).toThrow(/data changed/)
  })

  it.each(['wide', 'narrow'] as const)('compares the same two groups of GitHub tags over five quarters at %s width', width => {
    const { chart, rows } = snapshot('github-tag-benchmark')
    const periods = ['2025-Q2', '2025-Q3', '2025-Q4', '2026-Q1', '2026-Q2']
    for (const group of ['17 selected tags', '311 other tags']) {
      expect(rows.filter(r => r.series === group).map(r => r.period)).toEqual(periods)
    }
    const text = presentation(chart).plot(width).html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(text).toContain('17 selected tags 130.4')
    expect(text).toContain('311 other tags 84.8')
  })

  it.each(['wide', 'narrow'] as const)('distinguishes exposure to AI from human input within exposed jobs at %s width', width => {
    const { chart } = snapshot('jobs-exposed-to-ai')
    const text = presentation(chart).plot(width).html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(text).toContain('78.1% 21.9% Within high exposure 70.9% 29.1%')
    expect(text).toContain('15.55% of all jobs 6.38% of all jobs')
    if (chart.kind !== 'bars') throw new Error(chart.slug)
    expect(() => presentation({ ...chart, series: [] })).toThrow(/data changed/)
  })

  it.each(['wide', 'narrow'] as const)('keeps computing support separate from other costs at %s width', width => {
    const plot = presentation(placed('indiaai-model-support').chart).plot(width).html
    const text = plot.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(text).toContain('BharatGen 9,909.2 676.0 Sarvam 2,467.2 0.0')
    expect(text).toContain('Total 20,351.5 1,591.4')
    expect(plot).toContain('data-alt="2,035.15"')
  })

  it('keeps the staff recovery between the two declines visible on phones', () => {
    const view = presentation(placed('it-staff-by-company').chart)
    const text = view.plot('narrow').html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(text).toContain('Combined +86,631 +273,377 +83,906')
    expect(text).toContain('Combined -67,518 +11,278 -6,981')
    expect(text).toContain('Wipro -22,867 -708 +8,810')
  })

  it.each(['wide', 'narrow'] as const)('preserves small reversals when tag histories start in different quarters at %s width', width => {
    const plot = presentation(placed('github-generative-ai-projects').chart).plot(width).html
    const text = plot.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(text).toContain('2025 Q3 +17 +286 +15 2025 Q4 -22 +114 -7')
  })

  it.each(['wide', 'narrow'] as const)('compares ten matched months before the first bot filter change at %s width', width => {
    const { chart, rows } = snapshot('wikipedia-pageviews-from-india')
    const plot = presentation(chart).plot(width).html
    const labels = plot.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(labels).toContain('Hindi −44.6%')
    expect(labels).toContain('English −18.8%')
    for (const edition of ['Hindi', 'English', 'Tamil', 'Marathi']) {
      const months = rows.filter(r => r.series === edition)
      expect(months).toHaveLength(59)
      expect(months.filter(r => r.status === 'Method break' && r.note?.includes('bot')).map(r => r.period)).toEqual(['2025-03', '2026-06'])
      const annual = months.filter(r => r.period! >= '2024-04' && r.period! <= '2025-02').map(r => {
        const prior = months.find(p => p.period === `${Number(r.period!.slice(0, 4)) - 1}${r.period!.slice(4)}`)!
        return Number(r.value) < Number(prior.value)
      })
      expect(annual).toEqual([false, ...Array(10).fill(true)])
    }
  })

  it('refuses a fixed finding if the comparison switches to a different month', () => {
    const { chart } = placed('cpi-inflation-by-state')
    if (chart.kind !== 'states') throw new Error(chart.slug)
    const data = { ...chart.data, where: { ...chart.data.where, period: '2026-01' } }
    expect(() => presentation({ ...chart, data })).toThrow(/cpi-inflation-by-state: data changed/)
  })

  it('keeps all three turnout measures together in the table across method breaks', () => {
    const table = tableOf(placed('lok-sabha-turnout-by-sex').chart)
    expect(table.columns).toEqual(['Period', 'Women', 'All electors', 'Men'])
    expect(table.rows).toHaveLength(18)
    expect(table.rows.every(r => r.cells[1]!.raw !== '')).toBe(true)
  })

  it.each(['wide', 'narrow'] as const)('rounds assembly seat shares once, from counts, at %s width', width => {
    const view = presentation(placed('assembly-elections-2025-2026').chart)
    const labels = view.plot(width).html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(labels).toContain('BJP 70.7%')
    expect(labels).toContain('TVK 46.2%')
    expect(view.source).toBe('ECI')
  })

  it('shows only years for court pendency even when the download keys include dates', () => {
    const { chart } = placed('court-pendency-india')
    expect(tableOf(chart).rows.map(r => r.head)).toEqual(['2025', '2024', '2023', '2022', '2021'])
    expect(presentation(chart).fullPeriod).toBe('2021–2025')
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

  it.each(['wide', 'narrow'] as const)('keeps SRS intervals with the right mortality estimates at %s width', width => {
    const labels = (slug: string) => presentation(placed(slug).chart).plot(width).html
      .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    const [annual, pooled] = labels('infant-mortality-by-state').split('2022–24 pooled')
    expect(annual).toContain('India 23–26 24 Chhattisgarh 28–45 36')
    expect(annual!.match(/\b\d+–\d+\b/g)).toHaveLength(22)
    expect(pooled).toContain('Goa 7')
    expect(pooled).not.toMatch(/\d+–\d+/)
    const ratios = labels('maternal-mortality-by-state')
    expect(ratios).toContain('Ratio 95% CI India 78–95 87')
    expect(ratios).toContain('Kerala 0–50 24 Grouped estimate Ratio 95% CI Other states 62–107 84')
  })

  it.each(['wide', 'narrow'] as const)('keeps secondary lookups in the saved image at %s width', width => {
    const labels = (slug: string) => presentation(placed(slug).chart).plot(width).html
      .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(labels('top-imports')).toContain('Electronic goods 54.3 73.7 77.3 87.8 98.7 116.2')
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
