import { afterEach, expect, it, vi } from 'vitest'
import { placed } from '~/content'
import { farmDebt, monsoon } from '~/lib/charts/field'
import { scatterData } from '~/lib/charts/scatter'
import * as data from '~/lib/data'

const farm = placed('farm-income-and-debt-by-state').chart
const rain = placed('monsoon-2026-by-month').chart

// Change one observation without writing to the CSV or its shared row cache.
function refresh(geo: string, period: string, changes: data.Row) {
  const original = data.points
  vi.spyOn(data, 'points').mockImplementation((pick, ...args) => original(pick, ...args).map(p => {
    if (p.row.geography !== geo || p.row.period !== period) return p
    const row = { ...p.row, ...changes }
    const raw = row[pick.y ?? 'value']!
    return { ...p, row, raw, y: data.toNumber(raw) }
  }))
}
afterEach(() => { vi.restoreAllMocks() })

it.each(['wide', 'narrow'] as const)('names and links all 28 dots at their measured positions, left to right (%s)', width => {
  if (farm.kind !== 'scatter') throw new Error(farm.slug)
  const { pts, none } = scatterData(farm)
  const html = farmDebt(farm).plot(width).html
  const marks = [...html.matchAll(/class="pt" data-geo="([^"]+)"(.*?)<\/g>/gs)]
  expect(marks).toHaveLength(28)
  pts.sort((a, b) => a.x.y! - b.x.y!)
  marks.forEach(([, slug, mark], i) => {
    const { x, y, place } = pts[i]!
    expect(slug).toBe(place.slug)
    expect(mark).toContain(`href="/states/${slug}/" aria-label="${place.name}:`)
    expect(mark).toContain('<polygon points=')
    expect(mark).toContain(`>${place.name}</text>`)
    expect(mark).toContain(slug === 'kerala' || slug === 'mizoram' ? 'fill="var(--year3)"' : 'fill="var(--other-line)"')
    const [, cx, cy] = mark!.match(/class="dot" cx="([\d.]+)" cy="([\d.]+)"/)!
    expect(Number(cx)).toBeCloseTo(width === 'wide' ? 48 + 844 * x.y! / 30000 : 43 + 305 * x.y! / 30000, 2)
    expect(Number(cy)).toBeCloseTo(38 + (100 - y.y!) * (width === 'wide' ? 5.8 : 6.6), 2)
  })
  expect(html).toContain('data-tip="Kerala\nIncome a month, ₹: ₹17,915\nHouseholds in debt, %: 69.9%"')
  expect(html).toContain('India ₹10,218')
  expect(html).toContain('India 50.2%')
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  expect(text).toContain('Kerala ₹17,915 · 69.9%')
  expect(text).toContain('Mizoram ₹17,964 · 8.0%')
  expect(text).toContain(`No data: ${none.map(p => p.name).join(', ')}.`)
})

it.each(['wide', 'narrow'] as const)('orders regions by the published season, with signed cells and shared readouts (%s)', width => {
  const html = monsoon(rain).plot(width).html
  const seasons = [...html.matchAll(/data-panel-x="Season" data-tip="Season\n([^"]+)"/g)]
  expect(seasons.map(m => m[1])).toEqual([
    'Central: -2.6%', 'Northwest: -5.9%', 'All India: -12.6%', 'South Peninsula: -24.3%', 'East and Northeast: -25.6%',
  ])
  expect(html.match(/data-panel-x="Jun"/g)).toHaveLength(5)
  expect(html).toContain('data-tip="Jun\nAll India: -35.4%"')
  expect(html).toMatch(/>−50\.3<.*>\+33\.0<.*>−16\.2<.*>\+2\.8<.*>−2\.6</s)
})

it('derives the household shares from revised survey rows', () => {
  refresh('kerala', '2019', { value: '70.8' })
  expect(farmDebt(farm).title).toContain('71% of farm households owed money in Kerala and 8% in Mizoram')
})

it('derives the size of the reversal from the two monthly departures', () => {
  refresh('central-india', '2026-07', { departure_pct: '31.9' })
  expect(monsoon(rain).title).toContain('50% below normal in June to 32% above in July')
})

it.each([
  ['kerala', '2018-19', { value: '25000' }, /Kerala–Mizoram/],
  ['mizoram', '2019', { value: '68.0' }, /Kerala–Mizoram/],
  ['india', '2019', { value: '' }, /India benchmarks/],
  ['assam', '2018-19', { period: '2019-20' }, /2018-19/],
  ['assam', '2019', { unit: 'rupees' }, /2019 share/],
  ['assam', '2018-19', { value: '9677' }, /label layout/],
] as const)('rejects an invalid farm refresh for %s in %s: %j', (geo, period, changes, reason) => {
  refresh(geo, period, changes)
  expect(() => farmDebt(farm).plot('narrow')).toThrow(reason)
})

it.each([
  ['2026-06', { departure_pct: '14.0' }, /dry June/],
  ['2026-07', { departure_pct: '-1.0' }, /wet July/],
  ['2026-08', { unit: 'cm' }, /mm/],
  ['2026-09', { period: '2025-09' }, /2026-09/],
  ['2026-06/2026-09', { departure_pct: '' }, /Season/],
] as const)('rejects an invalid Central India refresh for %s: %j', (period, changes, reason) => {
  refresh('central-india', period, changes)
  expect(() => monsoon(rain)).toThrow(reason)
})
