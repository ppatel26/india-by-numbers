import { describe, expect, it } from 'vitest'
import { charts, placed } from '~/content'
import { renderPlot, viewsOf } from '~/lib/charts'
import { byState, statesOf } from '~/lib/charts/model'
import { flagged, surveyGuide, warningKey } from '~/lib/charts/survey'
import { tableOf } from '~/lib/charts/table'
import { row, standfirst } from '~/lib/profile'
import { answerOf } from '~/lib/metadata'

const chart = (slug: string) => placed(slug).chart

describe('tile maps', () => {
  it('keeps both number modes short without shrinking phone text', () => {
    for (const { chart } of charts) {
      if (!viewsOf(chart).includes('map')) continue
      const map = renderPlot(chart, 'map', 'narrow').html
      expect(map, chart.slug).not.toMatch(/undefined|NaN/)
      const labels = [...map.matchAll(/text-anchor="middle" font-size="14"[^>]*?(?: data-alt="([^"]+)")?>([^<]+)<\/text>/g)]
      expect(labels, chart.slug).toHaveLength(36)
      for (const [, alt, value] of labels) {
        for (const raw of [value, alt].filter(Boolean)) {
          const label = raw!.replace('&lt;', '<')
          expect(label, chart.slug).toMatch(/^(–|<\d+k|-?[\d.]+(k|M|L|Cr)?)$/)
          expect(label.length, `${chart.slug}: ${label}`).toBeLessThanOrEqual(5)
        }
      }
    }
  })

  it('keeps Delhi’s ₹19,951 below the ₹20,000 colour boundary in both layouts', () => {
    for (const width of ['wide', 'narrow'] as const) {
      const map = renderPlot(chart('school-spending-by-state'), 'map', width).html
      const delhi = map.split('data-geo="delhi"')[1]!.split('</a>')[0]!
      expect(delhi).toContain('19,951')
      expect(delhi).toContain('>&lt;20k</text>')
    }
  })

  it('shows four-digit crime rates in whole units on phones and keeps exact rates in the readout', () => {
    const map = renderPlot(chart('crime-rate-by-state'), 'map', 'narrow').html
    const tile = (slug: string) => map.split(`data-geo="${slug}"`)[1]!.split('</a>')[0]!
    expect(tile('delhi')).toContain('>1360</text>')
    expect(tile('kerala')).toContain('>1389</text>')
    expect(tile('delhi')).toContain('Delhi: 1,360.2')
    expect(tile('kerala')).toContain('Kerala: 1,389.0')
    expect(tile('punjab')).toContain('>222.5</text>')
    expect(map).not.toContain('thousand')
  })

  it.each(['human-trafficking', 'patent-applications', 'factory-jobs', 'small-firm-workers', 'renewable-capacity'])('%s uses area for totals, with neutral tiles', measure => {
    const c = byState(chart(`${measure}-by-state`))!
    const map = renderPlot(c, 'map', 'narrow').html
    const { values } = statesOf(c)
    const max = Math.max(...values.map(v => v.pt?.y ?? 0))
    expect(map).toContain('Circle area shows the total')
    for (const { place, pt } of values) {
      const tile = map.split(`data-geo="${place.slug}"`)[1]!.split('</a>')[0]!
      if (pt?.y != null) expect(tile).toContain('fill="var(--grid)"')
      if (!pt?.y) expect(tile).not.toContain('<circle')
      else expect(Number(tile.match(/<circle [^>]* r="([\d.]+)"/)?.[1])).toBeCloseTo(14 * Math.sqrt(pt.y / max), 2)
    }
  })

  it('retains the original precision in tooltips', () => {
    expect(renderPlot(chart('renewable-capacity-by-state'), 'map', 'narrow').html).toContain('Andhra Pradesh: 18,622.03 MW')
  })
})

describe('survey comparisons', () => {
  it('compares infant mortality only within each reporting period', () => {
    const spec = { chart: 'infant-mortality-by-state', label: 'Infant mortality' }
    const c = chart(spec.chart)
    const map = renderPlot(c, 'map', 'narrow').html
    const tile = (slug: string) => map.split(`data-geo="${slug}"`)[1]!.split('</a>')[0]!
    expect(tile('goa')).toContain('three-year pooled 2022-24')
    expect(tile('goa')).not.toContain('below India')
    expect(tile('kerala')).toContain('16 below India')
    expect(answerOf(c)).toBeUndefined()
    const table = tableOf(c)
    expect(table.columns).toEqual(['State or UT', 'per 1,000', 'Period'])
    expect(table.rows.find(r => r.key === 'goa')!.cells[1]!.raw).toBe('2022-24')
    const goa = row(spec, 'goa')
    const kerala = row(spec, 'kerala')
    expect(goa.rank?.of).toBe(15)
    expect(kerala.rank?.of).toBe(21)
    expect(standfirst(goa, 'Goa')).toMatch(/^In 2022-24, 7 .*first birthday\.$/)
    expect(standfirst(kerala, 'Kerala')).toContain('against 24 across India')
  })

  it('keeps the published relative standard errors aligned with dot series and states', () => {
    const guide = surveyGuide(chart('household-spending-by-state'))!
    expect(guide.labels).toEqual(['Rural', 'Urban'])
    expect(guide.rows.find(r => r.name === 'Telangana')!.values).toEqual(['2.07', '16.87'])
    expect(guide.note).toContain('16.87% (Telangana, Urban)')
    expect(surveyGuide(chart('household-debt-by-state'))!.rows).toHaveLength(18)
  })

  it('does not extend measure-specific warnings to unrelated surveys or projections', () => {
    for (const slug of ['unemployment-by-state', 'stunting-by-state', 'fertility-rate-by-state', 'food-share-by-state']) {
      const guide = surveyGuide(chart(slug))!
      expect(guide.note).toBeTruthy()
      expect(warningKey(chart(slug))).toBeUndefined()
    }
    expect(surveyGuide(chart('fertility-rate-by-state-projected'))).toBeUndefined()
    expect(surveyGuide(chart('maternal-mortality-by-state'))?.note).toContain('95%')
  })

  it('uses the NSS error column and SRS pooling basis to identify specific rows', () => {
    const flags = (slug: string) => {
      const c = byState(chart(slug))!
      return statesOf(c).values.filter(v => v.pt && flagged(c, v.pt)).map(v => v.place.slug).sort()
    }
    expect(flags('disability-by-state')).toEqual(['andaman-nicobar', 'arunachal-pradesh', 'chandigarh', 'goa', 'lakshadweep'])
    expect(flags('infant-mortality-by-state')).toHaveLength(15)
    expect(flags('women-labour-force-by-state')).toHaveLength(5)
    expect(flags('unemployment-by-state')).toHaveLength(0)
  })
})
