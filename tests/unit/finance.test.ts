import { afterEach, describe, expect, it, vi } from 'vitest'
import { placed } from '~/content'
import { presentation } from '~/lib/charts/editorial'
import { currentAccount, payments } from '~/lib/charts/finance'
import * as model from '~/lib/charts/model'

const upi = placed('upi-transactions').chart
const account = placed('current-account-parts').chart

// Change only the next comparison's points, never the cached CSV rows.
function refresh(chart: typeof upi) {
  const data = model.seriesOf(chart)
  vi.spyOn(model, 'seriesOf').mockReturnValueOnce(data)
  return data
}

afterEach(() => vi.restoreAllMocks())

describe('UPI growth', () => {
  it('distinguishes the months plotted from the index base', () => {
    expect(presentation(upi)).toMatchObject({ period: 'Jun 2020 to Oct 2026', unit: 'multiples of Oct 2020' })
  })

  it.each(['wide', 'narrow'] as const)('keeps every month and both October totals inside the %s SVG', (width) => {
    const html = payments(upi).plot(width).html
    expect(html.match(/data-tip="/g)).toHaveLength(77)
    expect(html).toContain('data-tip="Jun 2020\n')
    expect(html).toContain('data-tip-alt="Oct 2026\n')
    expect(html).toContain('>Count 12.3×<')
    expect(html).toContain('>Value 8.2×<')
    expect(html).toContain('data-alt="207.16 crore">2.07 bn<')
    expect(html).toContain('data-alt="₹3.86 lakh crore">₹3.86 tn<')
    expect(html).toContain('>₹1,864<')
    expect(html).toContain('data-alt="2,546.67 crore">25.47 bn<')
    expect(html).toContain('data-alt="₹31.53 lakh crore">₹31.53 tn<')
    expect(html).toContain('>₹1,238<')
    expect(html.endsWith('</svg>')).toBe(true)
  })

  it('uses the actual latest month and its average, not a fixed October label', () => {
    for (const s of refresh(upi)) s.points.pop()
    const view = payments({ ...upi, punches: { ...upi.punches, period: 'SEP 2026' } })
    const html = view.plot('narrow').html
    expect(html).toContain('>Sep 2026<')
    expect(html).toContain('>₹1,220<')
    expect(html).toContain('>Count 11.6×<')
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
    expect(view.subtitle).toContain('2025–26')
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
