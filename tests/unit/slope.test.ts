import { expect, it } from 'vitest'
import { charts } from '~/content'
import { renderSlope } from '~/lib/charts/slope'
import { surveyGuide } from '~/lib/charts/survey'
import { tableOf } from '~/lib/charts/table'

function slope(slug: string) {
  const chart = charts.find(c => c.chart.slug === slug)!.chart
  if (chart.kind !== 'slope') throw new Error(slug)
  return chart
}

it.each(['facility-births-by-state', 'food-share-change-by-state'])('ranks %s by signed change after India, with the same precision as the table', slug => {
  const chart = slope(slug)
  const complete = tableOf(chart).rows.filter(row => row.cells[2]!.raw !== '')
  const [india, ...states] = complete
  const ranked = [india!, ...states.sort((a, b) => Number(b.cells[2]!.raw) - Number(a.cells[2]!.raw))]
  for (const width of ['wide', 'narrow'] as const) {
    const html = renderSlope(chart, width).html
    const rows = [...html.matchAll(/data-geo="([^"]+)"(.*?)<\/g>/gs)]
    expect(rows.map(r => r[1])).toEqual(ranked.map(r => r.key))
    rows.forEach((row, i) => {
      expect(row[2]!.match(/<circle /g)).toHaveLength(2)
      expect(row[2]).toContain(`>${ranked[i]!.cells[2]!.shown.text}</text>`)
    })
  }
})

it('keeps missing data distinct from zero and limits the denominator caveat to births', () => {
  const births = slope('facility-births-by-state')
  expect(renderSlope(births, 'wide').html).toContain('No data: Manipur')
  expect(surveyGuide(births)?.note).toContain('unweighted number of births')
  expect(surveyGuide(slope('food-share-change-by-state'))?.note).not.toContain('births')
  const html = renderSlope(slope('places-of-worship-change-by-state'), 'wide').html
  const single = html.split('data-geo="manipur"')[1]!.split('</g>')[0]!
  expect(single.match(/<circle /g)).toHaveLength(1)
  expect(single).not.toContain('slope-line')
  expect(single).toContain('>No data</text>')
})

it('retains a two-axis slope for a small comparison', () => {
  const chart = slope('facility-births-by-state')
  const subset = (s: typeof chart.series[number]) => ({ ...s, where: { ...s.where, geography: ['india', 'kerala', 'goa'] } })
  const html = renderSlope({ ...chart, series: [subset(chart.series[0]), subset(chart.series[1])] }, 'wide').html
  expect(html.match(/class="slope-label"/g)).toHaveLength(6)
  expect(html).not.toContain('>Change</text>')
})
