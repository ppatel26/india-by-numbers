import { csvParse } from 'd3-dsv'
import { expect, it } from 'vitest'
import { placed } from '~/content'
import { presentation } from '~/lib/charts/editorial'
import { drawn } from '~/lib/charts/model'
import { tableCsv, tableOf } from '~/lib/charts/table'
import { statusLabel } from '~/lib/status'

it('keeps July 2006 in month order and identifies the quick estimate in the footer and export', () => {
  const { chart } = placed('iip-growth')
  expect(presentation(chart).period).toBe('Apr 2006 to Nov 2026')
  expect(statusLabel(chart, 'Provisional')).toBe('Provisional: Nov 2026')
  const rows = csvParse(tableCsv(chart))
  expect(rows.filter(r => r.status === 'provisional').map(r => r.period)).toEqual(['2026-11'])
  expect(rows.find(r => r.period === '2026-10')?.value).toBe('14.2')
})

it('distinguishes missing research surveys from zero and computes gaps before rounding', () => {
  const { chart } = placed('researchers-comparison')
  const table = tableOf(chart)
  const india = table.rows.find(r => r.head === 'India')!
  expect(india.cells[table.columns.indexOf('2019') - 1]?.empty).toBe('No data')
  expect(csvParse(tableCsv(chart)).some(r => r.entity === 'India' && r.period === '2019')).toBe(false)
  for (const width of ['wide', 'narrow'] as const) {
    const labels = presentation(chart).plot(width).html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    // 1,651.5852 − 259.2633 rounds to 1,392. Subtracting the displayed values gives 1,393.
    expect(labels).toContain('2018 250 1,524 1,274 16.4% 2020 259 1,652 1,392 15.7%')
  }
})

it('keeps the publication series split at the edition change and flags the earlier counts in downloads', () => {
  const { chart } = placed('journal-articles')
  if (chart.kind !== 'line') throw new Error(chart.slug)
  expect(drawn(chart).map(s => [s.points[0]?.x, s.points.at(-1)?.x])).toEqual([['1996', '2002'], ['2003', '2023']])
  const rows = csvParse(tableCsv(chart))
  expect(rows.filter(r => r.status).map(r => r.period)).toEqual(['1996', '1997', '1998', '1999', '2000', '2001', '2002'])
  expect(rows.find(r => r.period === '2002')?.note).toContain('not be comparable')
  expect(tableOf(chart).columns).toEqual(['Period', 'India'])
})

it('shows the deficit as a magnitude but keeps the signed customs balance at source precision in the table', () => {
  const { chart } = placed('merchandise-exports-imports')
  expect(tableOf(chart).rows[0]!.cells.map(c => c.shown.text)).toEqual(['441.7301', '774.9782', '-333.2481'])
  // Subtracting the rounded line labels would give 333.3 instead.
  expect(presentation(chart).plot('narrow').html).toContain('Goods deficit: 333.2')
})

it('keeps both sides of the crop crossings visible without hover', () => {
  for (const width of ['wide', 'narrow'] as const) {
    const labels = (slug: string) => presentation(placed(slug).chart).plot(width).html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(labels('crop-yields-over-time')).toContain('1965–66 −35 1966–67 +24 1973–74 +21')
    expect(labels('rice-wheat-pulses-production')).toContain('2022–23 −0.85 2023–24 +0.28 2024–25 +6.56')
  }
})

it.each([
  ['025', 'fertility-rate-comparison', 64, 8, '2023', '2010: +0.030 2011: −0.016', 'Nepal 1.984'],
  ['053', 'gdp-per-person-comparison', 36, 8, '2025', '2022: 12,074 2025: 11,874', 'China 25,067'],
  ['074', 'women-labour-force-comparison', 35, 8, '2024', 'India 32.4%', 'Sri Lanka 31.0%'],
  ['093', 'wheat-yield-by-state', 20, 29, '2024-25', 'India 2,619 3,595', 'Andhra Pradesh 818 –'],
  ['127', 'life-expectancy-comparison', 34, 8, '2023', 'India 72.0', 'Nepal 70.4'],
  ['190', 'armed-forces-comparison', 31, 8, '2020', '1995: −0.0035 1996: +0.0040', 'China 0.33%'],
  ['213', 'co2-per-person-comparison', 55, 8, '2024', '1970: 9.4% 1990: 16.7%', 'Indonesia 2.87'],
] as const)('%s keeps annual observations, endpoint dots and the secondary lookup', (id, slug, years, places, latest, finding, lookup) => {
  const { chart } = placed(slug)
  if (chart.kind !== 'dots') throw new Error(slug)
  const table = tableOf(chart)
  const view = presentation(chart)
  expect(view.originalPeriod).toBe(id === '093' ? '2005–06, 2024–25' : `1990, ${latest}`)
  expect(view.fullPeriod).not.toEqual(view.originalPeriod)
  expect(table.columns).toHaveLength(years + 1)
  expect(table.rows).toHaveLength(places)
  expect(drawn(chart).map(s => s.label)).toEqual([latest, id === '093' ? '2005-06' : '1990'])
  const rows = csvParse(tableCsv(chart))
  expect(rows).toHaveLength(years * places)
  for (const row of table.rows) {
    const exported = rows.filter(r => r.entity === row.head)
    expect(exported.map(r => r.period)).toEqual(table.columns.slice(1))
    expect(exported.map(r => r.value)).toEqual(row.cells.map(c => c.raw))
  }
  for (const width of ['wide', 'narrow'] as const) {
    const svg = view.plot(width).html
    const labels = svg.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    for (const row of table.rows) expect(labels).toContain(` ${row.head} `)
    expect(labels).toContain(finding)
    expect(labels).toContain(lookup)
    if (id === '093') {
      expect(svg.match(/data-tip=/g)).toHaveLength(years * places)
      expect(svg).toContain('href="/states/sikkim/"')
      expect(svg).toContain('Madhya Pradesh · 2014–15\n2,850 kg per hectare')
      expect(svg).toContain('Ladakh · 2019–20\nNo data')
    } else {
      const tips = [...svg.matchAll(/data-tip="([^"]+)"/g)].map(m => m[1]!.split('\n'))
      expect(tips.map(t => t[0])).toEqual(table.columns.slice(1).reverse())
      for (const tip of tips) expect(tip).toHaveLength(places + 1)
      if (id === '074' || id === '127') expect(tips.find(t => t[0] === '2021')).toEqual(expect.arrayContaining(id === '074'
        ? ['India: 27.7%', 'Sri Lanka: 31.3%'] : ['India: 67.3 years', 'Nepal: 68.4 years']))
    }
  }
  const omitted = chart.series.find(s => s.hidden && s.label.startsWith('2014'))
  expect(omitted).toBeDefined()
  expect(() => presentation({ ...chart, series: chart.series.filter(s => s !== omitted) })).toThrow(/data changed/)
})
