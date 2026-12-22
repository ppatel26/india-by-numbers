import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { csvFormat, csvParse } from 'd3-dsv'
import { placed } from '~/content'
import { tableCsv } from '~/lib/charts/table'
import { isLicensed } from '~/lib/data'
import { picksOf } from '~/lib/metadata'

export function snapshot(slug: string, expected?: string) {
  const { chart } = placed(slug)
  assert(!chart.licence && !picksOf(chart).some(p => isLicensed(p.file)), `${slug}: restricted data cannot enter the pilot`)
  const csv = tableCsv(chart)
  const sha256 = createHash('sha256').update(csv).digest('hex')
  if (expected !== undefined) assert.equal(sha256, expected, `${slug}: data changed. Repeat the blind pass and review.`)
  const rows = csvParse(csv)
  const blind = csvFormat(rows, rows.columns.filter(c => c !== 'sources')) + '\n'
  return { chart, rows, csv, sha256, blind }
}

export type Rows = ReturnType<typeof snapshot>['rows']

export function value(rows: Rows, entity: string, series: string, period?: string) {
  const matches = rows.filter(r => r.entity === entity && r.series === series && (!period || r.period === period))
  const raw = matches[0]?.value?.trim()
  assert(matches.length === 1 && raw && Number.isFinite(+raw), `Expected one observation: ${entity}, ${series}, ${period ?? ''}`)
  return +raw
}
