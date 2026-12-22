import { expect, it } from 'vitest'
import { placed } from '~/content'
import { ageGap, exportsGain, jobs } from '~/lib/charts/changes'

const goods = placed('top-exports').chart
const industry = placed('employment-by-industry-history').chart
const census = placed('population-pyramid-1961').chart
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

it.each(['wide', 'narrow'] as const)('shows both levels and ranks unrounded dollar gains, not export totals (%s)', width => {
  const view = exportsGain(goods)
  expect(view.title).toContain('US$46 billion, ahead of electronics at US$37 billion')
  const html = view.plot(width).html
  expect(html).toContain(`role="img" aria-label="${view.title}`)
  expect(text(html)).toContain('Engineering goods 76.7 122.4 +45.7 Electronic goods 11.1 48.0 +36.9 Petroleum products 25.8 53.8 +28.0')
  // 8.4 minus 6.0 would give the wrong result here.
  expect(text(html)).toContain('Marine products 6.0 8.4 +2.5')
})

it.each(['wide', 'narrow'] as const)('keeps all survey rounds, method breaks and the agricultural rebound after the summary (%s)', width => {
  const view = jobs(industry)
  expect(view.title).toContain('fell from 65% to 43%')
  expect(view.note).toMatch(/2004–05.*2017–18.*2025/)
  const html = view.plot(width).html
  const [summary, history] = text(html).split('All survey rounds')
  expect(summary).toContain('Construction 3.2 12.0 +8.8')
  expect(summary).toContain('Agriculture 64.9 43.0 −21.9')
  expect(history).toContain(industry.note)
  expect(history).toContain('The 2025 dots follow a survey redesign.')
  expect(history?.match(/30 DAYS PLFS/g)).toHaveLength(8)
  expect(html.match(/stroke-dasharray="5 4"/g)).toHaveLength(8)
  expect(html.match(/data-tip="/g)).toHaveLength(8 * 16)
  expect(html).toContain('2018-19\nAgriculture: 42.5%')
  expect(html).toContain('2020-21\nAgriculture: 46.5%')
})

it.each(['wide', 'narrow'] as const)('preserves the small 60+ gap in both number systems and keeps age order (%s)', width => {
  const view = ageGap(census)
  expect(view.note).toContain(census.note)
  const html = view.plot(width).html
  expect(text(html)).toMatch(/0-4 .*15-19 .*20-24 18.199 19.134 \+0.935 25-29 .*60\+ 12.357 12.355 −0.001/)
  expect(html).toMatch(/data-alt="[^"]*crore[^"]*">[^<]*million/i)
  expect(html).toContain('data-alt="+0.0935">+0.935')
  expect(html).toContain('data-alt="−0.0001">−0.001')
  // Only the fifth bar (20–24) starts at zero; every other bar ends there.
  const bars = [...html.matchAll(/<rect x="([\d.]+)" y="[\d.]+" width="([\d.]+)"/g)]
  expect(bars).toHaveLength(10)
  const zero = Number(bars[4]![1])
  bars.forEach(([, x, w], i) => {
    expect(Number(w)).toBeGreaterThan(0)
    if (i !== 4) expect(Number(x) + Number(w)).toBeCloseTo(zero, 1)
  })
})

it('recalculates the headline and calls for review if the leading export gain changes', () => {
  if (goods.kind !== 'dots') throw new Error(goods.slug)
  const revised = (multiply: number) => exportsGain({
    ...goods,
    series: goods.series.map(s => s.key === '2020-21' ? { ...s, multiply } : s),
  })
  expect(revised(0.95).title).toContain('US$50 billion')
  expect(() => revised(1.2)).toThrow(/top-exports:.*review.*gain/i)
})

it('rejects unsupported claims after a revision to an industry or sex', () => {
  if (industry.kind !== 'line' || census.kind !== 'pyramid') throw new Error('Unexpected chart kinds')
  const series = industry.series.map(s => s.key === 'construction' ? { ...s, multiply: 0.5 } : s)
  expect(() => jobs({ ...industry, series })).toThrow(/review.*construction/i)
  const incomplete = industry.series.filter(s => s.key !== 'agriculture-jul-jun')
  expect(() => jobs({ ...industry, series: incomplete })).toThrow(/review.*Agriculture.*survey rounds/i)
  expect(() => ageGap({ ...census, right: { ...census.right, multiply: 1.01 } })).toThrow(/review.*20–24/i)
  expect(() => ageGap({ ...census, left: { ...census.left, where: { ...census.left.where, age_group: '20-24' } } })).toThrow(/review.*age/i)
})
