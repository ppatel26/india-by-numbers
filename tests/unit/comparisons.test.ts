import { expect, it } from 'vitest'
import { placed } from '~/content'
import { coaching, housework, justice, patents } from '~/lib/charts/comparisons'
import { presentation } from '~/lib/charts/editorial'
import { surveyGuide } from '~/lib/charts/survey'
import { places } from '~/lib/geography'
import { chartSvg } from '~/lib/render'

const widths = ['wide', 'narrow'] as const

it('pairs selected fields by key and draws filings and grants to the same scale', () => {
  const { chart } = placed('patents-by-field')
  if (chart.kind !== 'bars') throw new Error(chart.slug)
  const order = ['communication', 'bio-medical']
  const series = chart.series.map(s => ({ ...s, where: { ...s.where, field: order } })).reverse()
  const sample = patents({ ...chart, order, series })
  expect(sample.title).toContain('2.5 times')
  expect(sample.subtitle).toContain('10,000')
  for (const width of widths) {
    const html = sample.plot(width).html
    expect(html).toMatch(/>Biomedicine<.*>Communication</s)
    const bars = [...html.matchAll(/<rect [^>]*width="([\d.]+)"/g)].map(m => Number(m[1]))
    expect(bars).toHaveLength(4)
    expect(bars[1]! / bars[0]!).toBeCloseTo(2701 / 10316, 3)
    expect(bars[3]! / bars[2]!).toBeCloseTo(6723 / 10120, 3)
  }
})

it('checks that both featured fields are visible and still have similar filing counts', () => {
  const { chart } = placed('patents-by-field')
  if (chart.kind !== 'bars') throw new Error(chart.slug)
  for (const width of widths) expect(patents(chart).plot(width).html.match(/data-tip=/g)).toHaveLength(9)
  expect(() => patents({ ...chart, order: ['communication'] })).toThrow(/review.*biomedicine/i)
  const period = '2023-24'
  const series = chart.series.map(s => ({ ...s, where: { ...s.where, period } }))
  expect(() => patents({ ...chart, series, punches: { ...chart.punches, period } })).toThrow(/review.*filings/i)
})

function expectPlaces(html: string) {
  expect(html).toContain('role="group"')
  expect(html.match(/data-tip=/g)).toHaveLength(37)
  expect(html).toContain('>India</text>')
  for (const { slug, name } of places) {
    expect(html).toContain(`data-geo="${slug}"`)
    const link = html.split(`href="/states/${slug}/">`)[1]!.split('</a>')[0]!
    expect(link.replace(/<[^>]*>/g, ' ').trim().replace(/\s+/g, ' ')).toBe(name)
  }
}

it('puts the police and court comparison first without hiding the other states', () => {
  const { chart } = placed('chargesheeting-and-conviction-by-state')
  if (chart.kind !== 'dots') throw new Error(chart.slug)
  const result = justice(chart)
  expect(result.title).toContain('88% in Puducherry, 7% in West Bengal')
  for (const width of widths) {
    const html = result.plot(width).html
    expectPlaces(html)
    expect([...html.matchAll(/data-geo="([^"]+)"/g)].slice(0, 2).map(m => m[1])).toEqual(['puducherry', 'west-bengal'])
    expect(html).toMatch(/>91\.0%<.*>87\.9%<.*>90\.6%<.*>7\.1%</s)
    expect(html).toContain('cases closed')
    expect(html).toContain('trials completed')
  }
  const series = chart.series.map(s => s.key === 'conviction' ? { ...s, multiply: 0.1 } : s)
  expect(() => justice({ ...chart, series })).toThrow(/review.*conviction/i)
})

it.each(['school-spending-by-state', 'government-school-share-by-state', 'private-coaching-by-state'])(
  'puts the survey warning once before the marks in the %s download', slug => {
    const { chart } = placed(slug)
    const view = presentation(chart)
    const guide = surveyGuide(chart)!
    expect(guide.note).toContain('did not design this survey for state estimates')
    expect(view.subtitle.endsWith(guide.note)).toBe(true)
    const svg = chartSvg(chart)
    const text = svg.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
    expect(text.split(guide.note)).toHaveLength(2)
    expect(svg.slice(0, svg.indexOf('data-geo=')).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')).toContain(guide.note)
    expect(text.match(/no rural sample/gi)).toHaveLength(1)
    expect(guide.tableNote ?? guide.note).toContain('Chandigarh had no rural sample')
  },
)

it('marks the halfway point and counts only estimates above 50%', () => {
  const { chart } = placed('private-coaching-by-state')
  if (chart.kind !== 'states') throw new Error(chart.slug)
  const result = coaching(chart)
  expect(result.title).toContain('an estimated majority')
  expect(result.note).toContain('exclude private coaching')
  for (const width of widths) {
    const html = result.plot(width).html
    expectPlaces(html)
    expect(html).toContain('>50%</text>')
    expect(html.match(/fill="var\(--year3\)"/g)).toHaveLength(4)
    expect(html).toMatch(/>78\.6%<.*>74\.6%<.*>57\.1%<.*>52\.5%<.*>47\.8%<.*>27\.0%</s)
  }
  const data = { ...chart.data, multiply: 50 / 52.5 }
  expect(() => coaching({ ...chart, data })).toThrow(/review.*50%/i)
})

it('describes the persistent housework gap without interpreting a one-minute change', () => {
  const { chart } = placed('time-use-paid-unpaid-work')
  if (chart.kind !== 'dots') throw new Error(chart.slug)
  const result = housework(chart)
  expect(result.title).toContain('3 hours 40 minutes')
  expect(result.subtitle).toContain('who did each activity')
  for (const width of widths) {
    const html = result.plot(width).html
    expect(html.match(/data-tip=/g)).toHaveLength(6)
    expect(html).toMatch(/>315<.*>95<.*>\+220<.*>305<.*>86<.*>\+219</s)
    expect(html).toMatch(/>\+64<.*>\+66<.*>−127<.*>−136</s)
  }
  const revised = (minutes: number) => housework({ ...chart, series: chart.series.map(s =>
    s.key === 'female-2024' ? { ...s, multiply: minutes / 305 } : s) })
  expect(revised(307).title).toBe(result.title)
  expect(() => revised(312)).toThrow(/review.*housework/i)
})
