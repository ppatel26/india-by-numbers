import { expect, it } from 'vitest'
import { charts } from '~/content'
import { renderPlot } from '~/lib/charts'

const plot = (slug: string, width: 'wide' | 'narrow') =>
  renderPlot(charts.find(({ chart }) => chart.slug === slug)!.chart, 'chart', width).html

it('keeps both 2006 Hajs without shifting later calendar ticks', () => {
  const html = plot('haj-pilgrims', 'wide')
  expect(html).toContain('2006 – I\n')
  expect(html).toContain('2006 – II\n')
  const ticks = html.split('class="x-ticks">')[1]!.split('</g>')[0]!
  expect(ticks.replace(/<[^>]+>/g, ' ').trim().split(/\s+/)).toEqual(['1990', '1995', '2000', '2005', '2010', '2015', '2020', '2025'])
})

it('includes the separate 2025 survey round in every industry trend', () => {
  const html = plot('employment-by-industry-history', 'narrow')
  expect(html.match(/data-tip="2025\n/g)).toHaveLength(8)
  expect(html.replace(/<[^>]+>/g, '')).toContain('2025: 43.0%')
})
