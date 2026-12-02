/**
 * Licensed data (research/licensed/README.md): shown in charts and tables, never offered for
 * download, never committed in plain form. SIPRI's permission of 2 Dec 2026 depends on it.
 */
import { readdirSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { charts } from '~/content'
import { DATA_DIR, LICENSED_DIR, csvText, isLicensed, rows } from '~/lib/data'
import { metadataOf, picksOf } from '~/lib/metadata'
import { chartFiles } from '~/lib/routes'

const walk = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? walk(`${dir}/${d.name}`) : [`${dir}/${d.name}`]))

const licensed = charts.filter((p) => picksOf(p.chart).some((k) => isLicensed(k.file)))

describe('licensed data', () => {
  it('is kept only encrypted', () => {
    for (const f of readdirSync(LICENSED_DIR)) expect(f === 'README.md' || f.endsWith('.csv.enc'), f).toBe(true)
    expect(walk(DATA_DIR).filter((f) => /sipri/i.test(f))).toEqual([])
  })

  it('decrypts', () => {
    for (const f of readdirSync(LICENSED_DIR).filter((f) => f.endsWith('.enc'))) expect(rows(`licensed/${f.slice(0, -4)}`).length, f).toBeGreaterThan(0)
  })

  it('is never offered for download', () => {
    expect(licensed.length).toBeGreaterThan(0)
    const csvPaths = chartFiles(() => ({ body: '', type: '' }), { data: true }).getStaticPaths().map((p) => p.params.slug)
    for (const p of licensed) {
      expect(p.chart.licence, p.chart.slug).toBeDefined()
      expect(csvPaths, p.chart.slug).not.toContain(p.chart.slug)
      expect(metadataOf(p).files, p.chart.slug).not.toHaveProperty('csv')
    }
    expect(() => csvText(picksOf(licensed[0]!.chart).find((k) => isLicensed(k.file))!.file)).toThrow()
  })

  it('names its licence only on charts that read it', () => {
    for (const p of charts.filter((p) => p.chart.licence)) expect(licensed, p.chart.slug).toContain(p)
  })
})
