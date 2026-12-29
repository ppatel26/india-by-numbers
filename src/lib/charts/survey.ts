import type { Chart } from '~/content/types'
import type { Point } from '~/lib/data'
import { places } from '~/lib/geography'
import { drawn, statesOf } from './model'

// Measure-specific warnings from the source notes in the topic specs. Never
// transfer a sample warning to another measure just because the place matches.
const warnings: Record<string, { reason: string; places: string[] }> = {
  // PLFS Annual Report 2025, women's participation (jobs).
  'women-labour-force-by-state': {
    reason: 'Small sample', places: ['lakshadweep', 'andaman-nicobar', 'ladakh', 'chandigarh', 'dnh-dd'],
  },
  // NSS Report 583, Appendix B, Table 1 (health).
  'disability-government-aid-by-state': {
    reason: 'Fewer than 200 people with a disability surveyed', places: ['andaman-nicobar', 'chandigarh', 'goa', 'lakshadweep'],
  },
  // CMSE 2025, RSE Table 1 (education).
  'school-spending-by-state': {
    reason: 'Relative standard error above 25%', places: ['arunachal-pradesh', 'chandigarh', 'dnh-dd', 'ladakh', 'lakshadweep', 'puducherry'],
  },
  'government-school-share-by-state': {
    reason: 'No rural sample', places: ['chandigarh'],
  },
}

// CMS 2025, section 1.7. The school-share plot marks Chandigarh directly.
const design = 'MoSPI did not design this survey for state estimates.'
const coverage = `${design} Chandigarh had no rural sample.`
export const surveyLeads: Record<string, string> = {
  'school-spending-by-state': coverage,
  'government-school-share-by-state': design,
  'private-coaching-by-state': coverage,
}

export const rse = (pt: Point) => pt.row.rse_percent || pt.row.rse

export function warningKey(chart: Chart): string | undefined {
  const slug = chart.slug.replace(/^states-/, '')
  if (slug === 'infant-mortality-by-state') return 'Three-year average, 2022–24'
  if (slug === 'disability-by-state') return 'Relative standard error above 10%'
  if (slug === 'two-wheeler-commute-by-state') return 'Relative standard error of 20% or more'
  return warnings[slug]?.reason
}

export function flagged(chart: Chart, pt: Point): boolean {
  const slug = chart.slug.replace(/^states-/, '')
  if (slug === 'infant-mortality-by-state') return pt.row.estimate_basis?.startsWith('three-year pooled') ?? false
  if (slug === 'disability-by-state') return Number(rse(pt)) > 10
  if (slug === 'two-wheeler-commute-by-state') return Number(rse(pt)) >= 20
  return warnings[slug]?.places.includes(pt.x) ?? false
}

/** Keep the limitation above all views, including tables and multi-series dots.
 * Only compare errors attached to the actual selected rows, not other rounds or sectors. */
export function surveyGuide(chart: Chart) {
  if (!chart.status?.includes('Survey estimate')) return
  if (!(chart.kind === 'states' || chart.kind === 'slope' || chart.kind === 'scatter' ||
    (chart.kind === 'dots' && (chart.by ?? 'geography') === 'geography') ||
    (chart.kind === 'bars' && chart.by === 'geography'))) return

  const series = chart.kind === 'states'
    ? [{ label: 'Estimate', points: statesOf(chart).values.flatMap(({ pt }) => pt ? [pt] : []) }]
    : drawn(chart)
  const errors = series.map(s => new Map(s.points.filter(p => p.y !== null && rse(p)).map(p => [p.x, rse(p)])))
  const rows = places.filter(p => errors.some(e => e.has(p.slug))).map(p => ({
    name: p.name, values: errors.map(e => e.get(p.slug)),
  })).sort((a, b) => a.name.localeCompare(b.name))
  let note = 'Small differences may reflect sampling error. State margins are not shown.'
  let tableNote: string | undefined
  if (rows.length) {
    note = 'Higher relative standard errors mean less precise estimates.'
    if (chart.kind === 'dots') {
      const largest = rows.flatMap(row => row.values.flatMap((value, i) =>
        value ? [{ value, name: row.name, series: series[i]!.label }] : [],
      )).sort((a, b) => Number(b.value) - Number(a.value))[0]!
      note += ` Highest: ${largest.value}% (${largest.name}, ${largest.series}).`
    }
    if (chart.slug === 'household-debt-by-state') note += ` Errors cover only ${rows.length} major states.`
  } else if (chart.kind === 'states' && chart.data.interval) {
    note = chart.note ?? 'Whiskers show 95% confidence intervals.'
    tableNote = 'Overlapping 95% confidence intervals can make rankings uncertain.'
  } else if (surveyLeads[chart.slug]) {
    note = surveyLeads[chart.slug]!
    if (chart.slug === 'government-school-share-by-state') tableNote = coverage
  } else if (chart.slug === 'infant-mortality-by-state' || chart.slug === 'birth-death-rates-by-state') {
    note = 'Manipur’s estimates rest on just 130 SRS sample units.'
  } else if (chart.slug === 'facility-births-by-state') {
    note = 'The NFHS-6 fact sheets omit the unweighted number of births for both rounds.'
  } else if (chart.slug === 'stunting-by-state') {
    note = 'Andaman and Nicobar Islands and Lakshadweep have small samples.'
  }
  return { note, tableNote, rows, labels: series.map(s => s.label) }
}
