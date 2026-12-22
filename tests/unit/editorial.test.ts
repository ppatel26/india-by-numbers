import { describe, expect, it } from 'vitest'
import { csvParse } from 'd3-dsv'
import { snapshot } from '../../pipeline/editorial/data'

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
