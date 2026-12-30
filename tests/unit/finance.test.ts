import { afterEach, describe, expect, it, vi } from 'vitest'
import { placed } from '~/content'
import { presentation } from '~/lib/charts/editorial'
import { currentAccount, payments } from '~/lib/charts/finance'
import * as model from '~/lib/charts/model'
import { tableCsv } from '~/lib/charts/table'
import { select } from '~/lib/data'

const upi = placed('upi-transactions').chart
const account = placed('current-account-parts').chart

// Change only the next comparison's points, never the cached CSV rows.
function refresh(chart: typeof upi) {
  const data = model.seriesOf(chart)
  vi.spyOn(model, 'seriesOf').mockReturnValueOnce(data)
  return data
}

afterEach(() => vi.restoreAllMocks())

describe('goods trade by partner', () => {
  it('ranks the 12 displayed partners by the unrounded sum of both flows for all named partners', () => {
    const { chart } = placed('trade-partners')
    if (chart.kind !== 'bars') throw new Error(chart.slug)
    const view = presentation(chart)
    const rows = select({ file: chart.series[0]!.file, where: { level: 'country', period: chart.punches.period } })
    const partners = Map.groupBy(rows, row => row.partner!)
    expect(partners.size).toBe(38)
    expect(view.subtitle).toContain(`12 of the ${partners.size}`)
    expect(chart.know?.join(' ')).toContain(`${partners.size} trading partners`)
    const totals = [...partners].map(([name, flows]) => {
      expect(flows.map(row => row.flow).sort()).toEqual(['exports', 'imports'])
      return { name, total: flows.reduce((sum, row) => sum + Number(row.value), 0) / 1000 }
    }).sort((a, b) => b.total - a.total).slice(0, 12)
    expect(chart.order).toEqual(totals.map(row => row.name))
    for (const width of ['wide', 'narrow'] as const) {
      const plot = view.plot(width).html
      const labels = [...plot.matchAll(/>([^<>]+)<\/text>/g)].map(m => m[1])
      expect(labels.slice(0, 4)).toEqual(['Partner', 'Exports', 'Imports', 'Total'])
      expect(labels.slice(4, 8)).toEqual(['China', '19.47', '131.63', '151.10'])
      expect(labels.filter((_, i) => i >= 4 && i % 4 === 3)).toEqual(totals.map(row => row.total.toFixed(2)))
    }
  })
})

describe('UPI growth', () => {
  it('keeps the plot scale out of the downloaded source values', () => {
    const csv = tableCsv(upi)
    expect(csv).toContain('Number of payments: UPI,2020-06,13369.31,lakh,')
    expect(csv).toContain('Value of payments: UPI,2026-11,3112917,₹ crore,')
  })

  it('distinguishes the months plotted from the index base', () => {
    expect(presentation(upi)).toMatchObject({ period: 'Jun 2020 to Nov 2026', unit: 'multiples of Nov 2020' })
  })

  it.each(['wide', 'narrow'] as const)('keeps every month and both November totals inside the %s SVG', (width) => {
    const html = payments(upi).plot(width).html
    expect(html.match(/data-tip="/g)).toHaveLength(78)
    expect(html).toContain('data-tip="Jun 2020\n')
    expect(html).toContain('data-tip-alt="Nov 2026\n')
    expect(html).toContain('>Count 11.2×<')
    expect(html).toContain('>Value 8.0×<')
    expect(html).toContain('data-alt="221.02 crore">2.21 bn<')
    expect(html).toContain('data-alt="₹3.91 lakh crore">₹3.91 tn<')
    expect(html).toContain('>₹1,769<')
    expect(html).toContain('data-alt="2,471.50 crore">24.72 bn<')
    expect(html).toContain('data-alt="₹31.13 lakh crore">₹31.13 tn<')
    expect(html).toContain('>₹1,260<')
    expect(html.endsWith('</svg>')).toBe(true)
  })

  it('rebases both lines when the last available month changes', () => {
    for (const s of refresh(upi)) s.points.pop()
    const view = payments({ ...upi, punches: { ...upi.punches, period: 'OCT 2026' } })
    const html = view.plot('narrow').html
    expect(html).toContain('>Oct 2026<')
    expect(html).toContain('>₹1,238<')
    expect(html).toContain('>Count 12.3×<')
  })

  it('does not bridge a gap even when both series omit the same month', () => {
    for (const s of refresh(upi)) s.points = s.points.filter(p => p.x !== '2023-08')
    expect(() => payments(upi)).toThrow(/consecutive months/)
  })

  it('rejects switched source units', () => {
    const p = refresh(upi).find(s => s.key === 'volume')!.points[0]!
    p.row = { ...p.row, unit: 'crore' }
    expect(() => payments(upi)).toThrow(/lakh/)
  })

  it('rejects a release in which value grows faster than count', () => {
    const p = refresh(upi).find(s => s.key === 'value')!.points.at(-1)!
    p.y = 5_000_000
    p.row = { ...p.row, value: String(p.y) }
    expect(() => payments(upi)).toThrow(/grew faster/)
  })
})

describe('current account', () => {
  it.each(['wide', 'narrow'] as const)('shows the crossing and a zero-based published balance on %s', (width) => {
    const view = currentAccount(account)
    expect(view.title).toContain('2025–26')
    expect(view.subtitle).toContain('Preliminary')
    const html = view.plot(width).html
    expect(html.match(/data-tip="/g)).toHaveLength(6)
    expect(html).toContain('>+24.1 after private transfers<')
    expect(html).toContain('>−25.4<')
    expect(html).toContain('−25.365')
    const zero = html.match(/<text x="([\d.]+)"[^>]*>0<\/text>/)!
    const net = html.match(/Net balance<\/text>\s*<rect x="([\d.]+)"[^>]*width="([\d.]+)"/)!
    expect(Number(net[1]) + Number(net[2])).toBeCloseTo(Number(zero[1]), 1)
  })

  it('catches a discrepancy invisible in the rounded labels', () => {
    const net = refresh(account).find(s => s.key === 'current-account')!.points.at(-1)!
    net.y = -25366
    net.row = { ...net.row, value: String(net.y) }
    expect(() => currentAccount(account)).toThrow(/does not reconcile/)
  })

  it('does not use an older year for a missing component', () => {
    refresh(account).find(s => s.key === 'income')!.points.pop()
    expect(() => currentAccount(account)).toThrow(/income.*2025-26/)
  })

  it('rejects a reconciled deficit if the transfers no longer cover the gap', () => {
    const data = refresh(account)
    for (const key of ['private-transfers', 'current-account']) {
      const p = data.find(s => s.key === key)!.points.at(-1)!
      p.y = p.y! - 25_000
      p.row = { ...p.row, value: String(p.y) }
    }
    expect(() => currentAccount(account)).toThrow(/cover/)
  })
})
